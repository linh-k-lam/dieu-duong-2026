// Google Apps Script - dùng trong một Google Sheet do Phòng Điều dưỡng quản lý.
// Tạo Sheet trống > Tiện ích mở rộng > Apps Script, dán mã này > Triển khai > Tùy chọn triển khai mới > Ứng dụng web.
// Thực thi với tư cách: Tôi. Người có quyền truy cập: Bất kỳ ai (cần cho học viên không đăng nhập Google).
// Lưu ý: chỉ ghi dữ liệu bài kiểm tra; không nhập thông tin người bệnh.
//
// Các chế độ đọc (doGet):
//   ?action=live&course=<id>&since=<ISO>  -> thống kê tổng hợp cho dashboard lớp học (công khai, không trả họ tên đầy đủ)
//   ?key=<ADMIN_KEY>                      -> toàn bộ danh sách kết quả cho giảng viên (bắt buộc ADMIN_KEY)
const SHEET_NAME = 'KetQua';
const HEADERS = ['Thời gian','Mã lượt','Mã chuyên đề','Chuyên đề','Họ tên','Khoa/phòng','Mã nhân viên','Điểm','Tổng câu','Tỷ lệ','Chi tiết đáp án'];

function getSheet_(){
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) { sh.appendRow(HEADERS); sh.setFrozenRows(1); }
  return sh;
}

function iso_(v){
  if (v instanceof Date) return v.toISOString();
  const d = new Date(v);
  return isNaN(d) ? String(v) : d.toISOString();
}

// Bài nộp trùng: cùng mã lượt, hoặc cùng học viên + chuyên đề + đáp án trong vòng 2 phút (bấm "Nộp bài" nhiều lần).
const DUP_WINDOW_MS = 2 * 60 * 1000;
function dupKey_(courseId, name, dept, answersRaw){
  return [courseId, String(name).trim().toLowerCase(), String(dept).trim().toLowerCase(), answersRaw].join('|');
}

function readRows_(){
  const sh = getSheet_();
  const last = sh.getLastRow();
  if (last < 2) return [];
  const ids = {}, lastSeen = {};
  return sh.getRange(2, 1, last - 1, HEADERS.length).getValues().map(r => ({
    timestamp: iso_(r[0]), id: r[1], courseId: r[2], courseTitle: r[3], name: r[4], department: r[5],
    employeeCode: r[6], score: Number(r[7]), total: Number(r[8]) || 10, percent: Number(r[9]), answersRaw: r[10]
  })).filter(r => {
    if (r.id && ids[r.id]) return false;
    const k = dupKey_(r.courseId, r.name, r.department, r.answersRaw), t = new Date(r.timestamp).getTime();
    if (lastSeen[k] !== undefined && Math.abs(t - lastSeen[k]) < DUP_WINDOW_MS) return false;
    if (r.id) ids[r.id] = true;
    lastSeen[k] = t;
    return true;
  });
}

function isDuplicate_(sh, id, key){
  const last = sh.getLastRow();
  if (last < 2) return false;
  const start = Math.max(2, last - 299), now = Date.now();
  return sh.getRange(start, 1, last - start + 1, HEADERS.length).getValues().some(r =>
    (id && r[1] === id) ||
    (dupKey_(r[2], r[4], r[5], r[10]) === key && Math.abs(now - new Date(r[0]).getTime()) < DUP_WINDOW_MS));
}

