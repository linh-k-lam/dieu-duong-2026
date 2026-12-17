/* Trình hiển thị bài giảng tương tác cho các chuyên đề Thư viện cập nhật.
   Trang chuyên đề chỉ cần: <div id="lesson" data-topic="ma-chuyen-de"></div> + topics.js + lesson.js */
(function(){
var root=document.getElementById('lesson');if(!root)return;
var T=(window.CAPNHAT_TOPICS||[]).filter(function(t){return t.id===root.dataset.topic})[0];
if(!T){root.innerHTML='<p>Không tìm thấy chuyên đề.</p>';return}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var cid='cn-'+T.id, base='../../';
var quizHref=base+'?page=quiz&id='+cid, qrHref=base+'?page=qr&id='+cid;
var quizAbs=new URL(quizHref,location.href).href;
var KEY='capnhat-progress-'+T.id;
var done=[];try{done=JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){}
var L=function(i){return String.fromCharCode(65+i)};

var toc=[['muc-tieu','Mục tiêu']].concat(T.sections.map(function(s,i){return ['phan-'+(i+1),(i+1)+'. '+s.h]}),[['tu-kiem-tra','Tự kiểm tra'],['tinh-huong','Tình huống'],['hoat-dong','Hoạt động tương tác'],['quiz','Quiz 10 câu'],['video','Video'],['van-ban','Văn bản pháp lý'],['nghien-cuu','Nghiên cứu mới']]);

var h='';
h+='<header><small>THƯ VIỆN CẬP NHẬT · ĐIỀU DƯỠNG 2026</small><h1>'+esc(T.title)+'</h1><p class="muted">'+esc(T.short)+'</p>'+
   '<div class="ls-meta"><span class="pill">'+T.sections.length+' phần học</span><span class="pill">Quiz 10 câu</span><span class="pill">'+(T.videos.length+(T.videosVi||[]).length)+' video ('+(T.videosVi||[]).length+' tiếng Việt)</span><span class="pill">'+T.lawItems.length+' văn bản</span></div></header>';
h+='<nav class="nav"><a href="'+base+'#chuyen-de">← Tất cả bài giảng</a><a href="'+base+'#van-ban">Văn bản pháp lý</a><a href="'+base+'#nghien-cuu">Nghiên cứu mới</a><a href="'+quizHref+'">Làm quiz ngay</a></nav>';
h+='<div class="ls-progress" aria-live="polite"><div class="ls-progress-top"><b>Tiến độ học</b><span id="lsPct"></span></div><div class="ls-bar"><span id="lsBar"></span></div></div>';
h+='<div class="ls-layout"><aside class="ls-toc" aria-label="Mục lục"><b>Mục lục</b><ol>'+toc.map(function(x){return '<li><a href="#'+x[0]+'">'+esc(x[1])+'</a></li>'}).join('')+'</ol></aside><div class="ls-body">';
h+='<section id="muc-tieu"><img class="topic-img" src="'+esc(/^https?:/.test(T.img)?T.img:base+T.img)+'" onerror="this.remove()" alt="Hình minh họa '+esc(T.title)+'"><h2>Mục tiêu học tập</h2><ol>'+T.objectives.map(function(o){return '<li>'+esc(o)+'</li>'}).join('')+'</ol>'+
   '<div class="notice">Nội dung tóm lược phục vụ đào tạo, được đối chiếu với văn bản trên thuvienphapluat.vn và hướng dẫn chuyên môn. Liều thuốc, ngưỡng và quy trình phải theo y lệnh và quy trình đã được bệnh viện phê duyệt; cần chuyên gia lâm sàng rà soát trước khi áp dụng.</div></section>';
T.sections.forEach(function(s,i){var d=done.indexOf(i)>=0;
  h+='<details class="ls-sec'+(d?' done':'')+'" id="phan-'+(i+1)+'"'+(i===0?' open':'')+'><summary><span class="ls-num">'+(i+1)+'</span><span class="ls-h">'+esc(s.h)+'</span><span class="ls-tick" aria-hidden="true">✓</span></summary><div class="ls-content"><ul>'+s.b.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>'+
     '<div class="ls-figslot" data-i="'+i+'"></div>'+
     (s.key?'<div class="ls-key"><b>Ghi nhớ:</b> '+esc(s.key)+'</div>':'')+
     '<button type="button" class="ls-done" data-i="'+i+'" aria-pressed="'+d+'">'+(d?'✓ Đã học xong phần này':'Đánh dấu đã học')+'</button></div></details>'});
h+='<section id="tu-kiem-tra"><h2>Tự kiểm tra nhanh</h2><p class="muted">Tự trả lời trong đầu, sau đó bấm để xem đáp án.</p><div class="ls-cards">'+T.selfCheck.map(function(c,i){return '<button type="button" class="ls-card" aria-expanded="false"><span class="ls-q">'+(i+1)+'. '+esc(c[0])+'</span><span class="ls-a">'+esc(c[1])+'</span><span class="ls-hint">Bấm để xem đáp án</span></button>'}).join('')+'</div></section>';
h+='<section id="tinh-huong"><h2>Tình huống lâm sàng</h2>'+T.cases.map(function(c,k){return '<div class="ls-case" data-k="'+k+'"><p><b>'+esc(c.q)+'</b></p>'+c.o.map(function(o,j){return '<button type="button" class="option" data-j="'+j+'">'+L(j)+'. '+esc(o)+'</button>'}).join('')+'<div class="ls-fb"></div></div>'}).join('')+'</section>';
h+='<section id="hoat-dong"><h2>Hoạt động tương tác</h2><p class="muted">Kéo thả, ghép cặp và lật thẻ để luyện tập. Trên điện thoại có thể chạm để chọn thay cho kéo thả. Tiến độ được lưu trên máy này.</p><div id="lsActs" class="muted">Đang tải…</div></section>';
h+='<section id="quiz" class="ls-quiz"><div class="ls-quiz-main"><span class="pill">KIỂM TRA KIẾN THỨC</span><h2>Quiz 10 câu – '+esc(T.title)+'</h2><p>Bài quiz chấm điểm tự động, giải thích đáp án, gợi ý luyện lại câu sai. Kết quả được gửi về phòng Điều dưỡng và có thể tải Excel như các bài kiểm tra khác.</p><div class="ls-actions"><a class="btn" href="'+quizHref+'">Bắt đầu quiz</a><a class="btn alt" href="'+qrHref+'">Mã QR cho lớp</a></div></div><figure class="ls-qr"><img src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data='+encodeURIComponent(quizAbs)+'" alt="Mã QR mở quiz '+esc(T.title)+'" width="180" height="180" loading="lazy"><figcaption>Quét để làm quiz</figcaption></figure></section>';
var vcard=function(v){return '<figure class="ls-video"><button type="button" class="ls-play" data-id="'+esc(v.id)+'" aria-label="Phát video: '+esc(v.title)+'"><img src="https://i.ytimg.com/vi/'+esc(v.id)+'/hqdefault.jpg" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'"><span class="ls-play-ico" aria-hidden="true">▶</span></button><figcaption><b>'+esc(v.title)+'</b><span>'+esc(v.by)+(v.note?' · '+esc(v.note):'')+'</span><a href="https://www.youtube.com/watch?v='+esc(v.id)+'" target="_blank" rel="noopener">Mở trên YouTube ↗</a></figcaption></figure>'};
h+='<section id="video"><h2>Video học tập</h2><p class="muted">Video từ bệnh viện, cơ quan y tế và tổ chức giáo dục y khoa (đã kiểm tra còn hoạt động 12/2026). Video phục vụ tham khảo – đối chiếu với nội dung bài, văn bản Bộ Y tế và quy trình của bệnh viện.</p>'+
   ((T.videosVi||[]).length?'<h3 class="ls-vh">Video tiếng Việt</h3><div class="ls-videos">'+T.videosVi.map(vcard).join('')+'</div>':'')+
   '<h3 class="ls-vh">Video quốc tế (tiếng Anh – bật phụ đề, chọn dịch tự động sang tiếng Việt)</h3><div class="ls-videos">'+T.videos.map(vcard).join('')+'</div></section>';
h+='<section id="van-ban"><h2>Văn bản pháp lý & hướng dẫn chuyên môn</h2><p class="muted">Nguồn: <a href="https://thuvienphapluat.vn/" target="_blank" rel="noopener">thuvienphapluat.vn</a>. Trước khi áp dụng, mở văn bản và kiểm tra mục <b>Tình trạng hiệu lực</b> và các văn bản sửa đổi, thay thế.</p><ul class="ls-laws">'+T.lawItems.map(function(l){return '<li><a href="'+esc(l.url)+'" target="_blank" rel="noopener"><b>'+esc(l.code)+'</b></a> – '+esc(l.title)+' <span class="muted small">('+esc(l.date)+')</span></li>'}).join('')+'</ul></section>';
h+='<section id="nghien-cuu"><h2>Nghiên cứu mới liên quan</h2><div id="lsPapers" class="muted">Đang tải…</div><p><a class="btn alt" href="'+esc(T.pubmed)+'" target="_blank" rel="noopener">Tìm thêm trên PubMed ↗</a></p></section>';
h+='</div></div><footer>Tài liệu phục vụ đào tạo; không thay thế phác đồ, chỉ định hoặc quy trình đã được cơ sở khám chữa bệnh phê duyệt. Cập nhật 12/2026.</footer>';
root.innerHTML=h;

function updProgress(){var p=Math.round(done.length/T.sections.length*100);document.getElementById('lsPct').textContent=done.length+'/'+T.sections.length+' phần · '+p+'%';document.getElementById('lsBar').style.width=p+'%'}
updProgress();
root.querySelectorAll('.ls-done').forEach(function(b){b.addEventListener('click',function(){var i=+b.dataset.i,k=done.indexOf(i),sec=b.closest('details');
  if(k<0){done.push(i);sec.classList.add('done');b.textContent='✓ Đã học xong phần này';b.setAttribute('aria-pressed','true');var nx=document.getElementById('phan-'+(i+2));if(nx&&nx.tagName==='DETAILS'){sec.open=false;nx.open=true;nx.scrollIntoView({behavior:'smooth',block:'start'})}}
  else{done.splice(k,1);sec.classList.remove('done');b.textContent='Đánh dấu đã học';b.setAttribute('aria-pressed','false')}
  try{localStorage.setItem(KEY,JSON.stringify(done))}catch(e){}updProgress()})});
root.querySelectorAll('.ls-toc a').forEach(function(a){a.addEventListener('click',function(){var t=document.querySelector(a.getAttribute('href'));if(t&&t.tagName==='DETAILS')t.open=true})});
root.querySelectorAll('.ls-card').forEach(function(c){c.addEventListener('click',function(){var o=c.classList.toggle('open');c.setAttribute('aria-expanded',o)})});
root.querySelectorAll('.ls-case').forEach(function(box){var c=T.cases[+box.dataset.k];box.querySelectorAll('.option').forEach(function(b){b.addEventListener('click',function(){var j=+b.dataset.j;
  box.querySelectorAll('.option').forEach(function(x){x.disabled=true;var v=+x.dataset.j;if(v===c.a)x.classList.add('correct');else if(v===j)x.classList.add('wrong')});
  var ok=j===c.a;box.querySelector('.ls-fb').innerHTML='<div class="notice '+(ok?'success':'danger')+'"><b>'+(ok?'✓ Chính xác!':'✗ Chưa đúng. Đáp án: '+L(c.a)+'.')+'</b><br>'+esc(c.e)+'</div><button type="button" class="btn alt ls-retry">Làm lại tình huống</button>';
  box.querySelector('.ls-retry').onclick=function(){box.querySelectorAll('.option').forEach(function(x){x.disabled=false;x.classList.remove('correct','wrong')});box.querySelector('.ls-fb').innerHTML=''}})})});
function bindPlay(scope){scope.querySelectorAll('.ls-play:not([data-b])').forEach(function(b){b.setAttribute('data-b','1');b.addEventListener('click',function(){var f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(b.dataset.id)+'?autoplay=1&rel=0&cc_load_policy=1';f.title=b.getAttribute('aria-label');f.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';f.allowFullscreen=true;f.className='ls-frame';b.replaceWith(f)})})}
bindPlay(root);

/* Hình minh họa + hoạt động tương tác (dùng chung widgets.js / activities.js với trang bài giảng) */
(function(){
  function css(u){if(document.querySelector('link[href="'+u+'"]'))return;var l=document.createElement('link');l.rel='stylesheet';l.href=u;document.head.appendChild(l)}
  function js(u,cb){var s=document.createElement('script');s.src=u;s.onload=function(){cb(true)};s.onerror=function(){cb(false)};document.head.appendChild(s)}
  function drop(){var s=document.getElementById('hoat-dong');if(s)s.remove();var a=root.querySelector('.ls-toc a[href="#hoat-dong"]');if(a)a.parentNode.remove()}
  function go(){var W=window.LessonWidgets,X=(window.LESSON_EXTRA||{})[cid];if(!W||!X){drop();return}
    var F=X.figs||{};root.querySelectorAll('.ls-figslot').forEach(function(s){var f=F[s.dataset.i];if(f)s.outerHTML=W.figure(base+f[0],f[1]);else s.remove()});
    var box=document.getElementById('lsActs');if(X.acts&&X.acts.length){box.className='';W.render(box,X.acts,cid)}else drop();
    W.bindZoom(root)}
  css(base+'widgets.css');
  if(window.LessonWidgets&&window.LESSON_EXTRA)go();
  else js(base+'widgets.js',function(ok){if(!ok){drop();return}js(base+'activities.js',function(){go()})});
})();

/* Cập nhật tự động hằng tuần (scripts/content_watch.py + apply_approvals.py):
   - content-watch.json: video không còn xem được -> tự ẩn
   - approved.json: video / văn bản mới đã được chủ kho duyệt -> tự hiển thị */
function getJSON(u){return fetch(u,{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}
Promise.all([getJSON('../data/content-watch.json'),getJSON('../data/approved.json')]).then(function(res){var w=res[0]||{},a=res[1]||{};
  (w.dead_videos||[]).forEach(function(id){root.querySelectorAll('.ls-play[data-id="'+id+'"]').forEach(function(b){var f=b.closest('.ls-video');if(f)f.remove()})});
  var av=(a.videos||[]).filter(function(v){return v.topic===T.id&&(w.dead_videos||[]).indexOf(v.id)<0});
  var al=(a.laws||[]).filter(function(l){return l.topic===T.id});
  if(av.length){var sec=document.getElementById('video'),box=document.createElement('div');
    box.innerHTML='<h3 class="ls-vh">Video mới cập nhật <span class="ls-new">MỚI</span></h3><div class="ls-videos">'+av.map(function(v){return vcard({id:v.id,title:v.title,by:v.by,note:'Duyệt '+v.approved_at.split('-').reverse().join('/')})}).join('')+'</div>';
    var p=sec.querySelector('p');p.after(box);bindPlay(box)}
  if(al.length){var ul=root.querySelector('.ls-laws');ul.insertAdjacentHTML('afterbegin',al.map(function(l){return '<li><span class="ls-new">MỚI</span> <a href="'+esc(l.url)+'" target="_blank" rel="noopener"><b>'+esc(l.doc||l.title)+'</b></a>'+(l.doc?' – '+esc(l.title):'')+' <span class="muted small">('+esc(l.by)+(l.date?' · '+esc(l.date.split('-').reverse().join('/')):'')+')</span>'+(l.tvpl?' · <a href="'+esc(l.tvpl)+'" target="_blank" rel="noopener">Tra cứu trên thuvienphapluat ↗</a>':'')+'</li>'}).join(''))}
  if(w.updated_at){var vs=document.getElementById('video');vs.insertAdjacentHTML('beforeend','<p class="muted small">Tự kiểm tra video và tìm nội dung mới hằng tuần · lần gần nhất '+esc(new Date(w.updated_at).toLocaleDateString('vi-VN'))+'.</p>')}
});

fetch('../data/pubmed-latest.json').then(function(r){return r.json()}).then(function(d){var el=document.getElementById('lsPapers');
  var a=(d.items||[]).filter(function(x){return (x.topics||[]).indexOf(T.id)>=0}).slice(0,6);
  if(!a.length){el.innerHTML='Chưa có nghiên cứu tự động cho chuyên đề này. Dùng nút PubMed bên dưới để tra cứu.';return}
  el.classList.remove('muted');
  el.innerHTML=a.map(function(x){var ab=String(x.abstract||'');return '<details class="ls-paper"><summary><b>'+esc(x.title)+'</b><span class="muted small">'+esc(x.journal)+' · '+esc(x.pubdate)+'</span></summary><p>'+esc(ab.length>900?ab.slice(0,900)+'…':ab||'Không có tóm tắt.')+'</p><a href="'+esc(x.url)+'" target="_blank" rel="noopener">Đọc trên PubMed ↗</a></details>'}).join('')+'<p class="muted small">Đồng bộ tự động: '+esc(d.updated_at||'')+'. Danh mục đọc, không phải khuyến cáo điều trị.</p>'})
 .catch(function(){document.getElementById('lsPapers').textContent='Không tải được dữ liệu nghiên cứu.'});
})();
