// Thanh điều hướng chung cho mọi trang. Mỗi trang chỉ cần:
// <link rel="stylesheet" href="(đường dẫn)/assets/site.css"><script src="(đường dẫn)/assets/nav.js" defer></script>
(function(){
  var me=document.currentScript;var base=me.src.replace(/assets\/nav\.js.*$/,'');
  var rel=location.href.slice(base.length).split('#')[0];var path=rel.split('?')[0];
  var pg=new URLSearchParams(location.search).get('page')||'';
  var items=[
    ['report','Báo cáo',''],
    ['lessons','Bài giảng','dao-tao/'],
    ['quiz','Làm quiz','dao-tao/?page=quizzes'],
    ['admin','Quản lý kết quả','dao-tao/?page=admin']
  ];
  var cur='report';
  if(path.indexOf('dao-tao')===0)cur=(pg==='quizzes'||pg==='quiz')?'quiz':pg==='admin'?'admin':'lessons';
  else if(path.indexOf('bai-giang')===0)cur='lessons';
  var e=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var html='<div class="bv-top"><div class="bv-in"><span>BỆNH VIỆN ĐA KHOA ĐỐNG ĐA · PHÒNG ĐIỀU DƯỠNG</span><span class="bv-r"><a href="https://benhviendongda.vn/" target="_blank" rel="noopener">benhviendongda.vn ↗</a></span></div></div>'+
   '<div class="bv-head" id="bvHead"><div class="bv-in"><a class="bv-logo" href="'+e(base)+'"><img src="'+e(base)+'assets/logo.jpg" alt="Logo Bệnh viện Đa khoa Đống Đa" width="52" height="52"><span class="bv-name"><b>BV ĐA KHOA ĐỐNG ĐA</b><span>Phòng Điều dưỡng · Báo cáo &amp; Đào tạo</span></span></a>'+
   '<button class="bv-toggle" type="button" aria-label="Mở menu" aria-expanded="false" aria-controls="bvMenu"><svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M3 6h16M3 11h16M3 16h16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>'+
   '<ul class="bv-menu" id="bvMenu" role="navigation" aria-label="Điều hướng chính">'+items.map(function(it){return '<li><a href="'+e(base+it[2])+'"'+(it[0]===cur?' aria-current="page"':'')+'>'+e(it[1])+'</a></li>'}).join('')+'</ul></div></div>';
  var wrap=document.createElement('div');wrap.innerHTML=html;
  document.body.insertBefore(wrap.lastChild,document.body.firstChild);
  document.body.insertBefore(wrap.firstChild,document.body.firstChild);
  if(!document.querySelector('link[rel~="icon"]')){var fi=document.createElement('link');fi.rel='icon';fi.href=base+'assets/logo.jpg';document.head.appendChild(fi)}
  var head=document.getElementById('bvHead'),btn=head.querySelector('.bv-toggle');
  btn.addEventListener('click',function(){var o=head.classList.toggle('open');btn.setAttribute('aria-expanded',o);btn.setAttribute('aria-label',o?'Đóng menu':'Mở menu')});
  document.addEventListener('keydown',function(ev){if(ev.key==='Escape'&&head.classList.contains('open')){head.classList.remove('open');btn.setAttribute('aria-expanded','false');btn.focus()}});
})();