function out_(obj, cb){
  const json = JSON.stringify(obj);
  if (cb) {
    if (!/^[$A-Z_][0-9A-Z_$.]*$/i.test(cb)) cb = 'invalidCallback';
    return ContentService.createTextOutput(cb + '(' + json + ');').setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e){
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse((e.postData && e.postData.contents) || '{}');
    if (!d.name || !d.department || !d.courseId || typeof d.score !== 'number') throw new Error('Thiếu dữ liệu bắt buộc');
    const clip = (s, n) => String(s || '').slice(0, n);
    const answersRaw = JSON.stringify((d.answers || []).map(a => ({ s: a.selected, c: a.correct })));
    const row = [
      new Date(), clip(d.id, 64), clip(d.courseId, 64), clip(d.courseTitle, 200), clip(d.name, 120), clip(d.department, 120),
      clip(d.employeeCode, 40), d.score, d.total || 10, d.percent || d.score * 10, answersRaw
    ];
    lock.waitLock(20000); // nhiều học viên nộp cùng lúc
    const sh = getSheet_();
    if (isDuplicate_(sh, row[1], dupKey_(row[2], row[4], row[5], answersRaw))) return out_({ ok: true, duplicate: true });
    sh.appendRow(row);
    bumpLiveVersion_(); // dashboard thấy bài mới ngay, không phải chờ hết hạn cache
    return out_({ ok: true });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

function doGet(e){
  const p = (e && e.parameter) || {};
  const cb = p.callback || '';
  if (p.action === 'live') return out_(liveCached_(p.course || '', p.since || ''), cb);

  const expected = PropertiesService.getScriptProperties().getProperty('ADMIN_KEY');
  if (!expected || (p.key || '') !== expected) return out_({ ok: false, error: 'Unauthorized' }, cb);
  const rows = readRows_().map(r => { const x = Object.assign({}, r); delete x.answersRaw; return x; });
  return out_({ ok: true, results: rows }, cb);
}

// Bộ nhớ đệm cho dashboard: nhiều màn hình mở cùng lúc chỉ đọc bảng tính tối đa 1 lần / LIVE_CACHE_SEC giây.
// Mỗi bài nộp mới đổi "phiên bản" nên dashboard vẫn thấy kết quả mới ngay lập tức.
const LIVE_CACHE_SEC = 10;
function bumpLiveVersion_(){
  try { CacheService.getScriptCache().put('live-ver', String(Date.now()), 21600); } catch (_) {}
}
function liveCached_(courseId, since){
  let cache = null;
  try { cache = CacheService.getScriptCache(); } catch (_) {}
  if (!cache) return live_(courseId, since);
  const ver = cache.get('live-ver') || '0';
  const raw = ver + '|' + courseId + '|' + since;
  const key = 'live-' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, raw));
  const hit = cache.get(key);
  if (hit) { try { return JSON.parse(hit); } catch (_) {} }
  const res = live_(courseId, since);
  try { cache.put(key, JSON.stringify(res), LIVE_CACHE_SEC); } catch (_) {} // vượt 100 KB thì bỏ qua cache
  return res;
}

// Thống kê công khai cho dashboard: không trả họ tên đầy đủ, mã nhân viên hay chi tiết từng người.
function live_(courseId, since){
  const sinceMs = since ? new Date(since).getTime() : 0;
  const rows = readRows_().filter(r => (!courseId || r.courseId === courseId) && (!sinceMs || new Date(r.timestamp).getTime() >= sinceMs));
  const dist = new Array(11).fill(0);
  const qRight = [], qTotal = [];
  const depts = {};
  let sum = 0, pass = 0;
  rows.forEach(r => {
    const s = Math.max(0, Math.min(10, Math.round(r.score)));
    dist[s]++; sum += r.score; if (r.score >= 8) pass++;
    const d = String(r.department || 'Khác').trim();
    depts[d] = depts[d] || { n: 0, sum: 0 }; depts[d].n++; depts[d].sum += r.score;
    let ans = [];
    try { ans = JSON.parse(r.answersRaw || '[]'); } catch (_) {}
    ans.forEach((a, i) => {
      const sel = a.s !== undefined ? a.s : a.selected, cor = a.c !== undefined ? a.c : a.correct;
      qTotal[i] = (qTotal[i] || 0) + 1; qRight[i] = (qRight[i] || 0) + (sel === cor ? 1 : 0);
    });
  });
  const shortName = n => { const w = String(n || '').trim().split(/\s+/); return w.length > 1 ? w[w.length - 1] : (w[0] || ''); };
  const recent = rows.slice(-12).reverse().map(r => ({ t: r.timestamp, n: shortName(r.name), d: r.department, s: r.score }));
  return {
    ok: true, now: new Date().toISOString(), count: rows.length,
    avg: rows.length ? sum / rows.length : null, pass: pass, dist: dist,
    questions: qTotal.map((t, i) => ({ right: qRight[i] || 0, total: t || 0 })),
    depts: Object.keys(depts).map(k => ({ name: k, n: depts[k].n, avg: depts[k].sum / depts[k].n })).sort((a, b) => b.n - a.n).slice(0, 8),
    recent: recent
  };
}
