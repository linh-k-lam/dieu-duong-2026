/* Bộ vẽ dashboard báo cáo (không cần thư viện ngoài).
   Mỗi báo cáo = 1 trang bao-cao/<id>/index.html + 1 tệp số liệu bao-cao/<id>/data.js (window.DASHBOARD = {...}).
   Cấu trúc số liệu: xem skill "web-dao-tao-dieu-duong" (references/dashboard-format.md). */
(function(){
'use strict';
var D=window.DASHBOARD;var root=document.getElementById('dash');
if(!root)return;
if(!D){root.innerHTML='<p class="db-err">Không tải được số liệu báo cáo (data.js).</p>';return}
// amber #d9a441 is reserved for "chưa đạt mục tiêu"; red is not used on this site
var PAL=['#0077c0','#2bb3a3','#5b6b9a','#7fb7e0','#0b3a5c','#8fd3c7','#b08ad6','#9aa9b6','#4f8f6f','#a3b8cc'];
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function isNum(v){return typeof v==='number'&&isFinite(v)}
// dec given (block/KPI "decimals") = always show that many decimals, like the source (94,0%); otherwise up to 2, trimmed
function num(v,dec){if(!isNum(v))return '';return dec!=null?v.toLocaleString('vi-VN',{minimumFractionDigits:dec,maximumFractionDigits:dec}):v.toLocaleString('vi-VN',{maximumFractionDigits:2})}
function fmt(v,unit,dec){if(v==null||v==='')return 'Chưa có dữ liệu';if(!isNum(v))return esc(v);var u=unit||'';return num(v,dec)+(u==='%'?'%':u?' '+esc(u):'')}
function srcLine(b){return b.source?'<div class="db-src">Nguồn: '+esc(b.source)+'</div>':''}
function noteLine(b){return b.note?'<p class="db-note">'+esc(b.note)+'</p>':''}
function head(b){return b.title?'<h3>'+esc(b.title)+'</h3>':''}
function meets(v,t,good){if(!isNum(v)||!isNum(t))return null;return good==='down'?v<=t:v>=t}

/* ---------- blocks ---------- */
function kpis(items){
  return '<div class="db-kpis">'+items.map(function(k){
    var ok=meets(k.value,k.target,k.good);var delta='';
    if(isNum(k.value)&&isNum(k.prev)){var d=k.value-k.prev;var better=k.good==='down'?d<0:d>0;
      delta='<div class="db-delta '+(d===0?'':better?'up':'down')+'">'+(d>0?'▲ ':d<0?'▼ ':'■ ')+num(Math.abs(d))+(k.unit==='%'?' điểm %':k.unit?' '+esc(k.unit):'')+' so với '+esc(k.prevLabel||'kỳ trước')+'</div>'}
    return '<div class="db-kpi'+(ok===false?' miss':'')+'"><div class="db-kl">'+esc(k.label)+'</div><div class="db-kv'+(isNum(k.value)?'':' none')+'">'+fmt(k.value,k.unit,k.decimals)+'</div>'+
      (isNum(k.target)?'<div class="db-kt">Mục tiêu '+(k.good==='down'?'≤ ':'≥ ')+fmt(k.target,k.unit,k.decimals)+' · <b>'+(ok?'Đạt':'Chưa đạt')+'</b></div>':'')+
      delta+(k.note?'<div class="db-kn">'+esc(k.note)+'</div>':'')+'</div>'}).join('')+'</div>';
}
function bars(b){
  var max=isNum(b.max)?b.max:(b.unit==='%'?100:Math.max.apply(null,b.items.map(function(i){return isNum(i[1])?i[1]:0}).concat([1])));
  return head(b)+b.items.map(function(i){var v=i[1],t=i[2],ok=meets(v,t,b.good);var w=isNum(v)?Math.max(0,Math.min(100,v/max*100)):0;
    return '<div class="db-bar"><div class="db-bh"><span>'+esc(i[0])+'</span><b>'+fmt(v,b.unit,b.decimals)+'</b></div><div class="db-track">'+
      '<i class="'+(ok===false?'low':'')+'" style="width:'+w.toFixed(2)+'%"></i>'+(isNum(t)?'<s style="left:'+Math.min(100,t/max*100).toFixed(2)+'%" title="Mục tiêu"></s>':'')+'</div>'+
      (isNum(t)?'<div class="db-kt">Mục tiêu '+(b.good==='down'?'≤ ':'≥ ')+fmt(t,b.unit,b.decimals)+'</div>':'')+'</div>'}).join('')+noteLine(b)+srcLine(b);
}
function dataTable(cols,rows,unit,dec){
  return '<div class="db-tw"><table class="db-table"><thead><tr>'+cols.map(function(c){return '<th>'+esc(c)+'</th>'}).join('')+'</tr></thead><tbody>'+
    rows.map(function(r){return '<tr>'+r.map(function(c,j){return j&&isNum(c)?'<td class="n">'+fmt(c,unit,dec)+'</td>':'<td'+(j&&c==null?' class="n"':'')+'>'+(c==null?'–':esc(c))+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>';
}
function legend(names,b){var t=b&&isNum(b.target)?'<span><i class="db-tg"></i>Mục tiêu '+(b.good==='down'?'≤ ':'≥ ')+fmt(b.target,b.unit,b.decimals)+'</span>':'';
  return names.length>1||t?'<div class="db-leg">'+(names.length>1?names.map(function(n,i){return '<span><i style="background:'+PAL[i%PAL.length]+'"></i>'+esc(n)+'</span>'}).join(''):'')+t+'</div>':''}
function seriesTable(b){var cols=[''].concat(b.series.map(function(s){return s.name||'Giá trị'}));
  return '<details class="db-raw"><summary>Xem bảng số liệu</summary>'+dataTable(cols,b.categories.map(function(c,i){return [c].concat(b.series.map(function(s){return s.values[i]}))}),b.unit,b.decimals)+'</details>'}
function chartShell(b,kind){return head(b)+legend(b.series?b.series.map(function(s){return s.name||''}):[],kind==='columns'?b:null)+'<div class="db-chart" data-kind="'+kind+'"></div>'+(kind==='donut'?'':seriesTable(b))+noteLine(b)+srcLine(b)}

function drawColumns(el,b,W){
  var n=b.categories.length,S=b.series.length,H=260,top=26,bot=b.categories.some(function(c){return String(c).length>8})&&W<560?64:36,left=8,ch=H-top-bot;
  var all=[];b.series.forEach(function(s){s.values.forEach(function(v){if(isNum(v))all.push(v)})});
  var max=isNum(b.max)?b.max:Math.max.apply(null,all.concat(isNum(b.target)?[b.target]:[]).concat([1]))*1.08;
  var gw=(W-left*2)/n,bw=Math.min(46,(gw*0.78)/S),fs=W<480?11:13,o='';
  for(var i=0;i<n;i++){var gx=left+gw*i+(gw-bw*S)/2;
    for(var j=0;j<S;j++){var v=b.series[j].values[i];if(!isNum(v))continue;var h=Math.max(0,v/max*ch),x=gx+bw*j,y=top+ch-h;
      var miss=S===1&&meets(v,b.target,b.good)===false;
      o+='<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+(bw-3).toFixed(1)+'" height="'+h.toFixed(1)+'" rx="3" fill="'+(miss?'#d9a441':PAL[j%PAL.length])+'"><title>'+esc(b.categories[i])+' – '+esc(b.series[j].name||'')+': '+fmt(v,b.unit,b.decimals)+'</title></rect>';
      if(S*n<=24||S===1)o+='<text x="'+(x+(bw-3)/2).toFixed(1)+'" y="'+(y-5).toFixed(1)+'" font-size="'+(S>2?fs-2:fs)+'" text-anchor="middle" fill="#1d2733">'+num(v,b.decimals)+'</text>'}
    var lab=String(b.categories[i]);var lx=left+gw*i+gw/2,ly=top+ch+18;
    o+=bot>40?'<text x="'+lx+'" y="'+ly+'" font-size="'+fs+'" text-anchor="end" transform="rotate(-35 '+lx+' '+ly+')" fill="#5b6876">'+esc(lab)+'</text>':'<text x="'+lx+'" y="'+ly+'" font-size="'+fs+'" text-anchor="middle" fill="#5b6876">'+esc(lab)+'</text>'}
  o='<line x1="'+left+'" x2="'+(W-left)+'" y1="'+(top+ch)+'" y2="'+(top+ch)+'" stroke="#c9d6e1"/>'+o;
  if(isNum(b.target)){var ty=top+ch-b.target/max*ch;o+='<line x1="'+left+'" x2="'+(W-left)+'" y1="'+ty+'" y2="'+ty+'" stroke="#0b3a5c" stroke-dasharray="6 4"/>'}
  el.innerHTML='<svg width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(b.title||'Biểu đồ cột')+'">'+o+'</svg>';
}
function drawLine(el,b,W){
  var fs=W<480?11:13,n=b.categories.length,H=250,top=26,bot=34,left=W<480?34:44,right=W<480?18:24,ch=H-top-bot,all=[];
  b.series.forEach(function(s){s.values.forEach(function(v){if(isNum(v))all.push(v)})});if(isNum(b.target))all.push(b.target);if(!all.length)all=[0,1];
  var lo=Math.min.apply(null,all),hi=Math.max.apply(null,all),rg=(hi-lo)||Math.abs(hi)*0.1||1;
  var mn=isNum(b.min)?b.min:Math.max(0,lo-rg*0.8),mx=isNum(b.max)?b.max:hi+rg*0.35;if(b.unit==='%'&&!isNum(b.max))mx=Math.min(mx,100+rg*0.1);
  var X=function(i){return left+(n<2?(W-left-right)/2:(W-left-right)*i/(n-1))},Y=function(v){return top+ch-(v-mn)/(mx-mn)*ch};
  var o='';
  // y axis: 3 gridlines with values, so a scale that does not start at 0 is visible to the reader
  for(var g=0;g<3;g++){var gv=mn+(mx-mn)*g/2,gy=Y(gv);o+='<line x1="'+left+'" x2="'+(W-right)+'" y1="'+gy.toFixed(1)+'" y2="'+gy.toFixed(1)+'" stroke="'+(g?'#eef2f5':'#c9d6e1')+'"/><text x="'+(left-6)+'" y="'+(gy+4).toFixed(1)+'" font-size="'+(fs-1)+'" text-anchor="end" fill="#8593a0">'+num(gv,Math.abs(mx-mn)<10?1:0)+'</text>'}
  var step=Math.ceil(n/(W<480?6:12));
  b.categories.forEach(function(c,i){if(i%step===0||i===n-1)o+='<text x="'+X(i)+'" y="'+(top+ch+20)+'" font-size="'+fs+'" text-anchor="'+(i===0?'start':i===n-1?'end':'middle')+'" fill="#5b6876">'+esc(c)+'</text>'});
  if(isNum(b.target)){var ty=Y(b.target);o+='<line x1="'+left+'" x2="'+(W-right)+'" y1="'+ty+'" y2="'+ty+'" stroke="#0b3a5c" stroke-dasharray="6 4"/><text x="'+(left+4)+'" y="'+(ty+(ty<top+ch-20?16:-6))+'" font-size="'+fs+'" text-anchor="start" fill="#0b3a5c">Mục tiêu '+fmt(b.target,b.unit,b.decimals)+'</text>'}
  b.series.forEach(function(s,j){var c=PAL[j%PAL.length],d='',pts='';
    s.values.forEach(function(v,i){if(!isNum(v))return;d+=(d?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1);
      pts+='<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(v).toFixed(1)+'" r="4" fill="#fff" stroke="'+c+'" stroke-width="2.5"><title>'+esc(b.categories[i])+(s.name?' – '+esc(s.name):'')+': '+fmt(v,b.unit,b.decimals)+'</title></circle>';
      var last=i===s.values.length-1;if((b.series.length===1&&n<=(W<480?7:13))||last)pts+='<text x="'+X(i).toFixed(1)+'" y="'+(Y(v)-9).toFixed(1)+'" font-size="'+fs+'" text-anchor="'+(last&&n>1?'end':'middle')+'" fill="'+c+'" font-weight="700">'+num(v,b.decimals)+'</text>'});
    o+='<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="3" stroke-linejoin="round"/>'+pts});
  el.innerHTML='<svg width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(b.title||'Biểu đồ đường')+'">'+o+'</svg>';
}
function donut(b){
  var tot=b.items.reduce(function(a,i){return a+(isNum(i[1])?i[1]:0)},0)||1,a0=-Math.PI/2,o='';
  b.items.forEach(function(it,i){var v=isNum(it[1])?it[1]:0;if(!v)return;var a1=a0+v/tot*Math.PI*2,big=a1-a0>Math.PI?1:0,R=90,r=56;
    if(v/tot>0.9999){o+='<circle cx="100" cy="100" r="73" fill="none" stroke="'+PAL[i%PAL.length]+'" stroke-width="34"/>'}
    else{var p=function(a,rr){return (100+rr*Math.cos(a)).toFixed(2)+' '+(100+rr*Math.sin(a)).toFixed(2)};
    o+='<path d="M'+p(a0,R)+'A'+R+' '+R+' 0 '+big+' 1 '+p(a1,R)+'L'+p(a1,r)+'A'+r+' '+r+' 0 '+big+' 0 '+p(a0,r)+'Z" fill="'+PAL[i%PAL.length]+'"><title>'+esc(it[0])+': '+fmt(v,b.unit,b.decimals)+'</title></path>'}a0=a1});
  var center=isNum(b.total)?b.total:b.items.reduce(function(a,i){return a+(isNum(i[1])?i[1]:0)},0);
  return head(b)+'<div class="db-donut"><svg viewBox="0 0 200 200" width="180" height="180" role="img" aria-label="'+esc(b.title||'Biểu đồ tròn')+'">'+o+
    '<text x="100" y="98" text-anchor="middle" font-size="26" font-weight="700" fill="#0b3a5c">'+num(center)+'</text><text x="100" y="120" text-anchor="middle" font-size="13" fill="#5b6876">'+esc(b.totalLabel||'Tổng')+'</text></svg>'+
    '<ul>'+b.items.map(function(it,i){return '<li><i style="background:'+PAL[i%PAL.length]+'"></i><span>'+esc(it[0])+'</span><b>'+fmt(it[1],b.unit,b.decimals)+(isNum(it[1])&&b.unit!=='%'?' <small>('+num(it[1]/tot*100,1)+'%)</small>':'')+'</b></li>'}).join('')+'</ul></div>'+noteLine(b)+srcLine(b);
}
function block(b){
  switch(b.type){
    case 'kpis':return head(b)+kpis(b.items)+noteLine(b)+srcLine(b);
    case 'bars':return bars(b);
    case 'columns':return chartShell(b,'columns');
    case 'line':return chartShell(b,'line');
    case 'donut':return donut(b);
    case 'table':return head(b)+dataTable(b.columns,b.rows,b.unit,b.decimals)+noteLine(b)+srcLine(b);
    case 'list':var t=b.ordered?'ol':'ul';return head(b)+'<'+t+'>'+b.items.map(function(i){return '<li>'+esc(i)+'</li>'}).join('')+'</'+t+'>'+srcLine(b);
    case 'text':return head(b)+(b.paragraphs||[]).map(function(p){return '<p>'+esc(p)+'</p>'}).join('')+srcLine(b);
    case 'note':return '<div class="db-callout">'+esc(b.text)+'</div>';
    default:return '<p class="db-err">Khối không hỗ trợ: '+esc(b.type)+'</p>';
  }
}

/* ---------- page ---------- */
document.title=(D.title||'Báo cáo')+' | BV Đống Đa';
var secs=D.sections||[],tabs=secs.length>1&&D.layout!=='scroll';
var h='<header><small>BỆNH VIỆN ĐA KHOA ĐỐNG ĐA · '+esc((D.unit||'Phòng Điều dưỡng').toUpperCase())+'</small><h1>'+esc(D.title)+'</h1>'+(D.subtitle?'<div>'+esc(D.subtitle)+'</div>':'')+
  '<div class="db-meta">'+(D.period?'<span>Kỳ báo cáo: <b>'+esc(D.period)+'</b></span>':'')+(D.updated?'<span>Cập nhật: '+esc(D.updated)+'</span>':'')+'</div></header>'+
  '<div class="db-tools"><a href="../">← Tất cả báo cáo</a><button type="button" onclick="window.print()">In / Lưu PDF</button><button type="button" id="dbShare">Chia sẻ đường dẫn</button><span id="dbStatus" class="db-src" role="status"></span></div>';
if(D.summary)h+='<p class="db-summary">'+esc(D.summary)+'</p>';
if(D.kpis&&D.kpis.length)h+=kpis(D.kpis);
if(tabs)h+='<nav class="db-tabs" aria-label="Các phần báo cáo">'+secs.map(function(s,i){return '<button type="button" aria-selected="'+(i===0)+'" data-i="'+i+'">'+esc(s.tab||s.title)+'</button>'}).join('')+'</nav>';
h+=secs.map(function(s,i){return '<section class="db-sec'+(tabs&&i?' db-hide':'')+'" data-i="'+i+'"><h2>'+esc(s.title)+'</h2>'+(s.intro?'<p>'+esc(s.intro)+'</p>':'')+
  (s.blocks||[]).map(function(b,k){return '<div class="db-block db-t-'+esc(b.type)+'" data-s="'+i+'" data-b="'+k+'">'+block(b)+'</div>'}).join('')+'</section>'}).join('');
h+='<footer class="db-foot">'+(D.sources&&D.sources.length?'<b>Nguồn dữ liệu:</b><ul>'+D.sources.map(function(s){return '<li>'+esc(s)+'</li>'}).join('')+'</ul>':'')+(D.footnote?'<p>'+esc(D.footnote)+'</p>':'')+'</footer>';
root.innerHTML=h;

function drawAll(){root.querySelectorAll('.db-chart').forEach(function(el){var w=el.clientWidth;if(!w)return;var bl=el.closest('.db-block'),b=secs[bl.dataset.s].blocks[bl.dataset.b];
  (el.dataset.kind==='line'?drawLine:drawColumns)(el,b,Math.max(260,Math.floor(w)))})}
function showTab(btn){
  root.querySelectorAll('.db-tabs button').forEach(function(x){x.setAttribute('aria-selected',String(x===btn))});
  root.querySelectorAll('.db-sec').forEach(function(s){s.classList.toggle('db-hide',s.dataset.i!==btn.dataset.i)});drawAll()}
root.querySelectorAll('.db-tabs button').forEach(function(btn){btn.addEventListener('click',function(){showTab(btn);
  if(history.replaceState)history.replaceState(null,'','#phan-'+(+btn.dataset.i+1))})});
var hm=/^#phan-(\d+)$/.exec(location.hash);if(hm){var hb=root.querySelector('.db-tabs button[data-i="'+(hm[1]-1)+'"]');if(hb)showTab(hb)}
document.getElementById('dbShare').addEventListener('click',function(){var s=document.getElementById('dbStatus');
  if(navigator.share)navigator.share({title:document.title,url:location.href}).catch(function(){});
  else if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(location.href).then(function(){s.textContent='Đã sao chép đường dẫn.'});
  else s.textContent='Hãy sao chép địa chỉ trên thanh trình duyệt để chia sẻ.'});
var rt;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(drawAll,150)});
window.addEventListener('beforeprint',function(){root.querySelectorAll('.db-sec').forEach(function(s){s.classList.remove('db-hide')});drawAll()});
window.addEventListener('afterprint',function(){var cur=root.querySelector('.db-tabs button[aria-selected="true"]');if(cur)root.querySelectorAll('.db-sec').forEach(function(s){s.classList.toggle('db-hide',s.dataset.i!==cur.dataset.i)});drawAll()});
drawAll();
})();
