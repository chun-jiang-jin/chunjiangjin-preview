// 阅读进度条 + 回到顶部(主题按钮已有,此处进度条)
(function(){
  var bar=document.createElement('div');bar.id='reading-progress';
  document.body.appendChild(bar);
  function upd(){var h=document.documentElement;var max=h.scrollHeight-h.clientHeight;bar.style.width=(max>0?(h.scrollTop/max*100):0)+'%';}
  addEventListener('scroll',upd,{passive:true});upd();
})();


// 音乐移到侧栏: 与头像/公告/分类放一块,不再左下 fixed
(function(){
  var aside=document.getElementById('aside-content');
  if(!aside || aside.querySelector('.card-music')) return;
  var card=document.createElement('div');
  card.className='card-widget card-music';
  card.innerHTML='<div class="item-headline"><i class="fas fa-music"></i><span>音乐</span></div>';
  var player=document.createElement('meting-js');
  player.setAttribute('server','kugou');
  player.setAttribute('type','playlist');
  player.setAttribute('id','collection_3_1683518173_33_0');
  player.setAttribute('fixed','false');
  player.setAttribute('mini','false');
  player.setAttribute('autoplay','false');
  player.setAttribute('volume','0.3');
  player.setAttribute('theme','#2f7fc4');
  player.setAttribute('list-max-height','180px');
  card.appendChild(player);
  var anchor=aside.querySelector('.card-announcement');
  var sticky=aside.querySelector('.sticky_layout');
  if(anchor && anchor.nextSibling) aside.insertBefore(card, anchor.nextSibling);
  else if(sticky) aside.insertBefore(card, sticky);
  else aside.appendChild(card);
})();

// 页脚运行天数 PC+mobile
(function(){
  var prefix = location.pathname.indexOf('/chunjiangjin-preview/')===0 ? '/chunjiangjin-preview/' : '/';
  var start = new Date('2027-01-01T18:00:00+08:00');
  var days = Math.max(1, Math.floor((Date.now()-start.getTime())/86400000)+1);
  var footer = document.getElementById('footer-wrap') || document.querySelector('#footer');
  if(footer && !footer.querySelector('.runtime-days')){
    var d=document.createElement('div'); d.className='runtime-days';
    d.textContent='小窝已运行 '+days+' 天';
    footer.appendChild(d);
  }
})();

// v10 整站全屏背景逻辑完整 PC+mobile: 每页同一张随机图,横幅透明透出固定背景,无接缝
(function(){
  var prefix = location.pathname.indexOf('/chunjiangjin-preview/')===0 ? '/chunjiangjin-preview/' : '/';
  function apply(){
    var mobile = matchMedia('(max-width:768px)').matches;
    var pool = mobile
      ? ['bg-home-mobile.webp','cover-cumulonimbus.webp','cover-whale.webp']
      : ['bg-home-desktop.webp','cover-cumulonimbus.webp','cover-whale.webp','cover-cloud.webp'];
    var last=null; try{last=localStorage.getItem('bg-last');}catch(e){}
    var choices=pool.filter(function(x){return x!==last;});
    var pick=choices[Math.floor(Math.random()*choices.length)]||pool[0];
    try{localStorage.setItem('bg-last',pick);}catch(e){}
    var url=prefix+'assets/images/'+pick;
    var img=new Image();
    img.onload=function(){
      document.documentElement.style.setProperty('--site-bg','url('+url+')');
      document.documentElement.dataset.siteBg=pick;
      var webBg=document.getElementById('web_bg');
      if(webBg) webBg.style.backgroundImage='url('+url+')';
      // 所有页面横幅/页脚透明,透出同一张固定全屏背景,滚动连续无接缝
      document.querySelectorAll('#page-header,#footer').forEach(function(el){el.style.backgroundImage='none';});
    };
    img.src=url;
  }
  apply();
  var wasMobile=matchMedia('(max-width:768px)').matches;
  addEventListener('resize',function(){
    var m=matchMedia('(max-width:768px)').matches;
    if(m!==wasMobile){wasMobile=m;apply();}
  },{passive:true});
})();

// 网站信息详细: 分类数目 + 标签数目(构建时生成的 webinfo.json)
(function(){
  var box = document.querySelector('.card-webinfo .webinfo');
  if(!box || box.querySelector('.webinfo-cat')) return;
  var prefix = location.pathname.indexOf('/chunjiangjin-preview/')===0 ? '/chunjiangjin-preview/' : '/';
  function row(cls, name, count){
    var d=document.createElement('div'); d.className='webinfo-item '+cls;
    d.innerHTML='<div class="item-name">'+name+' :</div><div class="item-count">'+count+'</div>';
    return d;
  }
  function insert(cats, tags){
    var first = box.querySelector('.webinfo-item');
    var tagRow = row('webinfo-tag','标签数目',tags);
    var catRow = row('webinfo-cat','分类数目',cats);
    if(first && first.nextSibling){ box.insertBefore(tagRow, first.nextSibling); box.insertBefore(catRow, tagRow); }
    else { box.appendChild(catRow); box.appendChild(tagRow); }
  }
  fetch(prefix+'webinfo.json').then(function(r){return r.json();})
    .then(function(d){ insert(d.categories, d.tags); })
    .catch(function(){ insert(5,10); });
})();

// v9 卡片入场错峰 PC+mobile (IntersectionObserver, 减少动态时直接显示)
(function(){
  var els = document.querySelectorAll('#recent-posts>.recent-post-item, #aside-content .card-widget, .flink .flink-list-item, #archive .article-sort-item');
  if(!els.length) return;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduced || !('IntersectionObserver' in window)) return; // 不加隐藏类, 直接可见
  els.forEach(function(el, i){
    el.classList.add('reveal-init');
    el.style.animationDelay = Math.min(i, 8) * 70 + 'ms';
  });
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){ en.target.classList.add('revealed'); io.unobserve(en.target); }
    });
  }, {threshold: 0.08, rootMargin: '0px 0px -4% 0px'});
  els.forEach(function(el){ io.observe(el); });
  // 兜底: 2.5s 后未触发的全部显示, 防内容被藏住
  setTimeout(function(){ els.forEach(function(el){ el.classList.add('revealed'); }); }, 2500);
})();
