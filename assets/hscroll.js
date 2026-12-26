;(function(){
  /* 章節目錄標題被截斷（尾巴「…」）：用該段 H2 的完整文字換回來，手機版目錄也一起用完整標題 */
  if(window.__chapfull)return;window.__chapfull=1;
  function fix(){[].slice.call(document.querySelectorAll('nav.fw_chap a[href^="#"]')).forEach(function(a){
    var b=a.querySelector('b'),t=a.textContent.replace(b?b.textContent:'','').trim();if(!/…$/.test(t))return;
    var el;try{el=document.querySelector(a.getAttribute('href'))}catch(x){}if(!el)return;
    var h=el.matches&&el.matches('h1,h2,h3')?el:el.querySelector('h2,h3');if(!h)return;
    var full=h.textContent.trim(),pre=t.replace(/…$/,'').trim();if(!full)return;
    [].slice.call(a.childNodes).forEach(function(n){if(n.nodeType===3)a.removeChild(n)});a.appendChild(document.createTextNode(full));});}
  fix();document.addEventListener('DOMContentLoaded',fix);
})();
/* 橫向捲動區塊：隱藏底下捲軸，箭頭放在區塊左右兩側自己的位置（不蓋到字）。第一格只有右箭頭，往後捲才出現左箭頭。 */
(function(){
  if(window.__hs)return;window.__hs=1;
  var st=document.createElement('style');
  st.textContent='.hs_noscroll{scrollbar-width:none!important;-ms-overflow-style:none!important}.hs_noscroll::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}'
   +'.hs_wrap{min-width:0;display:flex;align-items:center;gap:4px;width:100%;max-width:100%;box-sizing:border-box}'
   +'.hs_wrap>.hs_noscroll{flex:1 1 0!important;min-width:0!important;width:auto!important;max-width:none!important}'
   +'.hs_arrow{flex:0 0 30px;width:30px;height:40px;margin:0;padding:0;border:0;background:transparent;color:#f47a55;cursor:pointer;visibility:hidden;display:flex;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent}.hs_arrow svg{width:22px;height:22px;display:block}'
   +'.hs_tall{display:block}.hs_tall>.hs_noscroll{margin-top:0!important}.hs_bar{display:flex;justify-content:flex-end;align-items:center;gap:0;height:30px}.hs_bar .hs_arrow{flex:0 0 34px;width:34px;height:30px}.hs_bar .hs_arrow svg{width:20px;height:20px}.hs_arrow.on{visibility:visible}.hs_arrow:hover{color:#d9531e}.hs_arrow:focus-visible{outline:3px solid #d97706;outline-offset:2px}';
  document.head.appendChild(st);
  var items=[];
  function mk(el,dir){var b=document.createElement('button');b.type='button';b.className='hs_arrow';b.setAttribute('aria-label',dir<0?'往左':'往右');b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(dir<0?'M15 4 7 12l8 8':'M9 4l8 8-8 8')+'"/></svg>';
    b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();
      var tabs=el.querySelectorAll('[role=tab]');
      if(tabs.length>1){var cur=-1;for(var i=0;i<tabs.length;i++){if(tabs[i].getAttribute('aria-selected')==='true'){cur=i;break;}}
        if(cur<0)cur=0;var nx=Math.max(0,Math.min(tabs.length-1,cur+dir));
        if(nx!==cur){tabs[nx].click();var t=tabs[nx],tl=t.getBoundingClientRect().left-el.getBoundingClientRect().left+el.scrollLeft;el.scrollTo({left:tl-(el.clientWidth-t.offsetWidth)/2,behavior:'smooth'});}
        upd();return;}
      el.scrollBy({left:dir*Math.max(120,el.clientWidth*0.8),behavior:'smooth'});});return b;}
  /* 電腦版：滑鼠按住左右拖曳也能捲動（手機本來就能直接滑） */
  function drag(el){var down=false,sx=0,sl=0,moved=false;
    el.style.cursor='grab';
    el.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'||e.button!==0)return;down=true;moved=false;sx=e.clientX;sl=el.scrollLeft;});
    window.addEventListener('pointermove',function(e){if(!down)return;var dx=e.clientX-sx;if(Math.abs(dx)>5){moved=true;el.style.cursor='grabbing';el.style.userSelect='none';}if(moved)el.scrollLeft=sl-dx;});
    window.addEventListener('pointerup',function(){if(!down)return;down=false;el.style.cursor='grab';el.style.userSelect='';});
    el.addEventListener('click',function(e){if(moved){e.preventDefault();e.stopPropagation();moved=false;}},true);}
  function scan(){
    var all=document.body.querySelectorAll('*');
    for(var i=0;i<all.length;i++){var el=all[i];
      if(el.__hs||/fw_switch|fw_js/.test(el.className&&el.className.baseVal===undefined?el.className:'')||el.tagName==='HTML'||el.tagName==='BODY'||el.classList.contains('hs_arrow')||el.classList.contains('hs_wrap'))continue;
      if(el.clientWidth<150||el.clientWidth>document.documentElement.clientWidth+2||el.scrollWidth<=el.clientWidth+2)continue;
      var ox=getComputedStyle(el).overflowX;if(ox!=='auto'&&ox!=='scroll')continue;
      var p=el.parentNode;if(!p)continue;
      el.__hs=1;
      var tall=!!(el.querySelector(':scope>table')||/ba_wrap|table/i.test(el.className||''));
      var w=document.createElement('div');w.className='hs_wrap'+(tall?' hs_tall':'');
      var l=mk(el,-1),r=mk(el,1);
      p.insertBefore(w,el);
      if(tall){var bar=document.createElement('div');bar.className='hs_bar';bar.appendChild(l);bar.appendChild(r);w.appendChild(bar);w.appendChild(el);}
      else{w.appendChild(l);w.appendChild(el);w.appendChild(r);}
      el.classList.add('hs_noscroll');
      items.push({el:el,l:l,r:r});
      el.addEventListener('scroll',upd,{passive:true});
      el.addEventListener('click',function(){setTimeout(upd,60);});
      drag(el);}
    upd();}
  var pend=0;function upd(){if(pend)return;pend=requestAnimationFrame(function(){pend=0;
    items.forEach(function(it){var el=it.el;
      var over=el.scrollWidth>el.clientWidth+2;
      var tabs=el.querySelectorAll('[role=tab]');
      if(over&&tabs.length>1){var cur=0;for(var i=0;i<tabs.length;i++){if(tabs[i].getAttribute('aria-selected')==='true'){cur=i;break;}}
        it.l.classList.toggle('on',cur>0);it.r.classList.toggle('on',cur<tabs.length-1);return;}
      it.l.classList.toggle('on',over&&el.scrollLeft>2);
      it.r.classList.toggle('on',over&&el.scrollLeft+el.clientWidth<el.scrollWidth-2);});});}
  window.addEventListener('resize',function(){scan();upd();});
  window.addEventListener('load',function(){scan();setTimeout(scan,700);setTimeout(scan,2000);});
  if(document.readyState!=='loading')scan();else document.addEventListener('DOMContentLoaded',scan);
})();

/* 麵包屑：手機/平板上移 + 向下捲動時吸頂的薄條（原 nav 與 BreadcrumbList 結構化資料不動，吸頂條只是視覺副本） */
(function(){
  if(window.__crumbfix)return;window.__crumbfix=1;
  var st=document.createElement('style');
  st.textContent='.chap_fix,.chap_panel{display:none}@media(max-width:640px){.fw_points_r>li:last-child{border-bottom:0!important}}@media(max-width:900px){.fw_hero_full{align-items:flex-start!important}.fw_hero_split_bg{padding-top:0!important}.fw_wrap:has(>.site_crumbs){padding-top:22px!important}.site_crumbs{margin-bottom:12px!important}}'+
  '.crumb_fix{position:fixed;left:0;right:0;top:0;z-index:19;height:32px;background:rgba(255,255,255,.97);border-bottom:1px solid #e3e7ee;box-shadow:0 1px 6px rgba(20,30,50,.08);transform:translateY(-140%);transition:transform .18s ease;display:none;font:12px/32px "Microsoft JhengHei UI","Microsoft JhengHei",system-ui,sans-serif;color:#59616B}'+
  '.crumb_fix.show{transform:none}'+
  '.crumb_fix .cf_in{display:flex;align-items:center;gap:6px;height:32px;padding:0 14px;overflow-x:auto;white-space:nowrap;scrollbar-width:none;-webkit-overflow-scrolling:touch}'+
  '.crumb_fix .cf_in::-webkit-scrollbar{display:none}'+
  '.crumb_fix a{color:#59616B;text-decoration:none;padding:6px 2px}.crumb_fix i{font-style:normal;color:#526075}.crumb_fix b{color:#243B5E;font-weight:700}'+
  '.crumb_fix{display:block}@media(min-width:901px){.crumb_fix{height:38px;font-size:14px;line-height:38px}.crumb_fix .cf_in{height:38px;padding:0 max(24px,calc((100vw - 1240px)/2));gap:8px}}';
  document.head.appendChild(st);
  function init(){
    var c=document.querySelector('nav.site_crumbs');if(!c||document.querySelector('.crumb_fix'))return;
    var lis=c.querySelectorAll('li');if(lis.length<2)return;
    var bar=document.createElement('div');bar.className='crumb_fix';bar.setAttribute('aria-hidden','true');bar.inert=true;
    var in_=document.createElement('div');in_.className='cf_in';
    Array.prototype.forEach.call(lis,function(li,i){
      if(i)in_.appendChild(Object.assign(document.createElement('i'),{textContent:'›'}));
      var a=li.querySelector('a');
      if(a&&!li.querySelector('[aria-current]')){var x=document.createElement('a');x.href=a.getAttribute('href');x.textContent=a.textContent.trim();x.tabIndex=-1;in_.appendChild(x);}
      else{var b=document.createElement('b');b.textContent=li.textContent.trim();in_.appendChild(b);}
    });
    /* 統一高度：面包屑離頁首底部固定約 22px（手機/平板），各種首圖版型都一樣 */
    var wrap=c.parentElement,chromeEl=document.querySelector('.site_chrome')||document.querySelector('header.site_header');
    function norm(){if(!wrap||!chromeEl)return;
      if(window.innerWidth>900){wrap.style.paddingTop='';return;}
      wrap.style.paddingTop='22px';
      var gap=c.getBoundingClientRect().top+window.pageYOffset-chromeEl.getBoundingClientRect().height;
      var d=Math.round(gap-22);if(d>0){wrap.style.paddingTop=Math.max(0,22-d)+'px';d-=22;var p=wrap.parentElement;while(d>0&&p&&p!==document.body){var pt=parseFloat(getComputedStyle(p).paddingTop)||0;if(pt>0){var cut=Math.min(pt,d);p.style.paddingTop=(pt-cut)+'px';d-=cut;}p=p.parentElement;}}}
    norm();window.addEventListener('load',function(){norm();setTimeout(norm,700);setTimeout(norm,2000);});window.addEventListener('resize',norm);
    bar.appendChild(in_);document.body.appendChild(bar);
    in_.scrollLeft=in_.scrollWidth;
    var ticking=0;
    var chrome=document.querySelector('.site_chrome')||document.querySelector('header.site_header');function f(){ticking=0;var hb=chrome?Math.max(0,Math.round(chrome.getBoundingClientRect().bottom)):0;var sb=document.querySelector('nav.mm_subbar');if(sb){var sr=sb.getBoundingClientRect();if(sr.height&&sr.top<=hb+2&&sr.bottom>hb)hb=Math.round(sr.bottom);}bar.style.top=hb+'px';bar.classList.toggle('show',c.getBoundingClientRect().bottom<hb);}
    f();
    window.addEventListener('resize',f);window.addEventListener('scroll',function(){if(!ticking){ticking=1;requestAnimationFrame(f);}},{passive:true});
  }
  if(document.readyState!=='loading')init();else document.addEventListener('DOMContentLoaded',init);
})();

/* 手機/平板：章節目錄「三條線選單」試行版（先只開在 進銷存、應收應付帳款；確認後再開全站） */
(function(){
  if(window.__chapfix)return;window.__chapfix=1;
  var p=location.pathname;
  var FONT='"Microsoft JhengHei UI","Microsoft JhengHei",system-ui,sans-serif';
  var st=document.createElement('style');
  st.textContent='@media(max-width:900px){html{scroll-padding-top:136px}'+
  '.chap_fix{position:fixed;left:0;right:0;top:0;z-index:18;height:36px;background:rgba(255,255,255,.97);border-bottom:1px solid #e3e7ee;box-shadow:0 1px 6px rgba(20,30,50,.08);display:none;font:13px/36px '+FONT+'}'+
  '.chap_fix.show{display:block}'+
  '.chap_fix .cf_btn{display:flex;align-items:center;gap:8px;width:100%;height:36px;padding:0 12px;border:0;background:transparent;text-align:left;cursor:pointer;color:#6b7686;font:inherit}'+
  '.chap_fix .cf_ico{flex:0 0 auto;width:20px;height:20px}'+
  '.chap_fix .cf_num{display:none}.chap_fix .cf_ico path{stroke:#9aa3b0!important;stroke-width:2.2!important}'+
  '.chap_fix .cf_ttl{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:400}'+
  '.chap_fix .cf_ico{transition:transform .15s}.chap_fix.open .cf_ico{transform:rotate(180deg)}'+
  '.chap_fix .cf_bar{position:absolute;left:12px;right:12px;bottom:0;height:3px;display:flex;gap:3px}.chap_fix .cf_bar i{flex:1;background:#e6e9ee;border-radius:2px}.chap_fix .cf_bar i.on{background:#e0825f}'+
  '.chap_panel{position:fixed;left:8px;right:8px;top:0;z-index:17;max-height:60vh;overflow-y:auto;-webkit-overflow-scrolling:touch;background:#fff;border:1px solid #e3e7ee;border-radius:10px;box-shadow:0 8px 24px rgba(20,30,50,.16);padding:6px;display:none;font:14px/1.4 '+FONT+'}'+
  '.chap_panel.show{display:block}'+
  '.chap_panel a{display:flex;gap:10px;align-items:baseline;padding:11px 10px;border-radius:8px;color:#2E343B;text-decoration:none}'+
  '.chap_panel a b{flex:0 0 auto;color:#8a93a0;font-weight:700}'+
  '.chap_panel a.on{background:#fde9e1;color:#c4532f;font-weight:700}.chap_panel a.on b{color:#c4532f}}';
  document.head.appendChild(st);
  function init(){
    var nav=document.querySelector('nav.fw_chap');if(!nav)return;
    var links=[].slice.call(nav.querySelectorAll('a[href^="#"]'));if(links.length<2)return;
    var chrome=document.querySelector('.site_chrome')||document.querySelector('header.site_header');
    var data=links.map(function(a,i){var b=a.querySelector('b'),num=b?b.textContent.trim():String(i+1);
      return{a:a,num:num,ttl:a.textContent.replace(num,'').replace(/…$/,'').trim(),href:a.getAttribute('href')};});
    var tg=data.map(function(d){try{return document.querySelector(d.href);}catch(x){return null;}});
    var bar=document.createElement('div');bar.className='chap_fix';
    bar.innerHTML='<button type="button" class="cf_btn" aria-label="章節目錄" aria-expanded="false"><svg class="cf_ico" viewBox="0 0 24 24" fill="none" stroke="#c4532f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9l7 7 7-7"/></svg><span class="cf_num"></span><span class="cf_ttl"></span></button><div class="cf_bar"></div>';
    var panel=document.createElement('div');panel.className='chap_panel';panel.setAttribute('role','navigation');panel.setAttribute('aria-label','章節目錄');
    var items=data.map(function(d,i){var c=document.createElement('a');c.href=d.href;
      var b=document.createElement('b');b.textContent=d.num;c.appendChild(b);c.appendChild(document.createTextNode(d.ttl));
      c.addEventListener('click',function(e){e.preventDefault();close();jump(i);});panel.appendChild(c);return c;});
    document.body.appendChild(bar);document.body.appendChild(panel);
    var btn=bar.querySelector('.cf_btn'),numEl=bar.querySelector('.cf_num'),ttlEl=bar.querySelector('.cf_ttl'),prog=bar.querySelector('.cf_bar');prog.innerHTML=data.map(function(){return '<i></i>'}).join('');var segs=prog.children;
    function hb(){return chrome?Math.max(0,Math.round(chrome.getBoundingClientRect().bottom)):0;}
    function offs(){var cb=document.querySelector('.crumb_fix');return(cb&&cb.classList.contains('show'))?32:0;}
    function open(){panel.style.top=(hb()+offs()+36+4)+'px';panel.classList.add('show');bar.classList.add('open');btn.setAttribute('aria-expanded','true');
      var cu=items[cur];if(cu)panel.scrollTop=Math.max(0,cu.offsetTop-60);}
    function close(){panel.classList.remove('show');bar.classList.remove('open');btn.setAttribute('aria-expanded','false');}
    btn.addEventListener('click',function(){panel.classList.contains('show')?close():open();});
    document.addEventListener('click',function(e){if(panel.classList.contains('show')&&!panel.contains(e.target)&&!bar.contains(e.target))close();});
    function jump(i){var t=tg[i];
      if(t&&t.getClientRects().length){var h=chrome?chrome.getBoundingClientRect().height:64,n=0;
        (function go(){var y=t.getBoundingClientRect().top+window.pageYOffset-(h+32+36+10);
          if(Math.abs(y-window.pageYOffset)>3)window.scrollTo({top:Math.max(0,y),behavior:'auto'});
          if(++n<25)setTimeout(function(){var y2=t.getBoundingClientRect().top+window.pageYOffset-(h+32+36+10);if(Math.abs(y2-window.pageYOffset)>3)go();},120);})();
      }else{data[i].a.click();}}
    var cur=-2,ticking=0;
    function sync(){
      var line=(chrome?chrome.getBoundingClientRect().height:64)+32+36+24,idx=-1,any=false;
      for(var i=0;i<tg.length;i++){var t=tg[i];if(!t)continue;var r=t.getBoundingClientRect();if(!t.getClientRects().length)continue;any=true;if(r.top<=line)idx=i;}
      if(!any)idx=data.findIndex(function(d){return d.a.classList.contains('is-current')||d.a.getAttribute('aria-current')==='location';});
      if(idx<0&&any)idx=0;
      if(idx!==cur){cur=idx;items.forEach(function(c,i){c.classList.toggle('on',i===idx);});
        if(idx>=0){numEl.textContent=String(idx+1).replace(/^(\d)$/,'0$1')+' / '+String(data.length).replace(/^(\d)$/,'0$1');ttlEl.textContent=data[idx].ttl;}}
      for(var s_=0;s_<segs.length;s_++)segs[s_].classList.toggle('on',s_===idx);}
    function f(){ticking=0;
      if(window.innerWidth>900){bar.classList.remove('show');close();return;}
      bar.style.top=(hb()+offs())+'px';
      var ft=document.querySelector('footer.site_footer'),inFt=ft&&ft.getBoundingClientRect().top<hb()+offs()+36;
      var shown=nav.getBoundingClientRect().bottom<hb()+offs()&&!inFt;
      bar.classList.toggle('show',shown);if(!shown)close();
      sync();}
    window.addEventListener('scroll',function(){if(!ticking){ticking=1;requestAnimationFrame(f);}},{passive:true});
    window.addEventListener('resize',f);
    f();
  }
  if(document.readyState!=='loading')init();else document.addEventListener('DOMContentLoaded',init);
})();

/* 手機：比較表格改成卡片（試行版，先只開在 應收應付帳款；電腦版與原表格 HTML 不動，手機上只是隱藏表格、顯示卡片） */
(function(){
  if(window.__cmpcards)return;window.__cmpcards=1;
  var p=location.pathname;
  var F='"Microsoft JhengHei UI","Microsoft JhengHei",system-ui,sans-serif';
  var st=document.createElement('style');
  st.textContent='.cmp_cards{display:none}'+
  '@media(max-width:640px){.fw_ba_wrap.cmp_src,.hs_wrap:has(>.fw_ba_wrap.cmp_src){display:none!important}'+
  '.cmp_cards{display:block;font-family:'+F+'}'+
  '.cmp_card{background:#fff;border:1px solid #e3e7ee;border-radius:12px;padding:12px 14px;margin:0 0 10px}'+
  '.cmp_t{margin:0 0 6px;font-size:17px;line-height:1.45;font-weight:700;color:#243B5E}'+
  '.cmp_r{display:flex;gap:8px;align-items:flex-start;margin:6px 0 0;font-size:16px;line-height:1.6;color:#3b4350}'+
  '.cmp_tag{flex:0 1 auto;max-width:42%;margin-top:2px;font-size:13px;line-height:1.5;padding:1px 9px;border-radius:10px;white-space:normal;overflow-wrap:anywhere;font-weight:700}'+'.cmp_r>span:last-child{min-width:0;flex:1 1 0;overflow-wrap:anywhere}.cmp_card{min-width:0;box-sizing:border-box}'+
  '.cmp_c1{background:#e3f3f2;color:#0f7f7a}.cmp_c2{background:#fdf1d8;color:#7a4f00}.cmp_c3{background:#e4effc;color:#1d4f98}}';
  st.textContent+='@media(max-width:640px){.fw_cards .fw_card:has(>img){display:grid!important;grid-template-columns:44px minmax(0,1fr);column-gap:12px;row-gap:0;align-items:start;min-height:0!important;padding:12px 14px!important}'+
  '.fw_cards .fw_card:has(>img)>img{grid-column:1;grid-row:1/span 3;align-self:center!important;width:44px!important;height:44px!important;margin:0!important}'+
  '.fw_cards .fw_card:has(>img)>h3{grid-column:2;margin:0 0 4px!important}'+
  '.fw_cards .fw_card:has(>img)>p{grid-column:2;margin:0 0 6px!important}'+
  '.fw_cards .fw_card:has(>img)>em{grid-column:2;margin:0!important}}';
  document.head.appendChild(st);
  var NAME={'模組內建':'內建','需選購模組':'需選購','需串接／依方案確認':'需串接','需串接/依方案確認':'需串接'};
  function init(){
    var ba=document.querySelector('.fw_ba_wrap');if(!ba)return;
    var table=ba.querySelector('table');if(!table||ba.classList.contains('cmp_src'))return;
    var rows=[].slice.call(table.querySelectorAll('tr'));if(rows.length<2)return;
    var head=[].slice.call(rows[0].children).map(function(c){return c.textContent.replace(/\s+/g,' ').trim();});
    var box=document.createElement('div');box.className='cmp_cards';
    rows.slice(1).forEach(function(r){
      var cells=[].slice.call(r.children).map(function(c){return c.textContent.replace(/\s+/g,' ').trim();});
      if(!cells.length)return;
      var card=document.createElement('div');card.className='cmp_card';
      var t=document.createElement('p');t.className='cmp_t';t.textContent=cells[0];card.appendChild(t);
      for(var i=1;i<cells.length;i++){
        if(/^[—–\-\s]*$/.test(cells[i]))continue;
        var row=document.createElement('div');row.className='cmp_r';
        var tag=document.createElement('span');tag.className='cmp_tag cmp_c'+Math.min(i,3);tag.textContent=NAME[head[i]]||head[i]||'';
        var tx=document.createElement('span');tx.textContent=cells[i];
        row.appendChild(tag);row.appendChild(tx);card.appendChild(row);}
      box.appendChild(card);});
    ba.classList.add('cmp_src');
    var anchor=ba.closest('.hs_wrap')||ba;anchor.parentNode.insertBefore(box,anchor.nextSibling);
  }
  if(document.readyState!=='loading')init();else document.addEventListener('DOMContentLoaded',init);
})();

/* 手機：區塊最後一個元素若自己帶底線，會和區塊之間的分隔線疊成兩條，這裡把那條多的底線拿掉 */
(function(){
  if(window.__dbl)return;window.__dbl=1;
  function fix(){
    if(window.innerWidth>640)return;
    var secs=document.querySelectorAll('.fw_content>section.fw_frame');
    for(var i=0;i<secs.length-1;i++){
      var s=secs[i],sb=s.getBoundingClientRect().bottom;if(s.getBoundingClientRect().height<=0)continue;
      var all=s.querySelectorAll('*');
      for(var j=0;j<all.length;j++){var e=all[j];
        if(e.__dbl)continue;
        var cs=getComputedStyle(e);
        if(parseFloat(cs.borderBottomWidth)>0&&cs.display!=='none'){
          var r=e.getBoundingClientRect();
          if(r.height>0&&sb-r.bottom<=2){e.style.borderBottomWidth='0';e.__dbl=1;}}}}}
  function go(){fix();setTimeout(fix,700);setTimeout(fix,2000);}
  window.addEventListener('load',go);window.addEventListener('resize',fix);
  if(document.readyState==='complete')go();
})();

/* 客戶引言（F15）：並排樣式 D。左側「重點標題」＋右側評論；沒有重點標題時只顯示評論卡。
   重點標題／評論連結之後由欄位提供：figure.fw_quote 的 data-headline、data-url（目前尚無欄位，先留好） */
(function(){
  if(window.__qcompact)return;window.__qcompact=1;
  var st=document.createElement('style');
  st.textContent='figure.fw_quote.qd{display:flex;gap:16px;align-items:stretch;padding:16px 18px!important;margin-top:0!important;margin-bottom:0!important;border:1px solid #e3e7ee;border-radius:12px;background:#fff}'+
  'figure.fw_quote.qd .qd_hd{flex:0 0 132px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;background:#fdf3ee;border-radius:10px;padding:12px 8px;color:#243B5E;font-weight:700;font-size:17px;line-height:1.4}'+
  'figure.fw_quote.qd .qd_hd small{display:block;margin-top:6px;font-size:11px;font-weight:400;color:#6b7686}'+
  'figure.fw_quote.qd .qd_bd{flex:1 1 0;min-width:0}'+
  'figure.fw_quote.qd blockquote{margin:0!important;padding:0!important;border:0!important}'+
  'figure.fw_quote.qd blockquote p{font-size:15px!important;line-height:1.8!important;margin:0!important}'+
  'figure.fw_quote.qd figcaption{display:flex!important;flex-wrap:wrap;align-items:center;gap:4px 10px;margin:10px 0 0!important;padding:0!important;font-size:13px}'+
  'figure.fw_quote.qd figcaption b{font-size:14px!important;color:#243B5E}'+
  'figure.fw_quote.qd figcaption span,figure.fw_quote.qd figcaption a{font-size:12px!important;color:#5f6b7a;text-decoration:none}'+
  'figure.fw_quote.qd figcaption a{color:#1d4f98}'+
  '@media(max-width:640px){figure.fw_quote.qd.has_hd{flex-direction:column;gap:12px}figure.fw_quote.qd .qd_hd{flex:0 0 auto;flex-direction:row;justify-content:flex-start;text-align:left;gap:10px;padding:10px 12px;font-size:16px}figure.fw_quote.qd .qd_hd small{margin:0}}'+
  'figure.fw_quote.qd blockquote::before,figure.fw_quote.qd blockquote::after,figure.fw_quote.qd::before,figure.fw_quote.qd::after,figure.fw_quote.qd blockquote p::before{content:none!important;display:none!important}'+
  '@media(min-width:901px){figure.fw_quote.qd blockquote p{font-size:16px!important}}';
  document.head.appendChild(st);
  var QM=null;
  function renderQuotes(){
    [].forEach.call(document.querySelectorAll('figure.fw_quote'),function(f){
      var wb=f.querySelector('figcaption b'),ent=wb&&QM&&QM[wb.textContent.trim()];
      if(ent){if(ent.headline&&!f.getAttribute('data-headline'))f.setAttribute('data-headline',ent.headline);if(ent.url&&!f.getAttribute('data-url'))f.setAttribute('data-url',ent.url);}
      if(f.classList.contains('qd'))return;
      var bq=f.querySelector('blockquote'),cap=f.querySelector('figcaption');if(!bq)return;
      var hd=(f.getAttribute('data-headline')||'').trim(),url=(f.getAttribute('data-url')||'').trim();
      var body=document.createElement('div');body.className='qd_bd';
      body.appendChild(bq);if(cap)body.appendChild(cap);
      var tag=f.querySelector('.fw_tag');
      f.textContent='';if(tag)f.appendChild(tag);
      if(hd){var h=document.createElement('div');h.className='qd_hd';h.textContent=hd;
        var sm=document.createElement('small');sm.textContent='客戶回饋';h.appendChild(sm);f.appendChild(h);f.classList.add('has_hd');}
      f.appendChild(body);f.classList.add('qd');
      if(url&&cap){var sp=cap.querySelector('span');if(sp){var a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer nofollow';a.textContent=sp.textContent+' ↗';sp.replaceWith(a);}}
    });
  }
  function init(){
    if(!document.querySelector('figure.fw_quote'))return;
    if(QM!==null){renderQuotes();return;}
    fetch('/assets/quotes.json').then(function(r){return r.ok?r.json():{};}).then(function(d){QM=d||{};renderQuotes();}).catch(function(){QM={};renderQuotes();});
  }
  if(document.readyState!=='loading')init();else document.addEventListener('DOMContentLoaded',init);
})();

/* 手機：區塊之間的空白太大（最後一個項目的 padding／margin、區塊 margin 疊在一起）→ 收緊；全站套用 */
(function(){
  if(window.__gapfix)return;window.__gapfix=1;
  var st=document.createElement('style');
  st.textContent='@media(max-width:640px){html body .fw_content>section.fw_frame.fw_frame,html body .fw_content>figure.fw_frame.fw_frame{margin-bottom:24px!important}'+
  '.fw_points li{padding-top:0!important;padding-bottom:16px!important;margin-bottom:14px!important}'+
  '.fw_points_text li{padding-bottom:16px!important;margin-bottom:14px!important}}';
  document.head.appendChild(st);
  function trim(){
    if(window.innerWidth>640)return;
    [].forEach.call(document.querySelectorAll('.fw_content>section.fw_frame'),function(s){
      var e=s;
      for(var i=0;i<6;i++){var k=e.lastElementChild;if(!k)break;
        var tg=k.tagName;if(tg==='SCRIPT'||tg==='STYLE'||tg==='SPAN'||tg==='SMALL'){k=k.previousElementSibling;if(!k)break;}
        var cs=getComputedStyle(k);
        if(parseFloat(cs.borderBottomWidth)>0||(cs.backgroundColor&&cs.backgroundColor!=='rgba(0, 0, 0, 0)'&&cs.backgroundColor!=='transparent')||cs.backgroundImage!=='none'||/^(IMG|SVG|TABLE|IFRAME|BUTTON|A)$/i.test(k.tagName))break;
        k.style.setProperty('margin-bottom','0','important');k.style.setProperty('padding-bottom','0','important');e=k;}
    });
  }
  function run(){trim();setTimeout(trim,700);setTimeout(trim,2000);}
  if(document.readyState!=='loading')run();else document.addEventListener('DOMContentLoaded',run);
  window.addEventListener('resize',trim);
})();

/* 行動呼籲（CTA）：頁尾滿版橘色＋中段細條。先只在 AI 數據分析這一頁試做（/admin/preview/128 或網址加 ?cta=A） */
(function(){
  if(window.__ctaA)return;window.__ctaA=1;
  var on=/\/admin\/preview\/128\/?$/.test(location.pathname)||/[?&]cta=A/.test(location.search);
  if(!on)return;
  var st=document.createElement('style');
  st.textContent='aside.fw_cta_line.cta_A{display:block!important;background:#f37021;border:0;border-radius:14px;padding:30px 24px!important;color:#fff;max-width:760px;margin-left:auto;margin-right:auto}'+
  'aside.fw_cta_line.cta_A .cta_k{margin:0 0 6px;font-size:13px;font-weight:700;color:#ffe3d3;letter-spacing:.5px}'+
  'aside.fw_cta_line.cta_A .cta_t{margin:0 0 10px;font-size:24px;line-height:1.4;font-weight:700;color:#fff}'+
  'aside.fw_cta_line.cta_A .cta_b{margin:0 0 20px;font-size:16px;line-height:1.7;color:#fff2ea}'+
  'aside.fw_cta_line.cta_A .cta_btn{display:block;text-align:center;background:#fff;color:#c2410c!important;border-radius:12px;padding:16px 18px;font-size:20px;line-height:1.3;font-weight:700;text-decoration:none}'+
  'aside.fw_cta_line.cta_A .cta_n{margin:12px 0 0;font-size:13px;color:#ffe3d3;text-align:center}'+
  '@media(min-width:641px){aside.fw_cta_line.cta_A .cta_btn{display:inline-block;padding:16px 36px}aside.fw_cta_line.cta_A .cta_n{text-align:left}}'+
  '@media(max-width:640px){aside.fw_cta_line.cta_A{border-radius:0;box-sizing:border-box;padding:30px 20px!important}}'+
  '@media(max-width:640px){aside.fw_cta_line.cta_A{margin-bottom:0!important}main:has(aside.cta_A)~footer{margin-top:0!important}aside.cta_mid{flex-wrap:nowrap!important;padding:12px 14px!important}aside.cta_mid .cm_t{flex:1 1 0;min-width:0;font-size:15px!important}aside.cta_mid .cm_b{font-size:15px!important;padding:9px 14px!important}}'+
  'aside.cta_mid{display:flex;align-items:center;gap:12px;flex-wrap:wrap;background:#fdf3ee;border-left:4px solid #f37021;padding:14px 16px;margin:0 0 24px!important}'+
  'aside.cta_mid .cm_t{flex:1 1 160px;font-size:16px;line-height:1.6;font-weight:700;color:#243B5E}'+
  'aside.cta_mid .cm_b{display:inline-block;background:#f37021;color:#fff!important;border-radius:8px;padding:10px 18px;font-size:16px;font-weight:700;text-decoration:none;white-space:nowrap}';
  document.head.appendChild(st);
  function el(t,c,x){var e=document.createElement(t);e.className=c;e.textContent=x;return e;}
  function init(){
    var a=document.querySelector('aside.fw_cta_line');if(!a||a.classList.contains('cta_A'))return;
    var lk=a.querySelector('a');var href=lk?lk.getAttribute('href'):'/res/tools/assess';
    a.className+=' cta_A';a.textContent='';
    a.appendChild(el('p','cta_k','下一步'));
    a.appendChild(el('p','cta_t','想知道你的 ERP 資料能不能做 AI 分析？'));
    a.appendChild(el('p','cta_b','3 分鐘回答幾個問題，馬上知道資料夠不夠、該從哪份報表開始。'));
    var b=el('a','cta_btn','開始 3 分鐘評估 →');b.href=href;a.appendChild(b);
    var after=document.getElementById('s7');
    if(after&&after.parentNode&&!document.querySelector('aside.cta_mid')){
      var m=document.createElement('aside');m.className='cta_mid';m.setAttribute('aria-label','行動呼籲');
      m.appendChild(el('span','cm_t','資料夠做 AI 分析嗎？'));
      var mb=el('a','cm_b','開始評估 →');mb.href=href;m.appendChild(mb);
      after.parentNode.insertBefore(m,after.nextSibling);
    }
  }
  function bleed(){var a=document.querySelector('aside.cta_A');if(!a)return;
    a.style.marginLeft='';a.style.width='';a.style.maxWidth='';
    if(window.innerWidth>640)return;
    var l=a.getBoundingClientRect().left;a.style.maxWidth='none';a.style.width=document.documentElement.clientWidth+'px';a.style.marginLeft=(-l)+'px';a.style.marginRight='0';}
  window.addEventListener('resize',bleed);
  function run(){init();bleed();setTimeout(bleed,800);}
  if(document.readyState!=='loading')run();else document.addEventListener('DOMContentLoaded',run);
})();


/* 頁尾整理：沒填的「請填入」不要顯示給訪客、連結好點、文字對比夠 */
(function(){
  if(window.__ftfix)return;window.__ftfix=1;
  var st=document.createElement('style');
  st.textContent='@media(max-width:640px){footer.site_footer a{display:inline-block;padding:9px 0!important;line-height:1.5!important;font-size:14px!important;color:#e6ebf3!important}footer.site_footer li{margin:0!important}}';
  document.head.appendChild(st);
  function run(){
    [].forEach.call(document.querySelectorAll('footer.site_footer .fw_ft_legal, footer.site_footer p, .fw_contact_info>div'),function(e){
      if(/請填入/.test(e.textContent))e.style.display='none';});
  }
  if(document.readyState!=='loading')run();else document.addEventListener('DOMContentLoaded',run);
})();


/* 版權年份：顯示 2027 */
(function(){
  if(window.__yr)return;window.__yr=1;
  function run(){[].forEach.call(document.querySelectorAll('footer.site_footer p'),function(p){
    if(p.children.length===0&&/©\s*\d{4}/.test(p.textContent))if(!p.querySelector('a'))p.textContent=p.textContent.replace(/©\s*\d{4}/,'© 2027');});}
  if(document.readyState!=='loading')run();else document.addEventListener('DOMContentLoaded',run);
})();


/* 電腦版頁尾 B：白色 logo 按鈕＋8 欄等高（含各據點電話） */
(function(){
  if(window.__ftB)return;window.__ftB=1;
  var CT=[['台中','+886-4-2312-5656','+886423125656'],['新北','+886-2-2999-6650','+886229996650'],['高雄','+886-7-222-0221','+88672220221'],['胡志明市','+84-28-3962-6868','+842839626868'],['河內','+84-24-3678-1166','+842436781166']];
  var st=document.createElement('style');
  st.textContent='.ftB{display:none}'
  +'@media(min-width:901px){footer.site_footer .site_footer_grid{display:none!important}footer.site_footer{padding-left:0!important;padding-right:0!important;padding-bottom:0!important}'
  +'.ftB{display:block;padding:0 3.5vw}'
  +'.ftB_top{display:flex;align-items:center;justify-content:space-between;gap:24px;padding:6px 0 24px;border-bottom:1px solid rgba(255,255,255,.14)}'
  +'.ftB_l{display:flex;align-items:center;gap:20px}.ftB_logo{background:#fff;border-radius:16px;padding:30px 56px;display:inline-flex;align-items:center;flex:none}.ftB_logo img{height:52px;width:auto;display:block}'
  +'.ftB_ph{display:grid;grid-template-columns:repeat(5,minmax(0,176px));gap:10px}.ftB_r{display:flex;align-items:stretch;gap:10px;flex:none}.ftB_l{flex:1;min-width:0;align-items:stretch!important;height:92px!important}.ftB_slg{height:92px!important;margin:0!important;padding:0!important;box-sizing:border-box;display:flex!important;flex-direction:column;justify-content:space-between;max-width:430px}.ftB_slg b{font-size:20px;font-weight:700;line-height:1;display:block}.ftB_slg span{font-size:14px;font-weight:400;line-height:1;color:#c9d3e3;display:block}.ftB_slg{color:#fff;font-size:20px;font-weight:700;line-height:1.35}.ftB_slg small{display:block;color:#c9d3e3;font-size:14px;font-weight:400;margin-top:4px}footer.site_footer .ftB .ftB_logo{display:inline-flex!important;padding:0 40px!important;height:92px!important;box-sizing:border-box;align-items:center;margin:0!important;align-self:flex-start!important;vertical-align:top}.ftB_ph a{display:block;text-align:center;background:rgba(255,255,255,.07);border-radius:10px;padding:10px 16px;color:#fff!important;text-decoration:none;font-size:16px;font-weight:500;white-space:nowrap}.ftB_ph a small{display:block;color:#dbe3f0;font-size:16px;font-weight:700;margin-bottom:2px}'
  +'.ftB_bot{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:14px 0;border-top:1px solid rgba(255,255,255,.14);color:#9fb0cb;font-size:13px}.ftB_bot nav{display:flex;gap:22px}.ftB_bot a{color:#dbe3f0!important;text-decoration:none;font-size:13px}.ftB_bot a:hover{text-decoration:underline}footer.site_footer .site_legal{display:none!important}'
  +'.ftB_tag{color:#c9d3e3;font-size:15px}.ftB_btn{background:#f37021;color:#fff!important;border-radius:10px;width:176px;text-decoration:none;white-space:nowrap}footer.site_footer .ftB .ftB_btn{display:flex!important;align-items:center!important;justify-content:center!important;padding:0!important;font-size:16px!important;font-weight:700!important;line-height:1!important}.ftB,.ftB *{font-family:"Microsoft JhengHei UI","Microsoft JhengHei","PingFang TC","Noto Sans TC",sans-serif!important}.mm_cta a{background:#f37021!important;border-radius:10px!important;font-weight:700!important;color:#fff!important}.mm_cta a:hover{background:#b9410f!important}'
  +'.ftB_grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));grid-auto-rows:1fr;gap:12px;padding:22px 0}'
  +'.ftB_c{background:rgba(255,255,255,.07);border-radius:10px;padding:16px 16px 14px;min-width:0}'
  +'.ftB_c h3{margin:0 -16px 12px;padding:0 16px 12px;font-size:18px;font-weight:700;letter-spacing:.5px;color:#fff;border-bottom:1.5px solid rgba(255,255,255,.75)}'
  +'.ftB_c ul{display:block!important;list-style:none;margin:0;padding:0}.ftB_c li{display:block}.ftB_c li{margin:0}'
  +'.ftB_c a{display:block;padding:3px 0;font-size:13.5px;line-height:1.45;color:#dbe3f0!important;text-decoration:none}.ftB_c a:hover{color:#fff!important;text-decoration:underline}'
  +'.ftB_c small{display:block;color:#9fb0cb;font-size:12px;margin-top:6px}.ftB_c .tel{padding:2px 0 6px;font-size:14px;font-weight:500}'
  +'}@media(min-width:901px) and (max-width:1250px){.ftB_grid{grid-template-columns:repeat(4,minmax(0,1fr))}.ftB_ph{grid-template-columns:repeat(5,minmax(0,1fr))}.ftB_top{flex-wrap:wrap}}';
  document.head.appendChild(st);
  var BR={'台中':{n:'台中據點',z:'40756',a:'台中市西屯區台灣大道三段96號9F-1（兆豐銀行北台中分行樓上）',t:'04-2312-5656',tt:'+886-4-2312-5656',w:'捷運綠線市政府站，出口1步行約3分鐘。',p:'/about/cont/taichung',loc:'台中市'},
    '新北':{n:'新北據點',z:'241',a:'新北市三重區重新路五段609巷12號6F-17（湯城園區）',t:'02-2999-6650',tt:'+886-2-2999-6650',w:'捷運中和新蘆線先嗇宮站，2號出口步行約400公尺。',p:'/about/cont/taipei',loc:'新北市'},
    '高雄':{n:'高雄據點',z:'802',a:'高雄市苓雅區光華一路206號16樓',t:'07-222-0221',tt:'+886-7-222-0221',w:'捷運橘線信義國小站，4號出口步行約400公尺。',p:'/about/cont/kaohsiung',loc:'高雄市'},
    '胡志明市':{n:'胡志明市據點',a:'',t:'+84-28-3962-6868',tt:'+84-28-3962-6868',w:'地址請來電洽詢，提供中越語服務。',p:'/about/cont/vietnam',loc:'胡志明市'},
    '河內':{n:'河內據點',a:'',t:'+84-24-3678-1166',tt:'+84-24-3678-1166',w:'地址請來電洽詢，提供中越語服務。',p:'/about/cont/vietnam',loc:'河內'}};
  var st2=document.createElement('style');
  st2.textContent='.ftB_dlg{border:0;border-radius:16px;padding:0;width:min(440px,92vw);background:#fff;color:#1f2d4a;font-family:"Microsoft JhengHei UI","Microsoft JhengHei","PingFang TC","Noto Sans TC",sans-serif}.ftB_dlg::backdrop{background:rgba(15,25,45,.55)}'
  +'.ftB_dlg .hd{display:flex;justify-content:space-between;align-items:center;padding:20px 24px 12px}.ftB_dlg h2{margin:0;font-size:22px;font-weight:700;color:#1f2d4a}.ftB_dlg .x{border:0;background:#eef1f6;border-radius:10px;width:36px;height:36px;font-size:20px;cursor:pointer;color:#1f2d4a}'
  +'.ftB_dlg dl{margin:0;padding:4px 24px 8px}.ftB_dlg dt{font-size:13px;color:#51607a;margin-top:12px}.ftB_dlg dd{margin:2px 0 0;font-size:16px;line-height:1.55}.ftB_dlg dd a{color:#f37021;font-weight:700;text-decoration:none}'
  +'.ftB_dlg .ft{display:flex;gap:10px;padding:16px 24px 22px;flex-wrap:wrap}.ftB_dlg .ft a{flex:1;min-width:140px;text-align:center;border-radius:10px;padding:12px 14px;font-size:15px;font-weight:700;text-decoration:none}.ftB_dlg .p{background:#f37021;color:#fff}.ftB_dlg .q{background:#eef1f6;color:#1f2d4a}';
  document.head.appendChild(st2);
  function ld(){
    if(document.getElementById('ftB_ld'))return;
    var o={'@context':'https://schema.org','@graph':Object.keys(BR).map(function(k){var d=BR[k];var ad={'@type':'PostalAddress',addressCountry:/胡志明|河內/.test(k)?'VN':'TW',addressLocality:d.loc};if(d.a)ad.streetAddress=d.a.replace(/（.*）/,'');if(d.z)ad.postalCode=d.z;return{'@type':'LocalBusiness',name:'鈞陽系統整合 '+d.n,telephone:d.tt,address:ad}})};
    var sc=document.createElement('script');sc.type='application/ld+json';sc.id='ftB_ld';sc.textContent=JSON.stringify(o);document.head.appendChild(sc);
  }
  function openCard(k,page){
    var d=BR[k];var dlg=document.querySelector('.ftB_dlg');if(dlg)dlg.remove();
    dlg=document.createElement('dialog');dlg.className='ftB_dlg';
    var map=d.a?'<a class="q" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(d.a.replace(/（.*）/,''))+'" target="_blank" rel="noopener">在 Google 地圖開啟</a>':'';
    dlg.innerHTML='<div class="hd"><h2>'+d.n+'</h2><button class="x" aria-label="關閉">×</button></div><dl>'
      +(d.a?'<dt>地址</dt><dd>'+(d.z?d.z+' ':'')+d.a+'</dd>':'')
      +'<dt>電話</dt><dd><a href="tel:'+(d.tt||d.t).replace(/[^\d+]/g,'')+'">'+d.t+'</a></dd><dt>'+(d.a?'如何到達':'說明')+'</dt><dd>'+d.w+'</dd></dl>'
      +'<div class="ft"><a class="p" href="tel:'+(d.tt||d.t).replace(/[^\d+]/g,'')+'">撥打電話</a>'+map+((d.p||page)?'<a class="q" href="'+(d.p||page)+'">'+(d.a?'據點詳細說明':'越南據點說明')+'</a>':'')+'</div>';
    document.body.appendChild(dlg);
    dlg.querySelector('.x').onclick=function(){dlg.close()};
    dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
    dlg.addEventListener('close',function(){dlg.remove()});
    dlg.showModal();
  }
  function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
  function run(){
    var f=document.querySelector('footer.site_footer');if(!f||f.querySelector('.ftB'))return;
    var navs=[].filter.call(f.querySelectorAll('.site_footer_grid nav'),function(n){return n.querySelectorAll('a').length});
    if(!navs.length)return;
    var logo=document.querySelector('.site_brand img');var src=logo?logo.getAttribute('src'):'/assets/img/company_logo.png';
    var b=el('div','ftB');
    var top=el('div','ftB_top','<div class="ftB_l"><a class="ftB_logo" href="/" aria-label="回首頁"><img src="'+src+'" alt="鈞陽系統整合" height="40"></a><div class="ftB_slg"><b>近三十年的企業資訊服務經驗</b><span>從批發、零售到製造業，ERP 與流程一次整合</span><span>電商訂單、倉儲出貨、AI 數據分析一條龍</span><span>台灣與越南據點，上線後有人接手維運</span></div></div><div class="ftB_r"><div class="ftB_ph" aria-label="各地據點電話">'+CT.map(function(r){return '<a href="tel:'+r[2]+'" data-b="'+r[0]+'"><small>'+r[0]+'</small>'+r[1]+'</a>'}).join('')+'</div><a class="ftB_btn" href="/consult">預約免費諮詢 →</a></div>');
    var g=el('div','ftB_grid');
    navs.forEach(function(n){var c=el('div','ftB_c');var h=el('h3',null,n.querySelector('h3').innerHTML);var ul=el('ul');
      [].forEach.call(n.querySelectorAll('a'),function(a){var li=el('li');var x=el('a',null,a.innerHTML);x.href=a.getAttribute('href');li.appendChild(x);ul.appendChild(li)});c.appendChild(h);c.appendChild(ul);g.appendChild(c)});
    b.appendChild(top);b.appendChild(g);
    var cl=[].filter.call(document.querySelectorAll('footer.site_footer a'),function(a){return a.textContent.trim()==='聯絡我們'})[0];var cp=cl?cl.getAttribute('href'):'';
    [].forEach.call(top.querySelectorAll('.ftB_ph a'),function(a){a.addEventListener('click',function(e){if(window.matchMedia('(hover:hover) and (pointer:fine)').matches){e.preventDefault();openCard(a.getAttribute('data-b'),cp)}})});
    /* 2026-12-18：據點結構化資料改由伺服器輸出（Organization.contactPoint），這裡不再用 JS 補 */
    [].forEach.call(f.querySelectorAll('.ft_locs,.ft_corp'),function(x){b.appendChild(x)});
    b.appendChild(el('div','ftB_bot','<span>© 2027 鈞陽系統整合有限公司 版權所有・統一編號 27600013・<a href="mailto:service@quickin.com.tw">service@quickin.com.tw</a></span><nav aria-label="網站政策"><a href="/privacy">隱私權政策</a><a href="/security-policy">資訊安全政策</a><a href="/terms">網站使用條款</a><a href="/sitemap">網站地圖</a></nav>'));
    var lg=f.querySelector('.site_legal');f.insertBefore(b,lg||null);
  }
  if(document.readyState!=='loading')run();else document.addEventListener('DOMContentLoaded',run);
})();
;(function(){
  if(window.__cols4)return;window.__cols4=1;
  var s=document.createElement('style');
  s.textContent='@media(min-width:1100px){.fw_cards.fw_cols4:has(>*:nth-child(4):last-child){grid-template-columns:repeat(4,minmax(0,1fr))!important}}'
   +'@media(min-width:641px) and (max-width:1099px){.fw_cards.fw_cols4:has(>*:nth-child(4):last-child){grid-template-columns:repeat(2,minmax(0,1fr))!important}}'
   +'@media(min-width:641px){.fw_cards:has(>*:nth-child(2):last-child){grid-template-columns:repeat(2,minmax(0,1fr))!important}}';
  document.head.appendChild(s);
})();
;(function(){
  if(window.__feat4)return;window.__feat4=1;
  var s=document.createElement('style');
  s.textContent='@media(min-width:641px){ul.fw_feats:has(>li:nth-child(4):last-child){grid-template-columns:repeat(2,minmax(0,1fr))!important}ul.fw_feats:has(>li:nth-child(2):last-child){grid-template-columns:repeat(2,minmax(0,1fr))!important}}';
  document.head.appendChild(s);
  function run(){
    if(location.pathname.indexOf('/smart')!==0)return;
    var as=document.querySelectorAll('a[href="/res/tools/assess"]');
    as.forEach(function(a){
      var box=a.closest('.fw_stack')||a.parentElement;if(!box||box.__sw)return;box.__sw=1;
      var tb=box.querySelector('b,strong'),pp=box.querySelector('p');if(pp&&tb&&pp.contains(tb)){[].slice.call(pp.childNodes).forEach(function(n){if(n.nodeType===3)n.textContent=''});tb.textContent='想知道貴公司現有的系統能不能整合？';pp.appendChild(document.createTextNode('先做個評估，知道該從哪裡開始。'))}else{if(tb)tb.textContent='想知道貴公司現有的系統能不能整合？';if(pp)pp.textContent='先做個評估，知道該從哪裡開始。'}
      a.textContent='預約評估 →';a.setAttribute('href','/consult');
    });
  }
  if(document.readyState!=='loading')run();else document.addEventListener('DOMContentLoaded',run);
})();
;(function(){
  if(window.__layers)return;window.__layers=1;
  var P=location.pathname.replace(/\/$/,'')||'/';
  var L1='/smart',L2=['/smart/integ','/smart/aiapp','/smart/cases','/indus/build','/indus/retail','/indus/mfg','/indus/care'];
  var NAME={'/smart/integ':'企業系統整合','/smart/aiapp':'AI 智慧應用','/smart/plat':'智慧營運平台','/smart/cases':'整合實績與服務','/indus/build':'工程營造與安裝','/indus/retail':'批發流通與電商','/indus/food':'食材流通','/indus/care':'服務與特色產業','/indus/mfg':'製造與加工產業','/indus/other':'其他產業'};
  var NUM={'/smart/integ':'01','/smart/aiapp':'02','/smart/cases':'03','/indus/build':'01','/indus/retail':'02','/indus/food':'03','/indus/care':'04','/indus/mfg':'03','/indus/other':'05'};
  var EXTRA={'/smart/integ':['/customize-system-development'],'/indus/build':['/construction-erp','/indus/other/water-dispenser'],'/indus/retail':['/indus/food/wholesale','/indus/food/produce','/indus/food/meat-cut','/indus/other/logistics','/indus/ec/live-shop','/indus/ec/multi'],'/indus/care':['/weighing-management-system','/02','/indus/other/container','/indus/other/temple','/indus/other/school-pa']};
  var HIDE='';
  var NOTE=/^\/(smart|customize-system-development|erp-software|quick-erp|prod\/tdh|cloudapp|about|story)/.test(location.pathname)?'':'<span class="hub_note">【草稿，待 JOE 審稿】</span>';
  var INTRO={
    '/indus':{h:'每個行業卡的地方不一樣，先找到最像你的那一個',p:['同樣是管庫存、管訂單，工地、門市、冷鏈倉庫和工廠要處理的事情差很多。這裡依行業整理了常見的管理問題，和我們能協助的整合方式。','不確定自己屬於哪一類，也可以直接預約評估，我們先聽你現在的作業流程，再一起判斷。','下面四個分類，挑最接近你的那一個進去看就好。']},
    '/smart':{h:'系統不是不夠多，是各管各的',p:['很多公司的訂單在電商平台、庫存在 ERP、出貨單靠人工轉檔，月底對帳還得加班。問題通常不是缺一套新系統，而是資料在中間斷掉了。','AI 與系統整合要做的事很單純：先找出最耗人力的那一個斷點，把它接起來；接得順了，再決定要不要加 AI 客服、單據辨識或報表分析。不必一次換掉所有系統，也不必每個功能都上 AI。','鈞陽做企業資訊服務近三十年，ERP、電商、倉儲到現場設備都做過。下面四個方向，挑你現在最卡的那一個進去看就好。']},
    '/smart/integ':{h:'新系統不一定要換，先看資料怎麼流',p:['ERP 用了十幾年，改起來怕出事；電商、POS、手持機又各自一套資料。要不要整套換掉，通常不是第一個問題。先看哪些資料靠人重複輸入，才知道舊系統哪裡可以留、哪裡只要串接。']},
    '/smart/aiapp':{h:'AI 不是取代人，是先接手最耗人力的那幾件事',p:['看單據、接語音下單、整理訂單、查資料、回客服，這些重複又費時的工作，最適合先交給 AI。重點不在模型多厲害，而在它接不接得上你現有的系統和資料。下面挑你最想先省掉的那一件看。']},
    '/smart/plat':{h:'資料散在各處，先收在一起再談分析',p:['系統一多，資料就散開，老闆要看一張報表得靠人湊。智慧營運平台做的是把資料收到同一處、整理乾淨，再讓報表和 AI 去用。先看你的資料在哪、乾不乾淨，再決定要不要建平台。']},
    '/indus/build':{h:'工程的成本，常常是結案才看清楚',p:['工程專案的預算在表格裡、請款在會計手上、材料在工地倉庫。等到結案才發現某個工項超支，通常已經來不及調整。一案一案做的土木與裝修、做完還要保養的水電空調，還有能源工程，卡的地方不一樣，但做法相同：材料、出工與發票都掛到工程案底下，賺不賺一路看得到。先找最接近你的那一種。']},
    '/indus/retail':{h:'同一件商品，門市、官網和平台各算各的庫存',p:['批發流通與電商常見的麻煩，是庫存不同步、訂單要人工轉進 ERP、月底對帳又對不上。連鎖門市、鞋服帽、觀光工廠、南北貨與食材批發、冷鏈、生鮮蔬果、肉品分切，還有直播、團購和多平台電商，卡的地方各不相同。先找出你最接近哪一種，再往下看。']},
    '/indus/food':{h:'食材最怕過期和算錯，不是不會賣',p:['食材流通的進貨效期、批號追溯、冷鏈溫度和出貨配送，每一環出錯都是損失。南北貨、冷凍食品、生鮮蔬果和肉品分切，管理的重點各不相同。挑你的行業進去看。']},
    '/indus/care':{h:'服務業的系統，要接得住預約、人員與客人的長期關係',p:['月子中心、長照、醫美和美容美髮，賣的都是服務：預約、排班、療程或房況，加上客人的長期資料。要管的不只是帳，還有人和時間。另外像稻穀過磅、資源回收、循環容器、公廟借還金和學校廣播，流程各有特色，我們也做過。下面依行業分開說明。']},
    '/indus/mfg':{h:'製造業要的不是更多報表，是現場資料接得上',p:['不同製造業的難處差很多：金屬加工看製程與模具，食品看批號與效期，電子看料號與替代料，化工看配方與安規。共同點是現場資料常常沒有即時進系統。依你的行業進去看。']},
    '/indus/other':{h:'比較特別的行業，我們也做過',p:['有些行業不屬於上面的分類，例如學校廣播、公廟借還金、循環容器、稻穀過磅、資源回收和倉儲運輸。流程各有特色，下面列出我們整理過的幾種。']},
    '/smart/cases':{h:'整合專案的風險，多半不在技術',p:['常見的問題是範圍不清、責任不明，做到一半才發現要的不一樣。這裡說明我們怎麼進行專案、怎麼先評估再報價。不確定從哪開始，可以先預約評估，我們先聽你的狀況。']}
  };
  var HD1={'/indus/build':'工程成本、發包與工地材料，預算和實際支出怎麼對得上。','/indus/retail':'連鎖門市、鞋服帽、觀光工廠、食材批發與冷鏈，加上直播、團購與多平台電商的訂單與庫存。','/indus/food':'南北貨、冷凍食品、生鮮蔬果與肉品分切，進貨效期、批號與配送怎麼管。','/indus/care':'月子中心、長照、醫美與美容美髮，加上稻穀過磅、資源回收、循環容器、公廟借還金等特色產業。','/indus/mfg':'金屬、塑膠、電子、化工、食品、紡織等製造業，現場資料怎麼即時進系統。','/indus/other':'學校廣播、公廟借還金、循環容器、稻穀過磅、資源回收與倉儲運輸。','/smart/integ':'把 ERP、CRM、供應鏈與既有系統接起來，讓訂單、庫存與單據不必重複輸入。舊系統要保留、要換、還是用串接處理，先評估再決定，不一次推倒重來。','/smart/aiapp':'把 AI 用在單據辨識、語音與文字下單、快速輸入與資料查詢這些最耗人力的環節，客服工具也在發展中。先挑一件做出效果，再往下擴，不為了用 AI 而用 AI。','/smart/plat':'把多通路訂單、商品主檔、過磅、條碼與設備資料集中到同一個平台。資料只輸入一次，管理者隨時看得到最新狀況。','/smart/cases':'看看鈞陽做過哪些整合案例，了解專案從評估、導入、上線到後續維運怎麼進行，再決定要不要談。'};

  var L2NEW;
  var CH1={"/smart": ["/smart/integ", "/smart/aiapp", "/smart/cases"], "/indus": ["/indus/build", "/indus/retail", "/indus/mfg", "/indus/care"], "/erp-software": ["/quick-erp", "/prod/tdh", "/cloudapp", "/eip-system", "/prod/impl"], "/story": ["/story/impl", "/story/voice", "/story/media"], "/infra": ["/infra/csec", "/infra/itnet", "/infra/ops", "/infra/plant", "/infra/maint"], "/about": ["/story/impl", "/story/media", "/about/corp"]};Object.assign(NAME,{"/quick-erp": "ERP 系統", "/prod/tdh": "天地匯系統", "/cloudapp": "雲特助平台", "/eip-system": "EIP 與 BPM", "/prod/addon": "選購模組", "/prod/impl": "導入與整合服務", "/story/impl": "導入案例", "/story/voice": "客戶見證", "/story/media": "媒體報導", "/infra/csec": "雲端與資訊安全", "/infra/itnet": "資訊設備與網路", "/infra/ops": "智慧營運設備", "/infra/plant": "工廠與倉儲設備", "/infra/maint": "維護與技術服務", "/about/corp": "認識鈞陽", "/about/brand": "品牌理念", "/about/cont": "聯絡我們"});Object.assign(NUM,{"/quick-erp": "01", "/prod/tdh": "02", "/cloudapp": "03", "/eip-system": "04", "/prod/addon": "05", "/prod/impl": "06", "/story/impl": "01", "/story/voice": "02", "/story/media": "03", "/infra/csec": "01", "/infra/itnet": "02", "/infra/ops": "03", "/infra/plant": "04", "/infra/maint": "05", "/about/corp": "01", "/about/brand": "02", "/about/cont": "03"});Object.assign(EXTRA,{"/quick-erp": ["/dataking-purchase-sales-stock", "/dataking-account", "/dataking-general-ledger", "/dataking-production", "/dataking-human-resource"], "/prod/tdh": ["/wms-and-tms-system", "/lately-news_001"], "/cloudapp": ["/b2b-trading-platform", "/Inquiry-system", "/scm-ai"], "/prod/impl": ["/erp-painless-upgrade", "/advisor-offline"], "/story/impl": ["/customer-case"], "/infra/csec": ["/offsite-backup", "/firewall-vpn", "/IP-GUARD"], "/infra/itnet": ["/VOIP-IP-PBX"]});Object.assign(INTRO,{"/erp-software": {"h": "先弄清楚你要管的是哪一段，再選產品", "p": ["鈞陽的產品以三大主軸為核心：ERP 管內部的進銷存、帳務與生產；天地匯處理訂單、倉儲與物流；雲特助接前端的電商、門市與 LINE。另外有 EIP 與 BPM 處理公司內部的簽核、公告與行政流程，以及導入上線的服務；批次調價等選購模組放在 ERP 底下。", "不用一次全部買。多數客戶是從最痛的那一段開始，再往旁邊接。", "下面五個方向，挑你現在最想解決的那一個進去看就好。"]}, "/quick-erp": {"h": "ERP 的重點，是各部門看同一份資料", "p": ["進銷存、應收應付、會計、生產與人資，如果各用各的軟體，對帳就會變成每個月的苦差事。DATAKING ERP 把這些放在同一套資料裡。先看最接近你現在問題的那個模組就好，不需要一次全上。"]}, "/prod/tdh": {"h": "訂單從進來到出貨，中間不要靠人轉檔", "p": ["天地匯處理的是 ERP 之外的流程：訂單整合、倉儲、物流配送和製造現場，再加上 AI 功能與報表。適合訂單量大、通路很多，或是有倉庫與產線的公司。"]}, "/cloudapp": {"h": "前端賣得熱鬧，後端不要忙到爆", "p": ["電商、B2B 訂貨、門市 POS、LINE 商務與電子發票，這些接客的系統，訂單最好直接進 ERP。雲特助做的就是這一段的接合。"]}, "/prod/addon": {"h": "有些需求，不需要換整套系統", "p": ["客戶特惠價要整批調整、品號要批次變更、採購想要更聰明一點，這些常見的痛點，可以用選購模組補上，直接加在現有的系統上。"]}, "/prod/impl": {"h": "系統買了，不等於用起來", "p": ["導入最容易卡在舊資料怎麼搬、人員怎麼教、上線那幾週誰在旁邊。這裡說明我們怎麼處理資料轉換、教育訓練、上線輔導，以及到場顧問。"]}, "/story": {"h": "案例、客戶回饋、媒體報導，分開看比較清楚", "p": ["選系統是件大事，很多人會想先看看別人怎麼做。這裡把導入案例、客戶回饋，以及媒體報導分開整理。", "案例與回饋以客戶同意公開的內容為主，還沒整理好的部分，先空著，不亂寫。", "下面三個方向，挑你想先了解的進去看。"]}, "/story/impl": {"h": "做過什麼，比說會什麼更有說服力", "p": ["這裡依專案類型整理導入案例：ERP 導入、AI 與系統整合、跨系統整合，和產業流程整合。每個案例先寫清楚當時的問題，再說做了什麼。"]}, "/story/voice": {"h": "客戶用過之後怎麼說", "p": ["客戶的回饋，我們只放有同意公開的內容，不代寫、不修飾。還沒收齊的部分，目前先留空。"]}, "/story/media": {"h": "媒體怎麼看鈞陽", "p": ["電視專訪與新聞報導的整理，可以看到我們在不同產業、不同時間點做過的事。"]}, "/infra": {"h": "系統再好，設備與網路不穩也會出問題", "p": ["ERP 順不順，常常取決於伺服器、網路、備份，還有現場的掃描槍、磅秤、PDA。這些設備出問題，使用者只會覺得「系統壞了」。", "軟體和設備交給同一家處理，出問題時就不用在不同廠商之間來回找人。", "下面五個方向，挑你現在最需要的進去看。"]}, "/infra/csec": {"h": "資料放哪裡、怎麼備份、誰能進來", "p": ["雲端主機、異地備份、防火牆與 VPN，是資料安全最基本的幾件事。這裡說明各自適合什麼情況，以及怎麼搭配。"]}, "/infra/itnet": {"h": "伺服器、電腦與網路，是系統的地基", "p": ["伺服器、工作站、網路與 Wi-Fi、NAS、虛擬化、郵件和網路電話，這些設備選得對，後面的系統才跑得穩。依你的需求進去看。"]}, "/infra/ops": {"h": "現場的收銀、掃描、秤重，資料要能直接進系統", "p": ["POS、條碼、PDA、電子磅秤和 KIOSK，這些設備每天都在現場用。重點不只是買得到，而是資料能不能直接進 ERP。"]}, "/infra/plant": {"h": "工廠與倉庫的設備，要能接上系統", "p": ["工業電腦、生產資料採集、倉儲作業設備、IoT 感測和 AGV 搬運，用得好才能讓現場資料即時進系統，而不是靠人手抄。"]}, "/infra/maint": {"h": "設備會壞，重點是壞了有人處理", "p": ["維護合約、硬體維修、網路故障排除、定期巡檢和資訊委外，這些服務是讓你不用自己養一個資訊部門。依你的狀況進去看。"]}, "/about": {"h": "一家做了近三十年企業資訊的公司", "p": ["這裡整理鈞陽做過的導入案例與客戶見證、媒體報導，也說明鈞陽是什麼樣的公司、怎麼看待服務這件事，以及怎麼找到我們。", "公司資料與證照以正式文件為準，還沒確認的部分，先標示待確認，不隨意寫。", "下面四個方向，挑你想先了解的進去看。"]}, "/about/corp": {"h": "公司的基本資料，放在這裡", "p": ["公司簡介、發展歷程、證照與認證、專利商標與合作夥伴。想確認我們是不是一家可以信任的公司，可以從這裡開始看。"]}, "/about/brand": {"h": "我們怎麼看服務這件事", "p": ["創辦人的話、研發團隊、核心理念與服務承諾，說明鈞陽為什麼這樣做事，以及對客戶的承諾。"]}, "/about/cont": {"h": "找得到人，比什麼都重要", "p": ["想預約評估、問問題，或是就近找服務據點，都可以從這裡開始。台中、新北、高雄和越南，各有聯絡方式。"]}});Object.assign(HD1,{"/quick-erp": "進銷存、帳務、票據、生產、人資到國際貿易，公司內部的核心作業放在同一套資料裡。", "/prod/tdh": "訂單、倉儲、物流與製造執行串在一起，還有 AI 與商業智慧報表。", "/cloudapp": "連接電商平台、B2B 訂貨、POS 門市與 LINE，前端的訂單自動進後端。", "/eip-system": "表單送簽、公告與文件、會議室預約和專案進度，公司內部的行政流程集中管理。", "/prod/addon": "加在現有系統上的小工具，例如批次調價、智能採購與電子發票。", "/prod/impl": "舊系統資料移轉、導入、教育訓練與到場顧問，讓系統真的用起來。", "/story/impl": "ERP、AI 與跨系統整合的導入案例，依專案類型整理。", "/story/voice": "客戶使用後的回饋與心得，以客戶同意公開的內容為主。", "/story/media": "電視專訪、新聞報導與雜誌專訪。", "/infra/csec": "雲端主機、異地備份、防火牆與 VPN，資料放哪裡、怎麼備份、怎麼防護。", "/infra/itnet": "伺服器、電腦、網路與 Wi-Fi、NAS、虛擬化、郵件與網路電話。", "/infra/ops": "POS、條碼、PDA、電子磅秤與 KIOSK，現場收銀與資料採集設備。", "/infra/plant": "工業電腦、MES 資料採集、倉儲設備、IoT 感測與 AGV。", "/infra/maint": "維護合約、硬體維修、網路故障排除、定期巡檢與資訊委外。", "/about/corp": "公司簡介、發展歷程、證照與認證、專利商標與合作夥伴。", "/about/brand": "創辦人的話、研發團隊、核心理念與服務承諾、永續經營。", "/about/cont": "聯絡表單，以及台中、新北、高雄與越南的服務據點。"});L2NEW=["/quick-erp", "/prod/tdh", "/cloudapp", "/prod/addon", "/prod/impl", "/story/impl", "/story/voice", "/story/media", "/infra/csec", "/infra/itnet", "/infra/ops", "/infra/plant", "/infra/maint", "/about/corp", "/about/brand", "/about/cont"];L2=L2.concat(L2NEW);
  var kind=CH1[P]?'l1':L2.indexOf(P)>-1?'l2':'';
  var group=null;L2.slice(0,7).concat(['/quick-erp']).forEach(function(k){if(P.indexOf(k+'/')===0)group=k;(EXTRA[k]||[]).forEach(function(e){if(P===e)group=k})});
  if(kind)document.documentElement.classList.add('pg_'+kind,'pg_hub');

  var st=document.createElement('style');
  st.textContent=
  '.lvTag{display:inline-flex;align-items:center;gap:8px;font:700 14px/1 "Microsoft JhengHei UI","Microsoft JhengHei","Noto Sans TC",sans-serif;letter-spacing:.06em;padding:8px 14px;border-radius:999px;margin:0 0 14px;color:#fff}.lvTag i{font-style:normal;opacity:.8;font-weight:500;letter-spacing:0}.lvTag.l1{background:#263a5c}.lvTag.l2{background:#0f7f7a}.lvTag.l3{background:#f37021}.lvTag_hide{display:none!important}'
  +'.lvBlk{display:inline-flex;align-items:stretch;margin:0 0 18px;border-radius:12px;overflow:hidden;box-shadow:0 6px 18px rgba(0,0,0,.25);font-family:"Microsoft JhengHei UI","Microsoft JhengHei","Noto Sans TC",sans-serif}.lvBlk b{background:#f37021;color:#fff;font-size:32px;padding:14px 20px;display:flex;align-items:center}.lvBlk span{background:#263a5c;color:#fff;font-size:20px;font-weight:700;padding:14px 22px;display:flex;flex-direction:column;justify-content:center;line-height:1.35}.lvBlk span small{font-size:13px;font-weight:500;color:#ffb48a;letter-spacing:.06em}.lvBlk.l1 b{font-size:38px;padding:18px 28px;letter-spacing:.08em}.lvBlk.l1 span{font-size:24px;padding:18px 28px}.lvBlk.l1 span small{font-size:14px}.lvBlk.l2 b{font-size:16px;padding:10px 18px;background:#263a5c;letter-spacing:.04em}.lvBlk.l2 span{font-size:20px;padding:10px 20px;background:#0f7b6c}.lvBlk{display:none!important}.lvBlk b a{color:inherit;text-decoration:none}.lvBlk b a:hover{text-decoration:underline}.lvBlk.l2 span small{font-size:12px}'
  /* 入口頁（第一、二層）共用：隱藏原本區塊、單欄 */
  +'html.pg_hub .fw_layout{display:block!important;max-width:1240px!important;margin:0 auto!important;padding:0!important}html.pg_hub .fw_side{display:none!important}html.pg_hub .fw_content{max-width:none!important;width:100%!important;padding:0!important;margin:0!important}html.pg_hub .fw_content>section:not(.hub){display:none!important}'
  +'html.pg_l1 p.fw_actions a[href="#key"],html.pg_l2 p.fw_actions a[href="#key"],html.pg_l2 ul.fw_chips{display:none!important}'
  +'section.hub.fw_frame{max-width:1240px;width:calc(100% - 48px);margin:0 auto;padding:48px 0 40px;box-sizing:border-box}'
  +'.hub_art{max-width:820px;margin:0 0 32px}.hub_art h2{font-size:30px;margin:0 0 16px;color:#263a5c}.hub_art p{font-size:17px;line-height:1.85;color:#2d3748;margin:0 0 14px}'
  +'.hub_note{display:inline-block;margin-left:8px;padding:2px 10px;border-radius:6px;background:#fff1e8;color:#f37021;font-size:14px;font-weight:700;white-space:nowrap}'
  +'.hub_g{display:grid;grid-template-columns:1fr;gap:14px}.hub_c{display:flex;text-decoration:none;color:#263a5c}.hub_c p{margin:0}.hub_c h3{margin:0;color:#263a5c}.hub_c .hub_note{display:block;margin:8px 0 0;width:max-content}'
  /* 第一層：圖＋色塊 */
  +'.hub1 .hub_c{align-items:center;height:224px;box-sizing:border-box;background:#fff;border:1px solid #dfe5ee;border-radius:14px;overflow:hidden;box-shadow:0 2px 10px rgba(38,58,92,.06);transition:transform .15s,box-shadow .15s}.hub1 .hub_c:hover{transform:translateY(-3px);box-shadow:0 10px 26px rgba(38,58,92,.14)}'
  +'.hub1 .hub_l{position:relative;flex:0 0 440px;align-self:stretch;display:flex;align-items:center;gap:14px;padding:44px 32px;background:#263a5c center/cover no-repeat;overflow:hidden}.hub1 .hub_l:before{content:"";position:absolute;inset:0;background:rgba(38,58,92,.66);transition:background .2s}.hub1 .hub_c:hover .hub_l:before{background:rgba(217,80,26,.78)}.hub1 .hub_l>*{position:relative;z-index:1}'
  +'.hub1 .hub_n{font:700 34px/1 "Microsoft JhengHei",sans-serif;color:#ffb48a}.hub1 .hub_c:hover .hub_n{color:#fff}.hub1 .hub_l h3{font-size:26px;line-height:1.3;color:#fff}'
  +'.hub1 .hub_d{flex:1;padding:36px 32px;font-size:18px;line-height:1.8;color:#2d3748;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}.hub1 .hub_ar{flex:0 0 auto;padding-right:40px;color:#f37021;font-weight:700;font-size:18px}'
  /* 第二層：橘線文字清單 */
  +'.hub_hd2{display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #263a5c;padding-bottom:8px;margin-top:8px}.hub_hd2 b{font-size:18px;color:#263a5c}.hub_hd2 span{font-size:13px;color:#5b6a82}'
  +'.hub2 .hub_g{gap:0}.hub2 .hub_c{align-items:center;gap:18px;height:124px;box-sizing:border-box;padding:0 8px 0 22px;background:#fff;border-left:4px solid #f37021;border-bottom:1px solid #e3e7ee}.hub2 .hub_c:hover{background:#fdf3ee;border-left-width:8px;padding-left:18px}'
  +'.hub2 .hub_l{flex:0 0 320px}.hub2 .hub_l h3{font-size:19px;line-height:1.4}.hub2 .hub_n{display:none}.hub2 .hub_c:hover h3{color:#f37021}.hub2 .hub_d{flex:1;font-size:14px;line-height:1.7;color:#5b6a82}.hub2 .hub_d .hub_note{display:inline-block;margin:0 0 0 8px}.hub2 .hub_ar{flex:0 0 auto;color:#f37021;font-weight:700;white-space:nowrap}'
  +'@media(max-width:800px){.hub1 .hub_c{height:auto;flex-direction:column;align-items:stretch}.hub1 .hub_l{flex:none}.hub1 .hub_d{padding:18px}.hub1 .hub_ar{padding:0 18px 18px}.hub2 .hub_c{height:auto;flex-wrap:wrap;gap:6px 12px;padding:14px 8px 14px 18px}.hub2 .hub_l{flex:1 0 100%}}'
  /* 第三層：同一類文章 */
  +'.rel3{max-width:1240px;width:calc(100% - 48px);margin:48px auto 32px;color:#263a5c;font-family:"Microsoft JhengHei UI","Microsoft JhengHei","Noto Sans TC",sans-serif}.rel3 .hd{display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #263a5c;padding-bottom:8px}.rel3 .hd b{font-size:18px}.rel3 .hd span{font-size:13px;color:#5b6a82}.rel3 a{display:flex;gap:14px;align-items:baseline;padding:13px 4px;border-bottom:1px solid #e3e7ee;color:#263a5c;text-decoration:none}.rel3 a b{font-size:16px;flex:0 0 260px}.rel3 a span{font-size:14px;color:#5b6a82;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rel3 a em{font-style:normal;font-size:12px;color:#f37021;font-weight:700;flex:0 0 auto}.rel3 a:hover b{color:#f37021}.rel3 a.on{border-left:4px solid #f37021;padding-left:12px;background:#fdf3ee}.rel3 a.on b{color:#f37021}@media(max-width:700px){.rel3 a{flex-wrap:wrap;gap:2px 10px}.rel3 a b{flex:1 0 100%}.rel3 a span{white-space:normal}}';
  document.head.appendChild(st);

  function menu(){
    return [].slice.call(document.querySelectorAll('details.site_top_group a')).map(function(a){
      var cl=a.cloneNode(true);[].slice.call(cl.querySelectorAll('[class*=new],[class*=badge],[class*=tag],[class*=mark]')).forEach(function(x){x.remove()});
      return [a.getAttribute('href'),cl.textContent.replace('→','').replace(/\s*(NEW|HOT|CZ|待簡短)\s*$/,'').trim()];
    });
  }
  function kids(g,m){
    var out=[];
    m.forEach(function(x){if(x[0]&&x[0].indexOf(g+'/')===0&&x[0]!==HIDE&&!out.some(function(k){return k[0]===x[0]}))out.push(x)});
    (EXTRA[g]||[]).forEach(function(p){m.forEach(function(x){if(x[0]===p&&!out.some(function(k){return k[0]===p}))out.push(x)})});
    out.forEach(function(k){if(k[0]==='/customize-system-development')k[1]='企業流程自動化／客製開發'});
    return out;
  }
  function pageInfo(url,cb){
    fetch(url).then(function(r){return r.text()}).then(function(x){
      var d=new DOMParser().parseFromString(x,'text/html');
      var md=d.querySelector('meta[name="description"]'),lead=d.querySelector('.fw_lead');
      var txt=((lead&&lead.textContent.trim())||(md&&md.content)||'').replace(/\s+/g,' ');
      var im=d.querySelector('.fw_hero_strip img,.fw_hero_full img,section.fw_frame img'),u=im&&im.getAttribute('src');
      if(!u){var o=d.querySelector('meta[property="og:image"]');u=o&&o.content}
      cb(txt,u);
    }).catch(function(){});
  }

  function tags(){
    return; /* 2026-12-13 使用者決定：不要任何層級膠囊 */
    if(document.querySelector('.lvTag,.lvBlk'))return;
    var cr=document.querySelector('nav.site_crumbs');if(!cr)return;
    var n=Math.round(cr.querySelectorAll('a,li').length/2),lv=n-1;if(lv<1||lv>2)return;
    var h=document.querySelector('main h1, h1');if(!h)return;
    var names=[].slice.call(cr.querySelectorAll('a')).map(function(a){return a.textContent.trim()});
    var t=document.createElement('div');t.className='lvTag l'+lv;
    t.innerHTML='第 '+['','一','二','三'][lv]+' 層・'+['','總覽','分類','文章'][lv]+(names[1]?' <i>｜ '+names[1]+'</i>':'');
    h.parentNode.insertBefore(t,h);
    [].slice.call(h.parentNode.children).forEach(function(e){if(e!==t&&e!==h&&/^\s*(ARTICLE|OVERVIEW|GUIDE)\s*$/i.test(e.textContent))e.classList.add('lvTag_hide')});
    if(kind==='l1'||kind==='l2'){
      var b=document.createElement('div');b.className='lvBlk '+kind;b.innerHTML=kind==='l1'?'<b>總覽</b><span>AI 與系統整合</span>':'<b><a href="/smart">AI 與系統整合</a></b><span>'+NAME[P]+'</span>';
      t.parentNode.insertBefore(b,t);t.style.display='none';
    }
  }

  function hub(){
    var fc=document.querySelector('.fw_content');if(!fc||document.querySelector('.hub'))return;
    var I=INTRO[P],rows;
    if(kind==='l1')rows=(CH1[P]||[]).map(function(k){return [k,NAME[k]]});
    else rows=kids(P,menu());
    if(!rows.length)return;
    var h='<div class="hub_art"><h2>'+I.h+'</h2>'+I.p.map(function(x,i){return '<p>'+x+(i===I.p.length-1?NOTE:'')+'</p>'}).join('')+'</div>';
    if(kind==='l2')h+='<div class="hub_hd2"><b>'+NAME[P]+'・底下的文章</b><span>共 '+rows.length+' 篇</span></div>';
    h+='<div class="hub_g">';
    rows.forEach(function(k,i){
      h+='<a class="hub_c" href="'+k[0]+'"><div class="hub_l">'+(kind==='l1'?'<span class="hub_n">'+NUM[k[0]]+'</span>':'')+'<h3>'+k[1]+'</h3></div><p class="hub_d">'+(kind==='l1'?HD1[k[0]]+NOTE:'　')+'</p><span class="hub_ar">進入 →</span></a>';
    });
    h+='</div>';
    var sec=document.createElement('section');sec.className='hub fw_frame hub'+kind.slice(1);sec.innerHTML=h;
    fc.insertBefore(sec,fc.firstChild);
    [].forEach.call(sec.querySelectorAll('.hub_c'),function(c){
      pageInfo(c.getAttribute('href'),function(txt,img){
        if(kind==='l2')c.querySelector('.hub_d').innerHTML=txt+NOTE;
        if(img&&(kind==='l1'||kind==='l2')&&kind==='l1')c.querySelector('.hub_l').style.backgroundImage='url("'+img+'")';
      });
    });
  }

  function rel(){
    if(!group||document.querySelector('.rel3'))return;
    var ks=kids(group,menu());if(ks.length<2)return;
    var box=document.createElement('section');box.className='rel3';
    /* 2026-12-19 JOE 選 C：編號＋你在第幾篇＋閱讀 →＋上一篇／下一篇 */
    if(!document.getElementById('rel3c_css')){var cs=document.createElement('style');cs.id='rel3c_css';cs.textContent='.rel3 a{align-items:center!important;border-radius:10px}.rel3 a i.n{flex:0 0 34px;height:34px;border-radius:50%;border:2px solid #c9d2de;display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:700;font-size:15px;color:#8a97aa}.rel3 a b{flex:0 0 240px!important}.rel3 a span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rel3 a em.go{font-style:normal;font-weight:700;font-size:14px;color:#f37021;white-space:nowrap;flex:0 0 auto}.rel3 a:not(.on):hover{background:#fff6f0}.rel3 a:not(.on):hover i.n{border-color:#f37021;color:#f37021}.rel3 a:not(.on):hover b{color:#f37021}.rel3 a.on{background:#fdf1ea;pointer-events:none}.rel3 a.on i.n{background:#f37021;border-color:#f37021;color:#fff}.rel3 a.on b{color:#f37021}.rel3 a.on em.go{color:#263a5c!important;border:1.5px solid #263a5c;border-radius:20px;padding:1px 10px;font-size:13px!important}.rel3 a:not(.on):hover span{color:#111!important;font-weight:700}.rel3 .hd span.prog{color:#f37021;font-weight:700;font-size:14px}.rel3 .pn{display:flex;gap:12px;margin-top:16px}.rel3 .pn a{flex:1;display:block;border:1.5px solid #e1e6ee;border-bottom:1.5px solid #e1e6ee;padding:10px 16px}.rel3 .pn a small{display:block;font-size:13px;color:#8a97aa}.rel3 .pn a b{display:block;flex:none!important}.rel3 .pn a.nx{text-align:right}.rel3 .pn i{flex:1}@media(max-width:700px){.rel3 a b{flex:1 1 auto!important}.rel3 a span{display:none}}';document.head.appendChild(cs)}
    var ci=-1;ks.forEach(function(k,i){if(k[0]===P)ci=i});
    var h='<div class="hd"><b>'+NAME[group]+'・同一類文章</b>'+(ci>=0?'<span class="prog">你在第 '+(ci+1)+'／'+ks.length+' 篇</span>':'<span>共 '+ks.length+' 篇</span>')+'</div>';
    ks.forEach(function(k,i){var on=k[0]===P;h+='<a href="'+k[0]+'" class="'+(on?'on':'')+'"><i class="n">'+(i+1)+'</i><b>'+k[1]+'</b><span></span><em class="go">'+(on?'目前閱讀':'閱讀 →')+'</em></a>'});
    if(ci>=0){var pv=ks[ci-1],nx=ks[ci+1];h+='<div class="pn">'+(pv?'<a class="pv" href="'+pv[0]+'"><small>← 上一篇</small><b>'+pv[1]+'</b></a>':'<i></i>')+(nx?'<a class="nx" href="'+nx[0]+'"><small>下一篇 →</small><b>'+nx[1]+'</b></a>':'<i></i>')+'</div>'}
    box.innerHTML=h;
    var cta=document.querySelector('aside.fw_cta_line'),host=cta?cta.parentNode:document.querySelector('.fw_content');if(!host)return;
    host.insertBefore(box,cta||null);
    [].forEach.call(box.querySelectorAll('a:not(.pv):not(.nx)'),function(a){
      var u=a.getAttribute('href'),sp=a.querySelector('span');
      if(u===P){var l=document.querySelector('.fw_lead'),md=document.querySelector('meta[name="description"]');sp.textContent=((l&&l.textContent.trim())||(md&&md.content)||'').replace(/\s+/g,' ');return}
      pageInfo(u,function(txt){sp.textContent=txt});
    });
  }

  function run(){tags();if(kind)hub();rel();}
  /* 保險：萬一入口頁組不出來，不要讓頁面一直空白 */
  if(kind)setTimeout(function(){if(!document.querySelector('.hub'))document.documentElement.classList.remove('pg_hub')},2500);
  if(document.readyState!=='loading')run();else document.addEventListener('DOMContentLoaded',run);
})();
;(function(){
  if(window.__ctaOne)return;window.__ctaOne=1;
  if(location.pathname.indexOf('/smart')!==0&&location.pathname!=='/customize-system-development')return;
  var st=document.createElement('style');
  st.textContent='p.fw_actions.cta_one{flex-wrap:wrap;justify-content:center}.line_small{flex:0 0 100%;text-align:center;margin-top:14px;font-size:14px;color:#cfd6e2!important;text-decoration:underline!important;background:none!important;border:0!important;padding:0!important;box-shadow:none!important}.line_small:hover{color:#ffb48a!important}';
  document.head.appendChild(st);
  function run(){
    [].forEach.call(document.querySelectorAll('p.fw_actions a[href="/consult"]'),function(a){if(/預約產品展示|免費諮詢/.test(a.textContent))a.textContent='預約評估 →'});
    [].forEach.call(document.querySelectorAll('p.fw_actions a[href*="lin.ee"]'),function(a){
      var p=a.parentElement;if(!p.querySelector('a[href="/consult"]'))return;
      a.textContent='或直接加官方 LINE 詢問';a.classList.add('line_small');p.classList.add('cta_one');
    });
    [].forEach.call(document.querySelectorAll('.fw_cta_promise a[href="/consult"]'),function(a){if(/預約訪談|免費諮詢/.test(a.textContent))a.textContent='預約評估 →'});
    [].forEach.call(document.querySelectorAll('p'),function(p){if(/^【請填入】公司登記名稱/.test(p.textContent.trim()))p.style.display='none'});
    [].forEach.call(document.querySelectorAll('details.site_top_group a[href="/smart/cases/consult-old"],details.site_top_group a[href="/smart/cases/process-old"]'),function(a){var li=a.closest('li')||a;li.style.display='none'});
  }
  run();setTimeout(run,800);setTimeout(run,2000);
})();
;(function(){
  if(window.__ctaAll)return;window.__ctaAll=1;
  var st=document.createElement('style');
  st.textContent='a[data-cta]{white-space:nowrap!important;background:#f37021!important;color:#fff!important;border-color:#f37021!important}a[data-cta]:hover{background:#e2620f!important;border-color:#e2620f!important}';
  document.head.appendChild(st);
  function run(){
    [].forEach.call(document.querySelectorAll('a[href="/consult"]'),function(a){
      var t=a.textContent.trim();
      if(a.classList.contains('mm_imgcard')||a.closest('.qkf'))return;
      if(/免費諮詢|預約訪談|預約產品展示|預約評估/.test(t)&&t.length<14){
        if(!/^預約評估/.test(t))a.textContent=/→/.test(t)?'預約評估 →':'預約評估';
        var li=a.parentElement;
        if(li&&li.parentElement&&li.parentElement.classList.contains('site_top_list')){li.classList.add('mm_cta');a.removeAttribute('data-cta')}
        else a.setAttribute('data-cta','1');
      }
    });
  }
  run();setTimeout(run,800);setTimeout(run,2000);setTimeout(run,3500);
})();
;(function(){
  /* 第三層首圖縮小（AI 與系統整合第三層全部套用） */
  if(window.__hero3)return;window.__hero3=1;
  var Q=location.pathname.replace(/\/$/,'');var HH=0,HF=34;
  if(/^\/(smart|indus|prod|story|infra|about)\/[^\/]+\/[^\/]+$/.test(Q)||Q==='/customize-system-development'||["/construction-erp", "/weighing-management-system", "/online-shop-erp", "/cloud-technology", "/02", "/dataking-purchase-sales-stock", "/dataking-account", "/dataking-general-ledger", "/dataking-production", "/dataking-human-resource", "/wms-and-tms-system", "/lately-news_001", "/eip-system", "/b2b-trading-platform", "/Inquiry-system", "/scm-ai", "/invoice-erp", "/erp-painless-upgrade", "/advisor-offline", "/customer-case", "/offsite-backup", "/firewall-vpn", "/IP-GUARD", "/VOIP-IP-PBX"].indexOf(Q)>-1){HH=380;HF=34}
  else if(/^\/smart\/(integ|aiapp|plat|cases)$/.test(Q)||/^\/indus\/[^\/]+$/.test(Q)||["/quick-erp", "/prod/tdh", "/cloudapp", "/prod/addon", "/prod/impl", "/story/impl", "/story/voice", "/story/media", "/infra/csec", "/infra/itnet", "/infra/ops", "/infra/plant", "/infra/maint", "/about/corp", "/about/brand", "/about/cont"].indexOf(Q)>-1){HH=410;HF=38}
  else if(Q==='/smart'||Q==='/indus'||["/erp-software", "/story", "/infra", "/about"].indexOf(Q)>-1){HH=520;HF=42}
  if(!HH)return;
  var s=document.createElement('style');
  s.textContent='html body .fw_hero_full{height:'+HH+'px!important;min-height:0!important;display:flex!important;align-items:flex-start!important}html body .fw_hero_full .fw_wrap{padding-top:34px!important;padding-bottom:32px!important;min-height:0!important}html body .fw_hero_strip .fw_hero_full .fw_wrap{padding-bottom:'+((HH===380)?'32':'64')+'px!important}'+(HH===380?'html body .fw_hero_strip .fw_strip{display:none!important}':'')+'html body .fw_hero_full h1{font-size:'+HF+'px!important;line-height:1.3!important;margin:6px 0 10px!important}html body .fw_hero_full .fw_lead{font-size:15px!important;line-height:1.7!important;margin:0 0 14px!important}html body p.fw_actions a[href="#key"]{display:none!important}html body .fw_layout>.fw_content{padding-top:24px!important}html body .fw_layout>.fw_side{padding-top:24px!important}html body section.fw_hero_strip{margin-bottom:16px!important}@media(max-width:800px){html body .fw_hero_full{height:auto!important;min-height:300px!important}html body .fw_hero_full .fw_wrap{padding-top:28px!important;padding-bottom:56px!important}html body .fw_hero_strip .fw_hero_full .fw_wrap{padding-bottom:84px!important}html body .fw_hero_full h1{font-size:26px!important}html body .fw_hero_strip .fw_strip{margin-top:-40px!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;width:calc(100% - 24px)!important;margin-left:auto!important;margin-right:auto!important}html body .fw_hero_strip .fw_strip li{padding:12px 14px!important}}'+(HH<380?'':(HH>=500?'html body .fw_hero_strip .fw_strip{margin-top:-44px!important}html body .fw_hero_strip .fw_strip li{white-space:nowrap;flex:1 1 150px;min-width:150px;padding:26px 24px!important;border-top:4px solid #f37021!important;border-radius:6px!important;box-shadow:0 6px 18px rgba(38,58,92,.14)!important;background:#fff!important}html body .fw_hero_strip .fw_strip li b,html body .fw_hero_strip .fw_strip li a{padding:0!important;line-height:1.5!important}':HH>380?'html body .fw_hero_strip .fw_strip{margin-top:-36px!important}html body .fw_hero_strip .fw_strip li{padding:12px 20px!important}html body .fw_hero_strip .fw_strip li b{padding:0!important;line-height:1.4!important}html body .fw_hero_strip .fw_strip li a{padding:0!important}':''));
  document.head.appendChild(s);
  /* 「左文右圖」與「窄條」首圖，改建成和大圖版一樣的結構（大圖＋文字壓在圖上＋三張重點卡片） */
  function T(e){return e.textContent.trim()}
  function rebuild(){
    var src=document.querySelector('.fw_hero_split')||document.querySelector('.fw_hero_slim');
    if(!src||document.querySelector('.fw_hero_strip'))return;
    var split=src.classList.contains('fw_hero_split');
    var wrap=src.closest('.fw_wrap')||src;
    var crumb=wrap.querySelector('nav.site_crumbs');
    var h1=src.querySelector('h1'),lead=src.querySelector('.fw_lead');
    var chips=[].map.call(src.querySelectorAll('ul.fw_chips li'),T);
    var img=split&&src.querySelector('img');
    var old=split?src.closest('.fw_hero_split_bg')||src:src;
    var sec=document.createElement('section');sec.className='fw_frame fw_hero_strip';sec.setAttribute('aria-labelledby','h1');
    var full=document.createElement('div');full.className='fw_hero_full fw_hero_mini';
    var im=document.createElement('img');im.alt='';im.width=1600;im.height=1000;im.decoding='async';
    if(img)im.src=img.getAttribute('src');
    var w=document.createElement('div');w.className='fw_wrap';
    if(crumb)w.appendChild(crumb);
    var nh=document.createElement('h1');nh.id='h1';nh.textContent=T(h1);w.appendChild(nh);
    if(lead){var p=document.createElement('p');p.className='fw_lead';p.textContent=T(lead);w.appendChild(p)}
    var a=document.createElement('p');a.className='fw_actions';a.innerHTML='<a class="site_btn" href="/consult" data-cta="1">預約評估 →</a>';w.appendChild(a);
    full.appendChild(im);full.appendChild(w);sec.appendChild(full);
    if(chips.length){var ul=document.createElement('ul');ul.className='fw_strip';ul.innerHTML=chips.map(function(c){return '<li><b>'+c+'</b></li>'}).join('');sec.appendChild(ul)}
    old.parentNode.replaceChild(sec,old);
    if(!img){fetch('/smart/plat/tdh-hub').then(function(r){return r.text()}).then(function(x){var d=new DOMParser().parseFromString(x,'text/html');var i2=d.querySelector('.fw_hero_full>img');if(i2)im.src=i2.getAttribute('src')})}
  }
  /* 第一層：大圖下方放四張入口卡片（通往第二層） */
  var KID={"/quick-erp": [["基本模組", "/prod/erp/basic"], ["訂單採購", "/prod/erp/order-po"], ["進銷存", "/dataking-purchase-sales-stock"], ["應收應付帳款", "/dataking-account"]], "/prod/tdh": [["OMS 訂單整合", "/prod/tdh/oms"], ["WMS 智慧倉儲", "/wms-and-tms-system"], ["MES 製造執行", "/prod/tdh/mes"], ["天地匯 AI 功能", "/prod/tdh/tdh-ai"]], "/cloudapp": [["電商整合", "/prod/cloud/ec-erp"], ["B2B 企業訂貨", "/b2b-trading-platform"], ["POS 門市管理", "/prod/cloud/pos"], ["LINE 商務整合", "/prod/cloud/line"]], "/prod/addon": [["客戶特惠價整批調整", "/prod/addon#m92_s5"], ["品號批次變更", "/prod/addon#m91_s5"], ["智能化採購系統", "/prod/addon#m93_s5"]], "/prod/impl": [["舊系統資料移轉", "/erp-painless-upgrade"], ["教育訓練與上線輔導", "/prod/impl/training"], ["到場顧問", "/advisor-offline"]], "/story/media": [["電視專訪", "#m_tv"], ["報紙報導", "#m_paper"], ["網路媒體", "#m_web"]], "/story/impl": [["ERP 導入案例", "/customer-case"], ["系統整合案例", "/story/impl/int-cases"], ["客製開發案例", "/story/impl/ad-post"], ["客戶見證", "/story/voice/trust"]], "/story/voice": [["各產業客戶回饋", "/story/voice/trust"]], "/infra/csec": [["雲端主機與部署", "/infra/csec/cloud-host"], ["混合雲架構整合", "/infra/csec/hybrid"], ["Azure 雲端異地備份", "/offsite-backup"], ["網路安全與防護", "/firewall-vpn"]], "/infra/itnet": [["伺服器與儲存設備", "/infra/itnet/server"], ["電腦與工作站", "/infra/itnet/pc"], ["網路設備與 Wi-Fi", "/infra/itnet/wifi"], ["NAS 與備份設備", "/infra/itnet/nas"]], "/infra/ops": [["POS 收銀與周邊設備", "/infra/ops/pos-hw"], ["條碼掃描與標籤列印", "/infra/ops/barcode"], ["PDA 行動資料採集", "/infra/ops/pda"], ["電子磅秤與秤重整合", "/infra/ops/scale"]], "/infra/plant": [["工業電腦與觸控設備", "/infra/plant/ipc"], ["MES 生產資料採集", "/infra/plant/mes-dc"], ["WMS 倉儲作業設備", "/infra/plant/wms-hw"], ["IoT 感測與設備連線", "/infra/plant/iot"]], "/infra/maint": [["電腦與伺服器維護合約", "/infra/maint/maint-ctr"], ["硬體設備維修與更換", "/infra/maint/hw-repair"], ["網路建置與故障排除", "/infra/maint/net-fix"], ["定期巡檢與遠端支援", "/infra/maint/remote"]], "/about/corp": [["發展歷程", "/about/corp/history"], ["證照與認證", "/about/corp/certs"], ["專利與商標", "/about/corp/ip"], ["合作夥伴", "/about/corp/partners"]], "/about/brand": [["創辦人的話", "/about/brand/founder"], ["研發技術與團隊", "/about/brand/rd"], ["核心理念與服務承諾", "/about/brand/values"], ["永續經營與未來願景", "/about/brand/vision"]], "/about/cont": [["聯絡表單與據點", "/about/cont/contact"], ["台中", "/about/cont/taichung"], ["新北", "/about/cont/taipei"], ["高雄", "/about/cont/kaohsiung"]],
   '/indus/build':[['工程營造 ERP','/construction-erp'],['土木營造與室內裝修','/indus/build/civil'],['水電空調與設備保養','/indus/build/mep'],['太陽能與能源工程','/indus/build/energy']],
   '/indus/retail':[['連鎖門市與 OMO','/indus/retail/chain-omo'],['南北貨、食材批發與冷凍','/indus/food/wholesale'],['多平台電商與品牌官網','/indus/ec/multi'],['直播代購與 LINE 團購','/indus/ec/live-shop']],
   '/indus/food':[['南北貨與食材批發','/indus/food/wholesale'],['冷凍食品與冷鏈物流','/indus/food/cold-chain'],['生鮮蔬果','/indus/food/produce'],['肉品分切','/indus/food/meat-cut']],
   '/indus/care':[['月子中心與照護服務','/indus/care/postpartum'],['醫美與診所營運','/indus/care/med-aes'],['長照中心','/indus/care/ltc'],['農會與農產','/indus/care/farm']],
   '/indus/mfg':[['金屬加工與機械製造業','/indus/mfg/metal'],['電子製造業','/indus/mfg/electronics'],['橡塑膠射出製造業','/indus/mfg/plastics'],['食品製造業','/indus/mfg/food']],
   '/indus/other':[['循環容器','/indus/other/container'],['學校廣播','/indus/other/school-pa'],['公廟借還金','/indus/other/temple'],['倉儲運輸業','/indus/other/logistics']],
   '/smart/integ':[['ERP 與 CRM','/smart/integ/erp-crm'],['採購詢價','/Inquiry-system'],['API 串接','/smart/integ/api'],['客製開發','/customize-system-development']],
   '/smart/aiapp':[['單據辨識','/smart/aiapp/ai-ocr'],['語音與文字下單','/smart/aiapp/ai-order'],['自己的 AI＋快速輸入','/smart/aiapp/ai-fast-keyin'],['許願式查詢','/smart/aiapp/ai-mcp-query'],['阿明師智慧客服','/smart/aiapp/ai-cs']],
   '/smart/plat':[['天地匯','/smart/plat/tdh-hub'],['資料治理','/smart/plat/data-gov'],['IoT 資料整合','/smart/plat/iot-data']],
   '/story/media':[['電視專訪','#m_tv'],['報紙報導','#m_paper'],['網路媒體','#m_web']],'/smart/cases':[['導入前評估','/smart/cases/assess'],['上線流程','/smart/cases/process'],['時程與費用','/smart/cases/cost']]};
  function kids(){
    var K=KID[Q];if(!K)return;var ul=document.querySelector('.fw_strip');
    if(!ul){var hs=document.querySelector('.fw_hero_full');if(!hs)return;var sec=hs.parentElement&&hs.parentElement.classList.contains('fw_hero_strip')?hs.parentElement:null;if(!sec){sec=document.createElement('section');sec.className='fw_frame fw_hero_strip';hs.parentNode.insertBefore(sec,hs);sec.appendChild(hs)}ul=document.createElement('ul');ul.className='fw_strip';sec.appendChild(ul)}
    if(ul.__k)return;ul.__k=1;
    ul.style.cssText='display:grid;grid-template-columns:repeat('+K.length+',minmax(0,1fr))';
    ul.innerHTML=K.map(function(e){return '<li><a href="'+e[1]+'" style="display:block;color:inherit;text-decoration:none"><b style="display:block;font-size:18px;padding:6px 0">'+e[0]+'</b></a></li>'}).join('');
    if(Q==='/smart/cases'){var h=[].slice.call(document.querySelectorAll('h2')).filter(function(x){return /這個分類的/.test(x.textContent)})[0];
      if(h){h.textContent='這個分類的三個頁面，各適合什麼時候看？';var p=h.parentNode.querySelector('.fw_intro');if(p)p.textContent='想知道整個專案怎麼走，先看進行方式；想先抓時程與預算，看時程與費用；準備開始談，就直接看諮詢與評估。';
        var bx=h.parentNode.querySelector('.fw_probs');if(bx){var T=[['整合專案如何進行 →','已決定要做，想了解各階段要做什麼、企業內部要派誰配合時看。','/smart/cases/process'],['整合專案時程與費用 →','想先知道要做多久、費用怎麼抓時看。','/smart/cases/cost'],['系統整合諮詢與評估 →','準備開始談時看。第一次聊會先問哪些事，這裡先說清楚。','/smart/cases/consult']];
          bx.innerHTML=T.map(function(e){return '<div class="fw_prob"><h3><a href="'+e[2]+'" style="color:inherit;text-decoration:none">'+e[0]+'</a></h3><p>'+e[1]+'</p></div>'}).join('')}}}
  }
  function entry(){
    var L1E={"/erp-software": [["ERP 系統", "/quick-erp"], ["天地匯系統", "/prod/tdh"], ["雲特助平台", "/cloudapp"], ["EIP 與 BPM", "/eip-system"], ["導入與整合服務", "/prod/impl"]], "/story": [["導入案例", "/story/impl"], ["客戶見證", "/story/voice"], ["媒體報導", "/story/media"]], "/infra": [["雲端與資訊安全", "/infra/csec"], ["資訊設備與網路", "/infra/itnet"], ["智慧營運設備", "/infra/ops"], ["工廠與倉儲設備", "/infra/plant"], ["維護與技術服務", "/infra/maint"]], "/about": [["導入案例", "/story/impl"], ["媒體報導", "/story/media"], ["認識鈞陽", "/about/corp"], ["聯絡我們", "/consult"]]};if((Q!=='/smart'&&Q!=='/indus'&&!L1E[Q])||(document.querySelector('.fw_strip')&&!L1E[Q]))return;
    var hero=document.querySelector('.fw_hero_full');if(!hero)return;
    var E=L1E[Q]?L1E[Q]:Q==='/indus'?[["工程營造與安裝", "/indus/build"], ["批發流通與電商", "/indus/retail"], ["製造與加工產業", "/indus/mfg"], ["服務與特色產業", "/indus/care"]]:[['企業系統整合','/smart/integ','舊系統、API、客製'],['AI 智慧應用','/smart/aiapp','客服、OCR、訂單、分析'],['專案整合服務','/smart/cases','專案怎麼進行']];
    var old=document.querySelector('.fw_strip'),sec,ul;
    if(old){ul=old;sec=old.parentNode}else{sec=document.createElement('section');sec.className='fw_frame fw_hero_strip';
    hero.parentNode.insertBefore(sec,hero);sec.appendChild(hero);ul=document.createElement('ul');ul.className='fw_strip'}
    ul.__k=1;ul.style.cssText=Q!=='/smart'?'display:flex;flex-wrap:wrap;gap:12px':'display:grid;grid-template-columns:repeat('+E.length+',minmax(0,1fr))';
    ul.innerHTML=E.map(function(e){return '<li><a href="'+e[1]+'" style="display:block;color:inherit;text-decoration:none"><b style="display:block;font-size:20px;padding:6px 0">'+e[0]+'</b></a></li>'}).join('');
    if(!old)sec.appendChild(ul);
  }
  rebuild();entry();kids();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){rebuild();entry();kids()});
})();
;(function(){
  /* H1 暫時補丁：後台資料庫暫時改不了，先在前台顯示提問式 H1（之後搬回後台資料）。【草稿，待 JOE 審稿】 */
  if(window.__h1patch)return;window.__h1patch=1;
  var M={};
  var Q=location.pathname.replace(/\/$/,'');if(!M[Q])return;
  function go(){var h=document.querySelector('h1');if(h&&h.textContent!==M[Q])h.textContent=M[Q]}
  go();document.addEventListener('DOMContentLoaded',go);
})();
;(function(){
  /* 第三層卡片補齊：落單的區塊補內容（不是拉寬）。新增的卡片都標【草稿，待 JOE 審稿】，事實與名稱以 {待確認} 留給 JOE 修改。 */
  if(window.__add)return;window.__add=1;
  var p=location.pathname.replace(/\/$/,'');
  if(!(/^\/smart\/[^\/]+\/[^\/]+$/.test(p)||p==='/customize-system-development'))return;
  var NOTE=/^\/(smart|customize-system-development|erp-software|quick-erp|prod\/tdh|cloudapp|about|story)/.test(location.pathname)?'':'<span class="add_note">【草稿，待 JOE 審稿】</span>';
  var st=document.createElement('style');
  st.textContent='.add_note{display:inline-block;margin:6px 0 0;padding:2px 10px;border-radius:6px;background:#fff1e8;color:#f37021;font-size:13px;font-weight:700;white-space:nowrap}';
  var S={
    '/smart/plat/tdh-hub':[{h:/一張網路訂單在天地匯裡怎麼流動/,g:'ol.fw_steps',add:[
      {at:-1,t:'每日對帳與異常處理',d:'訂單、收款與出貨資料每天核對一次，差異當天找原因，不留到月底。{待確認：實際做法}'}]}],
    '/smart/cases/process':[
      {h:/最常卡在哪些管理問題/,g:'.fw_svc_grid',add:[
        {n:'05',t:'舊資料搬不進來',d:'客戶、廠商、商品資料格式不一，匯入前沒整理，上線後才發現對不起來。'},
        {n:'06',t:'上線後沒有人負責',d:'系統上線了，卻沒人固定看報表、處理異常，用不久就退回舊做法。'}]},
      {h:/從頭到尾怎麼跑/,g:'ol.fw_steps',add:[
        {at:0,t:'預約評估',d:'先用聯絡表單或官方 LINE 聊現況，確認適不適合整合，再安排拜訪。{待確認：實際流程}'},
        {at:2,t:'報價與簽約',d:'範圍與費用談清楚後簽約，之後新增的需求另外評估。{待確認：合約流程}'},
        {at:-1,t:'定期檢視與擴充',d:'上線一段時間後回頭看用得順不順，再決定要不要加模組或串接其他系統。{待確認}',end:1}]}]
  };
  /* 2026-12-14：補的卡片已寫回後台資料庫，這裡只留樣式，不再由前台補卡片 */ document.head.appendChild(st);return;var L=S[p];if(!L)return;
  function mk(k,a){
    var c=k.cloneNode(true);
    var no=c.querySelector('.fw_svc_no,.fw_feat_ic');if(no&&a.n)no.textContent=a.n;
    var h3=c.querySelector('h3');if(h3)h3.textContent=a.t;
    var ps=c.querySelectorAll('p');var d=ps[0];if(d){d.textContent=a.d;}
    var fx=c.querySelector('.fw_prob_fix');if(fx)fx.textContent=a.f||'';
    var tgt=fx||d||c;var s=document.createElement('span');s.innerHTML=NOTE;tgt.appendChild(s.firstChild);
    return c;
  }
  function run(){
    if(!document.head.contains(st))document.head.appendChild(st);
    L.forEach(function(sp){
      var hs=[].filter.call(document.querySelectorAll('.fw_content h2,.fw_content h3'),function(h){return sp.h.test(h.textContent.trim())});
      hs.forEach(function(h){
        var gs=[].slice.call(document.querySelectorAll('.fw_content '+sp.g));
        var g=null;for(var i=0;i<gs.length;i++){if(h.compareDocumentPosition(gs[i])&4){g=gs[i];break}}
        if(!g||g.__added)return;g.__added=1;
        var kids=[].slice.call(g.children);var last=kids[kids.length-1];
        if(sp.link){
          var c=last.cloneNode(true);c.setAttribute('href',sp.link.href);c.querySelector('h3').textContent=sp.link.t;c.querySelector('p').textContent=sp.link.d;g.appendChild(c);return}
        sp.add.forEach(function(a){
          var tpl=a.end||a.at===undefined||a.at===-1?last:kids[0];
          var c=mk(tpl,a);
          if(a.at===undefined||(a.at===-1&&a.end))g.appendChild(c);
          else if(a.at===-1)g.insertBefore(c,last);
          else g.insertBefore(c,g.children[a.at]||null);
        });
      });
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
  setTimeout(run,1200);
})();
;(function(){
  /* 2026-12-13 使用者決定：全站不要「往下看重點」按鈕，也不要首圖下面的小膠囊（ERP研發部、雲端WEB研發部…） */
  if(window.__noGhost)return;window.__noGhost=1;
  var st=document.createElement('style');
  st.textContent='a.fw_btn_ghost,p.fw_actions a[href="#key"],ul.fw_chips{display:none!important}';
  document.head.appendChild(st);
  function run(){[].forEach.call(document.querySelectorAll('a'),function(a){if(/往下看重點/.test(a.textContent))a.style.setProperty('display','none','important')})}
  run();setTimeout(run,800);setTimeout(run,2500);
})();

;(function(){
  /* 知識專欄文章：首圖統一為「左文右圖」 */
  if(window.__resSplit)return;window.__resSplit=1;
  var Q=location.pathname.replace(/\/$/,'');
  if(!/^\/res\/[^\/]+\/[^\/]+$/.test(Q)&&Q!=='/faq')return;
  var IMG='/assets/img/E_%E5%9C%96%E7%89%8716_10/E0172_%E4%BC%81%E6%A5%AD%E6%9C%83%E8%AD%B0%E8%88%87%E9%A1%A7%E5%95%8F%E6%9C%8D%E5%8B%99_%E6%83%85%E5%A2%83%E7%85%A7%E7%89%87_%E7%84%A1%E7%9C%9F%E4%BA%BA_16x10.webp';
  var st=document.createElement('style');
  st.textContent='.rs_hero{background:#fff!important;border:0!important}.rs_hero .rs_top{max-width:1180px;margin:0 auto;padding:10px 24px 0}.rs_hero .rs_top nav.site_crumbs{margin:0!important;padding:0!important}.rs_hero .rs_in{max-width:1180px;margin:0 auto;padding:14px 24px 26px;display:grid;grid-template-columns:1.2fr .8fr;gap:40px;align-items:center}html body .rs_hero figure,html body .rs_hero img,html body .rs_hero nav,html body .rs_hero nav ol,html body .rs_hero .rs_top{background:none!important;padding:0!important;box-shadow:none!important;border:0!important}html body .rs_hero .rs_top{padding:10px 24px 0!important}html body .rs_hero img{width:100%!important;max-width:none!important;border-radius:10px!important}html body .rs_hero figure{overflow:hidden!important;border-radius:10px!important}html body .rs_hero figure img{transform:scale(1.5)!important;border-radius:0!important}html body .rs_hero .rs_in>div{max-width:none!important}html body .rs_hero h1{max-width:none!important}.rs_hero h1{font-size:34px;line-height:1.35;margin:10px 0 14px}.rs_hero .fw_eyebrow{color:#f37021;font-weight:700;margin:0}.rs_hero .fw_meta{color:#666;margin:0}.rs_hero figure{margin:0}.rs_hero img{width:100%;height:auto;aspect-ratio:16/10;object-fit:cover;border-radius:10px;display:block}.rs_hero nav.site_crumbs{margin-bottom:6px}@media(max-width:820px){.rs_hero .rs_top{padding:8px 16px 0}.rs_hero .rs_in{grid-template-columns:1fr;gap:20px;padding:12px 16px 20px}.rs_hero h1{font-size:26px}}';
  document.head.appendChild(st);
  function go(){
    var src=document.querySelector('.fw_hero_slim');
    if(!src||src.__d)return;src.__d=1;
    var wrap=src.querySelector('.fw_wrap')||src;
    var sec=document.createElement('section');sec.className='rs_hero';
    var in_=document.createElement('div');in_.className='rs_in';
    var l=document.createElement('div');
    while(wrap.firstChild)l.appendChild(wrap.firstChild);
    var f=document.createElement('figure');f.innerHTML='<img src="'+IMG+'" alt="" width="1600" height="1000" decoding="async">';
    var cr=l.querySelector('nav.site_crumbs');if(cr){var tp=document.createElement('div');tp.className='rs_top';tp.appendChild(cr);sec.appendChild(tp)}in_.appendChild(l);in_.appendChild(f);sec.appendChild(in_);
    src.parentNode.replaceChild(sec,src);
    pick(f.querySelector('img'));
  }
  /* 2026-12-20：每篇文章用自己的圖（分享圖 → 大選單卡片圖），都沒有才用預設辦公室照片 */
  function pick(im){
    if(!im||im.__p)return;
    function bad(u){return !u||/company_logo|E0129_|E0172_/.test(u)}
    var og=document.querySelector('meta[property="og:image"]');var u=og&&og.getAttribute('content');
    if(!bad(u)){im.__p=1;im.src=u.replace(/^https?:\/\/[^\/]+/,'');return}
    var Q=location.pathname.replace(/\/$/,'');
    var mc=[].find.call(document.querySelectorAll('a.mm_imgcard'),function(x){return x.getAttribute('href')===Q});
    var t=mc&&mc.querySelector('.mm_thumb img');
    if(!t){setTimeout(function(){pick(im)},600);return}
    im.__p=1;var th=t.getAttribute('src');var m=/\/assets\/img\/thumb\/([^\/?#]+)\.webp$/.exec(th);
    if(!m){im.src=th;return}
    var c=['/assets/photos/'+m[1]+'.webp','/assets/photos/'+m[1]+'.png','/assets/photos/'+m[1]+'.jpg','/assets/photos/'+m[1]+'.jpeg',th],i=0;
    im.onerror=function(){i++;if(i<c.length)im.src=c[i];else im.onerror=null};im.src=c[0];
  }
  go();document.addEventListener('DOMContentLoaded',go);setTimeout(go,800);
})();

;(function(){
  /* 主選單：目前所在的大類，下方一條橘色粗線 */
  if(window.__navLine)return;window.__navLine=1;
  var st=document.createElement('style');
  st.textContent='@media(min-width:900px){html body .site_header .site_top_group>summary::after{bottom:17px!important;height:3px!important;border-radius:2px!important;background:#f37021!important;left:8px!important;right:8px!important}html body .site_header .site_top_list>li.hs_on>details>summary::after{transform:scaleX(1)!important}html body .site_header .site_top_list:has(li:not(.hs_on)>details[open]) li.hs_on>details:not([open])>summary::after,html body .site_header .site_top_list:has(li:not(.hs_on)>details>summary:hover) li.hs_on>details>summary:not(:hover)::after{transform:scaleX(0)!important}}';
  document.head.appendChild(st);
  var P=[['/smart',0],['/indus',1],['/prod',2],['/erp-software',2],['/story',3],['/infra',4],['/res',5],['/about',3]];
  function go(){
    var lis=document.querySelectorAll('.site_top_list>li:not(.mm_cta)');if(!lis.length)return;
    var q=location.pathname,idx=-1;
    P.forEach(function(p){if(q===p[0]||q.indexOf(p[0]+'/')===0)idx=p[1]});
    if(idx<0)[].forEach.call(lis,function(li,i){if(li.querySelector('[aria-current]'))idx=i});
    if(idx>-1&&lis[idx])lis[idx].classList.add('hs_on');
  }
  go();document.addEventListener('DOMContentLoaded',go);setTimeout(go,800);
})();

;(function(){
  /* 文章導覽的章節名稱，改成和該段真正的小標題一致（前台暫時補丁，之後搬回後台資料）。【草稿，待 JOE 審稿】 */
  if(window.__chapSync)return;window.__chapSync=1;
  function short(t){
    var L=16;if(t.length<=L)return t;
    var q=/[？?]$/.test(t)?'？':'';
    t=t.replace(/[？?]$/,'');
    t=t.replace(/^([^，、與和]{2,8})與專案管理/,'$1');
    if(t.length+q.length<=L)return t+q;
    var m=t.split(/[，、：:]/)[0];
    if(m.length>=6&&m.length+q.length<=L)return m+q;
    var m2=m.replace(/(怎麼|如何|哪些?|什麼|為什麼|是否|有沒有|能不能).*$/,'').replace(/模組$/,'').trim();
    if(m2.length>=6&&m2.length<=20)return m2;
    return t.slice(0,L-q.length)+q;
  }
  function go(){
    [].forEach.call(document.querySelectorAll('.fw_chap a[href^="#"],.chap_panel a[href^="#"]'),function(a){
      if(a.hasAttribute('data-s'))return;
      var id=a.getAttribute('href').slice(1);if(!id)return;
      var t=document.getElementById(id);
      var h=t?(t.tagName==='H2'?t:t.querySelector('h2')):null;
      var cur=a.lastChild&&a.lastChild.textContent?a.lastChild.textContent:'';
      var txt=(h?h.textContent:cur).replace(/\s+/g,' ').replace(/[…\.]{1,3}$/,'').trim();if(!txt)return;
      txt=short(txt);
      var n=a.lastChild;
      if(n&&n.nodeType===3){var sp=document.createElement('span');sp.className='cs2';sp.textContent=txt;a.replaceChild(sp,n)}
      else if(n&&n.className==='cs2'&&n.textContent!==txt)n.textContent=txt;
    });
  }
  var st=document.createElement('style');st.textContent='.fw_chap a .cs2,.chap_panel a .cs2{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}';document.head.appendChild(st);
  go();document.addEventListener('DOMContentLoaded',go);setTimeout(go,800);setTimeout(go,2500);
})();

;(function(){
  /* 流程箭頭列太寬會把整頁撐出橫向捲軸：改成列內自己橫向捲動，不撐寬整頁 */
  if(window.__chevFix)return;window.__chevFix=1;
  var st=document.createElement('style');
  st.textContent='html body ol.fw_chev{max-width:100%!important;overflow-x:auto!important}';
  document.head.appendChild(st);
})();

;(function(){
  /* 2026-12-14 前台「筆」：只有登入後台的本機瀏覽器才會出現。按筆→頁面文字可直接點進去改→按「儲存」寫回後台這一頁。 */
  if(window.__penEdit)return;window.__penEdit=1;
  var AM=location.pathname.match(/^\/admin\/preview\/(\d+)/),AID=AM?AM[1]:'';
  if(window.top!==window.self&&!AID)return;
  if(/^\/admin/.test(location.pathname)&&!AID)return;
  var PATH=location.pathname.replace(/\/$/,'')||'/';
  Promise.resolve({ok:false,json:()=>Promise.resolve({})}).then(function(r){return r.text()}).then(function(t){if(t==='ok')start()}).catch(function(){});
  function start(){
    var st=document.createElement('style');
    st.textContent='.pen_btn{position:fixed;right:18px;bottom:18px;z-index:99999;width:54px;height:54px;border-radius:50%;border:0;background:#f37021;color:#fff;font-size:26px;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.3)}.pen_btn:hover{background:#e2620f}'
    +'.pen_bar{position:fixed;right:18px;bottom:84px;z-index:99999;display:none;align-items:center;gap:8px;background:#263a5c;color:#fff;padding:10px 12px;border-radius:12px;font:14px/1.4 "Microsoft JhengHei","Noto Sans TC",sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.3);max-width:calc(100vw - 36px)}.pen_bar button{border:0;border-radius:8px;padding:8px 14px;font:700 14px inherit;cursor:pointer}.pen_bar .ok{background:#f37021;color:#fff}.pen_bar .no{background:#fff;color:#263a5c}.pen_bar span{min-width:96px}'
    +'html.pen_on [data-pen]{outline:1px dashed rgba(217,80,26,.55);outline-offset:2px;cursor:text}html.pen_on [data-pen]:hover{outline:2px solid #f37021}html.pen_on [data-pen]:focus{outline:3px solid #f37021;box-shadow:0 0 0 6px rgba(217,80,26,.18)}html.pen_on [data-pen].pen_dirty{outline:2px solid #1e7a46}html.pen_on text[data-pen]{cursor:text;text-decoration:underline dotted #f37021;text-underline-offset:4px}html.pen_on text[data-pen]:hover{fill:#f37021}html.pen_on text[data-pen].pen_dirty{text-decoration:underline #1e7a46}';
    document.head.appendChild(st);
    var btn=document.createElement('button');btn.className='pen_btn';btn.type='button';btn.title='編輯這一頁的文字和圖片';btn.textContent='✎';btn.setAttribute('data-penui','1');
    var bar=document.createElement('div');bar.className='pen_bar';bar.setAttribute('data-penui','1');
    bar.innerHTML='<span class="pen_msg">點文字改字、點圖片換圖</span><button class="ok" type="button">儲存</button><button class="no" type="button">取消</button>';
    document.body.appendChild(bar);document.body.appendChild(btn);
    var msg=bar.querySelector('.pen_msg'),items=[],on=false;
    var TAGS={H1:1,H2:1,H3:1,H4:1,H5:1,H6:1,P:1,LI:1,TD:1,TH:1,SPAN:1,SMALL:1,B:1,STRONG:1,EM:1,FIGCAPTION:1,SUMMARY:1,DT:1,DD:1,DIV:1,BLOCKQUOTE:1,text:1};
    var SKIP='nav,header,footer,.site_top,.site_crumbs,.fw_chap,.rel3,.fw_tag,.lvTag,.lvBlk,script,style,[data-penui],.hub_note,.hub_ar,.hub_n,.add_note,.fw_no,[aria-hidden="true"]';
    function norm(s){return (s||'').replace(/\s+/g,' ').trim()}
    function scan(){
      items=[];var cnt={};
      [].forEach.call(document.querySelectorAll('main *'),function(el){
        if(!TAGS[el.tagName]||el.closest(SKIP))return;
        var ok=true,kids=el.children;for(var i=0;i<kids.length;i++){if(!kids[i].matches('br,.hub_note,mark.hl,a'))ok=false}
        if(!ok)return;
        /* 有 .hub_note 的段落：只改前面的字 */
        var tn=[].filter.call(el.childNodes,function(n){return n.nodeType===3&&norm(n.nodeValue)});
        if(tn.length!==1&&!(tn.length>1&&el.querySelector(':scope>br,:scope>mark.hl,:scope>a'))&&!(tn.length===0&&el.querySelector(':scope>mark.hl')))return;
        var t=txt(el);if(!t||t.length>600)return;
        var k=cnt[t]||0;cnt[t]=k+1;
        items.push({el:el,node:tn[0],old:t,idx:k});
      });
    }
    /* 讀出元素文字：<br> 當換行，每行各自去掉多餘空白 */
    function txt(el){var o='';[].forEach.call(el.childNodes,function(n){if(n.nodeType===3)o+=n.nodeValue.replace(/[\r\n]+/g,' ');else if(n.nodeName==='BR')o+='\n';else if(n.nodeType===1&&!n.matches('.hub_note'))o+=(n.nodeName==='DIV'?'\n':'')+n.textContent.replace(/[\r\n]+/g,' ')});return o.split('\n').map(norm).filter(Boolean).join('\n')}
    function count(){return items.filter(function(x){return cur(x)!==x.old}).length}
    function refresh(){var n=count();msg.textContent=n?('已改 '+n+' 處，記得儲存'):'點文字改字、點圖片換圖'}
    function enter(){
      scan();on=true;document.documentElement.classList.add('pen_on');bar.style.display='flex';btn.textContent='✕';
      items.forEach(function(x){
        x.el.setAttribute('data-pen','1');
        if(x.el instanceof SVGElement){x.el.__pc=function(e){if(!on)return;e.stopPropagation();openSvgEdit(x)};x.el.addEventListener('click',x.el.__pc);return}
        /* 用 contenteditable 改整個元素；子節點只有文字（及 .hub_note）時，儲存時只取第一個文字節點 */
        x.el.setAttribute('contenteditable','true');x.el.spellcheck=false;
        x.el.addEventListener('input',x.h=function(){x.el.classList.toggle('pen_dirty',cur(x)!==x.old);refresh()});
      });
      refresh();
    }
    /* 圖形（SVG）裡的字：不能直接輸入，點一下跳出輸入框，改完 Enter 或點別處就算改好 */
    function openSvgEdit(x){
      if(document.querySelector('input.pen_svg_in'))return;
      var r=x.el.getBoundingClientRect(),w=Math.max(180,r.width+40);
      var inp=document.createElement('input');inp.className='pen_svg_in';inp.setAttribute('data-penui','1');inp.type='text';inp.value=cur(x);inp.spellcheck=false;
      inp.style.cssText='position:absolute;z-index:100000;left:'+Math.max(4,r.left+scrollX+r.width/2-w/2)+'px;top:'+(r.top+scrollY+r.height/2-19)+'px;width:'+w+'px;height:38px;box-sizing:border-box;padding:0 10px;font:16px "Microsoft JhengHei","Noto Sans TC",sans-serif;border:2px solid #f37021;border-radius:8px;background:#fff;color:#263a5c;box-shadow:0 6px 20px rgba(0,0,0,.3);text-align:center';
      document.body.appendChild(inp);inp.focus();inp.select();
      inp.addEventListener('input',function(){x.node.nodeValue=inp.value;x.el.classList.toggle('pen_dirty',cur(x)!==x.old);refresh()});
      var done=function(){if(!inp.parentNode)return;inp.remove();x.el.dispatchEvent(new FocusEvent('focusout',{bubbles:true}))};
      inp.addEventListener('blur',done);
      inp.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key==='Escape'){e.preventDefault();e.stopPropagation();if(e.key==='Escape'){inp.value=x.old;x.node.nodeValue=x.old;x.el.classList.remove('pen_dirty');refresh()}done()}},true);
    }
    function cur(x){if(x.el instanceof SVGElement){var n=[].filter.call(x.el.childNodes,function(n){return n.nodeType===3&&norm(n.nodeValue)})[0];return norm(n?n.nodeValue:'')}return txt(x.el)}
    function leave(){
      on=false;document.documentElement.classList.remove('pen_on');bar.style.display='none';btn.textContent='✎';
      items.forEach(function(x){if(x.el.__pc){x.el.removeEventListener('click',x.el.__pc);x.el.__pc=null}x.el.removeAttribute('contenteditable');x.el.removeAttribute('data-pen');x.el.classList.remove('pen_dirty');x.el.removeEventListener('input',x.h)});
    }
    var _enter=enter;
    if(AID){ /* 後台編輯區裡的預覽：自動進入編輯，改完離開那一格就自動存 */
      btn.style.display='none';
      var ps=document.createElement('style');ps.textContent='.fw_hero_full,.fw_hero_split_bg,.fw_hero_strip{max-height:440px!important;overflow:hidden!important}.fw_hero_full img{max-height:440px;object-fit:cover}';document.head.appendChild(ps);
      var tip=document.createElement('div');tip.setAttribute('data-penui','1');tip.style.cssText='position:absolute;z-index:99999;background:#263a5c;color:#fff;font:13px/1.4 sans-serif;padding:5px 10px;border-radius:8px;display:none;pointer-events:none';document.body.appendChild(tip);
      var say=function(el,m,ok){var r=el.getBoundingClientRect();tip.textContent=m;tip.style.background=ok?'#1e7a46':'#b3261e';tip.style.left=Math.max(4,r.left+scrollX)+'px';tip.style.top=Math.max(4,r.top+scrollY-34)+'px';tip.style.display='block';clearTimeout(tip.__t);tip.__t=setTimeout(function(){tip.style.display='none'},2600)};
      document.addEventListener('focusout',async function(e){
        var x=items.filter(function(i){return i.el===e.target})[0];if(!x)return;var nw=cur(x);if(nw===x.old)return;
        try{var r=await fetch('/admin/api/inline',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'id='+AID+'&path=x&old='+encodeURIComponent(x.old)+'&new='+encodeURIComponent(nw)+'&idx='+x.idx});var t=await r.text();
          if(t==='ok'){x.old=nw;x.el.classList.remove('pen_dirty');say(x.el,'已存到後台 ✓',true)}else say(x.el,t.slice(0,60),false)}catch(er){say(x.el,'連不上後台',false)}
      },true);
      /* 文字工具列：字大小、粗體、顏色、對齊（只改這一段文字所在的標籤 style） */
      var tl=document.createElement('div');tl.setAttribute('data-penui','1');tl.style.cssText='position:absolute;z-index:100001;display:none;align-items:center;gap:4px;background:#263a5c;padding:6px 8px;border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,.35);font:600 14px/1 "Microsoft JhengHei",sans-serif;user-select:none';
      var mk=function(h,t,fn,extra){var b=document.createElement('button');b.type='button';b.innerHTML=h;b.title=t;b.style.cssText='border:0;border-radius:6px;min-width:30px;height:28px;padding:0 6px;cursor:pointer;background:#fff;color:#263a5c;font:700 14px/1 sans-serif;'+(extra||'');b.onmousedown=function(e){e.preventDefault()};b.onclick=function(){fn()};tl.appendChild(b);return b};
      var cx=null;
      var saveStyle=async function(){
        if(!cx)return;var x=cx,nw=cur(x);
        try{
          if(nw!==x.old){var r0=await fetch('/admin/api/inline',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'id='+AID+'&path=x&old='+encodeURIComponent(x.old)+'&new='+encodeURIComponent(nw)+'&idx='+x.idx});if((await r0.text())==='ok')x.old=nw}
          var st=x.el.getAttribute('style')||'';
          var r=await fetch('/admin/api/inline',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'id='+AID+'&path=x&old='+encodeURIComponent(x.old)+'&new='+encodeURIComponent(x.old)+'&idx='+x.idx+'&hs=1&style='+encodeURIComponent(st)});
          var t=await r.text();say(x.el,t==='ok'?'樣式已存到後台 ✓':t.slice(0,60),t==='ok');
        }catch(e){say(x.el,'連不上後台',false)}
      };
      var setS=function(k,v){if(!cx)return;if(v===null)cx.el.style.removeProperty(k);else cx.el.style.setProperty(k,v);saveStyle()};
      mk('A－','字小一點',function(){if(!cx)return;var f=parseFloat(getComputedStyle(cx.el).fontSize)||16;setS('font-size',Math.max(10,Math.round(f-2))+'px')});
      mk('A＋','字大一點',function(){if(!cx)return;var f=parseFloat(getComputedStyle(cx.el).fontSize)||16;setS('font-size',Math.min(96,Math.round(f+2))+'px')});
      mk('<b>B</b>','粗體／取消粗體',function(){if(!cx)return;var w=parseInt(getComputedStyle(cx.el).fontWeight)||400;setS('font-weight',w>=600?'400':'700')});
      [['#263a5c','深藍'],['#f37021','品牌橘'],['#1e7a46','綠'],['#b3261e','紅'],['#5b6a82','灰'],['#ffffff','白']].forEach(function(c){mk('','顏色：'+c[1],function(){setS('color',c[0])},'min-width:22px;width:22px;height:22px;padding:0;border-radius:50%;background:'+c[0]+';border:2px solid #fff')});
      mk('清除','恢復預設（清掉大小、粗細、顏色、對齊）',function(){if(!cx)return;['font-size','font-weight','color','text-align'].forEach(function(k){cx.el.style.removeProperty(k)});saveStyle()},'font-size:12px');
      [['左','left'],['中','center'],['右','right']].forEach(function(a){mk(a[0],'靠'+a[0]+'對齊',function(){setS('text-align',a[1])},'font-size:12px')});
      document.body.appendChild(tl);
      document.addEventListener('focusin',function(e){var x=items.filter(function(i){return i.el===e.target})[0];if(!x)return;cx=x;var r=x.el.getBoundingClientRect();tl.style.display='flex';tl.style.left=Math.max(4,Math.min(r.left+scrollX,document.documentElement.clientWidth-420))+'px';tl.style.top=Math.max(4,r.top+scrollY-46)+'px'},true);
      document.addEventListener('mousedown',function(e){if(!e.target.closest||(!e.target.closest('[data-pen]')&&!e.target.closest('[data-penui]')))tl.style.display='none'},true);
      var go=function(){enter();bar.style.display='none'};
      if(document.readyState==='complete')setTimeout(go,1200);else window.addEventListener('load',function(){setTimeout(go,1200)});
    }
    /* 換圖（後台預覽與前台筆模式都能用） */
    var sayI=function(el,m,ok){if(AID&&typeof say==='function')say(el,m,ok);else{msg.textContent=m;setTimeout(refresh,3000)}};
      /* 換圖：點圖片 → 搜尋圖庫（或貼網址）→ 換掉 */
      var pk=document.createElement('div');pk.setAttribute('data-penui','1');pk.style.cssText='position:absolute;z-index:100000;width:560px;max-width:calc(100% - 16px);background:#fff;border:2px solid #f37021;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.35);padding:12px;display:none;font:14px/1.4 "Microsoft JhengHei",sans-serif;color:#263a5c';
      pk.innerHTML='<div style="display:flex;gap:8px;margin-bottom:8px"><input class="pq" placeholder="搜尋圖庫檔名，例如：會議室、ERP、Hero" style="flex:1;padding:8px;border:1px solid #ccd;border-radius:8px"><button class="px" type="button" style="border:0;background:#eee;border-radius:8px;padding:0 12px;cursor:pointer">關閉</button></div><div style="display:flex;gap:8px;margin-bottom:8px"><input class="pu" placeholder="或貼上圖片網址（/assets/... 或 https://...）" style="flex:1;padding:8px;border:1px solid #ccd;border-radius:8px"><button class="pg" type="button" style="border:0;background:#f37021;color:#fff;border-radius:8px;padding:0 14px;cursor:pointer;font-weight:700">用這個網址</button></div><div style="display:flex;gap:8px;align-items:center;margin-bottom:8px"><label class="pf" style="border:0;background:#263a5c;color:#fff;border-radius:8px;padding:8px 14px;cursor:pointer;font-weight:700">⬆ 從電腦上傳新圖<input class="pfi" type="file" accept="image/*" style="display:none"></label><input class="pn" placeholder="英文檔名（選填），例如 erp-flow-order" style="flex:1;padding:8px;border:1px solid #ccd;border-radius:8px"></div><div class="pr" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;max-height:300px;overflow:auto"></div><div class="pm" style="margin-top:6px;font-size:12px;color:#667"></div>';
      document.body.appendChild(pk);
      var pimg=null,pidx=0,pold='';
      var pr=pk.querySelector('.pr'),pm=pk.querySelector('.pm'),pq=pk.querySelector('.pq'),ptm=0;
      var apply=async function(nw){
        if(!pimg)return;pm.textContent='儲存中…';
        try{var r=await fetch('/admin/api/img',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:(AID?'id='+AID:'path='+encodeURIComponent(PATH))+'&old='+encodeURIComponent(pold)+'&new='+encodeURIComponent(nw)+'&idx='+pidx});var t=await r.text();
          if(t==='ok'){pimg.setAttribute('src',nw);pimg.removeAttribute('srcset');pk.style.display='none';sayI(pimg,'圖片已換並存到後台 ✓',true)}else pm.textContent=t.slice(0,80)}catch(e){pm.textContent='連不上後台'}
      };
      var load=async function(){
        try{var r=await fetch('/admin/api/images?q='+encodeURIComponent(pq.value),{credentials:'same-origin'});var j=await r.json();pr.innerHTML='';
          j.items.forEach(function(u){var b=document.createElement('button');b.type='button';b.style.cssText='border:1px solid #dde;border-radius:8px;background:#f6f7f9;padding:0;cursor:pointer;overflow:hidden;height:74px';b.title=decodeURIComponent(u.split('/').pop());var i=document.createElement('img');i.src=u;i.loading='lazy';i.style.cssText='width:100%;height:100%;object-fit:cover';i.setAttribute('data-penui','1');b.appendChild(i);b.onclick=function(){apply(u)};pr.appendChild(b)});
          pm.textContent=j.n?('顯示 '+j.n+' 張（最多 48 張，輸入關鍵字縮小範圍）'):'沒有符合的圖'}catch(e){pm.textContent='讀不到圖庫'}
      };
      var pfi=pk.querySelector('.pfi');
      pfi.addEventListener('change',function(){
        var f=pfi.files&&pfi.files[0];if(!f)return;pm.textContent='處理圖片中…';
        var done=function(data){
          var nm=pk.querySelector('.pn').value.trim()||f.name.replace(/\.[^.]+$/,'');
          fetch('/admin/api/upimg',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'name='+encodeURIComponent(nm)+'&data='+encodeURIComponent(data)}).then(function(r){return r.text()}).then(function(t){if(t.slice(0,3)==='ok '){pm.textContent='已上傳，換上中…';apply(t.slice(3))}else pm.textContent=t.slice(0,80)}).catch(function(){pm.textContent='上傳失敗，連不上後台'});
          pfi.value='';
        };
        if(/svg|gif/.test(f.type)){var fr=new FileReader();fr.onload=function(){done(fr.result)};fr.readAsDataURL(f);return}
        var u=URL.createObjectURL(f),im=new Image();
        im.onload=function(){var w=im.naturalWidth,h=im.naturalHeight,k=Math.min(1,1920/w);var c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);done(c.toDataURL('image/webp',0.86))};
        im.onerror=function(){pm.textContent='讀不到這個檔案'};im.src=u;
      });
      pq.addEventListener('input',function(){clearTimeout(ptm);ptm=setTimeout(load,250)});
      pk.querySelector('.px').onclick=function(){pk.style.display='none'};
      pk.querySelector('.pg').onclick=function(){var v=pk.querySelector('.pu').value.trim();if(v)apply(v)};
      var is=document.createElement('style');is.textContent=(AID?'':'html.pen_on ')+'main img:not([data-penui]){cursor:pointer}'+(AID?'':'html.pen_on ')+'main img:not([data-penui]):hover{outline:3px solid #f37021;outline-offset:-3px}';document.head.appendChild(is);
      document.addEventListener('click',function(e){
        if(!AID&&!on)return;var im=e.target.closest&&e.target.closest('img');if(!im||im.closest('[data-penui]')||!im.closest('main')||!im.getAttribute('src'))return;
        e.preventDefault();e.stopPropagation();
        pimg=im;pold=im.getAttribute('src');var same=[].filter.call(document.querySelectorAll('main img'),function(x){return x.getAttribute('src')===pold});pidx=same.indexOf(im);
        var r=im.getBoundingClientRect();pk.style.left=Math.max(8,Math.min(r.left+scrollX,document.documentElement.clientWidth-580))+'px';pk.style.top=Math.max(8,r.top+scrollY+8)+'px';pk.style.display='block';pk.querySelector('.pu').value='';pq.value='';load();
      },true);
    btn.addEventListener('click',function(){on?leave():enter()});
    bar.querySelector('.no').addEventListener('click',function(){
      if(count()&&!confirm('有改過但還沒儲存，確定放掉？'))return;
      location.reload();
    });
    bar.querySelector('.ok').addEventListener('click',async function(){
      var dirty=items.filter(function(x){return cur(x)!==x.old});if(!dirty.length){msg.textContent='沒有改動';return}
      msg.textContent='儲存中…';var okn=0,err='';
      for(var i=0;i<dirty.length;i++){
        var x=dirty[i],nw=cur(x);
        try{
          var r=await fetch('/admin/api/inline',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'path='+encodeURIComponent(PATH)+'&old='+encodeURIComponent(x.old)+'&new='+encodeURIComponent(nw)+'&idx='+x.idx});
          var t=await r.text();
          if(t==='ok'){okn++;x.old=nw;x.el.classList.remove('pen_dirty')}else{err=t.slice(0,80);break}
        }catch(e){err='連不上後台';break}
      }
      msg.textContent=err?('有 '+(dirty.length-okn)+' 處沒存成：'+err):('已存 '+okn+' 處到後台');
    });
    /* 前台筆模式的文字工具列：字大小、粗體、斜體、底線、顏色、對齊（套用在整段，按下就存到後台） */
    if(!AID){
      var ft=document.createElement('div');ft.setAttribute('data-penui','1');ft.style.cssText='position:absolute;z-index:100001;display:none;align-items:center;gap:4px;row-gap:6px;flex-wrap:wrap;white-space:nowrap;background:#263a5c;padding:6px 8px;border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,.35);font:600 14px/1 "Microsoft JhengHei",sans-serif;user-select:none';
      var fx=null;
      var fb=function(h,t,fn,extra){var b=document.createElement('button');b.type='button';b.innerHTML=h;b.title=t;b.style.cssText='border:0;border-radius:6px;min-width:30px;height:28px;padding:0 6px;cursor:pointer;background:#fff;color:#263a5c;font:700 14px/1 sans-serif;'+(extra||'');b.onmousedown=function(e){e.preventDefault()};b.onclick=function(){fn()};ft.appendChild(b);return b};
      var sep=function(){var i=document.createElement('i');i.style.cssText='width:1px;height:20px;background:rgba(255,255,255,.3);margin:0 2px';ft.appendChild(i)};
      var post=function(b){return fetch('/admin/api/inline',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'path='+encodeURIComponent(PATH)+'&'+b}).then(function(r){return r.text()})};
      var fsave=async function(){
        if(!fx)return;var x=fx,nw=cur(x);
        try{
          if(nw!==x.old){var t0=await post('old='+encodeURIComponent(x.old)+'&new='+encodeURIComponent(nw)+'&idx='+x.idx);if(t0==='ok'){x.old=nw;x.el.classList.remove('pen_dirty')}else{msg.textContent=t0.slice(0,60);return}}
          var t=await post('old='+encodeURIComponent(x.old)+'&new='+encodeURIComponent(x.old)+'&idx='+x.idx+'&hs=1&style='+encodeURIComponent(x.el.getAttribute('style')||''));
          msg.textContent=t==='ok'?'樣式已存到後台 ✓':t.slice(0,60);setTimeout(refresh,2500);
        }catch(e){msg.textContent='連不上後台'}
      };
      var fs=function(k,v){if(!fx)return;if(v===null)fx.el.style.removeProperty(k);else fx.el.style.setProperty(k,v);fsave()};
      var cs=function(k){return fx?getComputedStyle(fx.el)[k]:''};
      fb('A－','字小一點',function(){var f=parseFloat(cs('fontSize'))||16;fs('font-size',Math.max(10,Math.round(f-2))+'px')});
      fb('A＋','字大一點',function(){var f=parseFloat(cs('fontSize'))||16;fs('font-size',Math.min(96,Math.round(f+2))+'px')});
      sep();
      fb('<b>B</b>','粗體／取消粗體',function(){fs('font-weight',(parseInt(cs('fontWeight'))||400)>=600?'400':'700')});
      fb('<i style="font-family:serif">I</i>','斜體／取消斜體',function(){fs('font-style',cs('fontStyle')==='italic'?'normal':'italic')});
      fb('<u>U</u>','底線／取消底線',function(){fs('text-decoration',/underline/.test(cs('textDecorationLine'))?'none':'underline')});
      /* 插入連結：先反白要加連結的字，再按這顆 */
      var lk=document.createElement('div');lk.setAttribute('data-penui','1');lk.style.cssText='position:absolute;z-index:100002;display:none;gap:6px;align-items:center;background:#fff;border:2px solid #f37021;border-radius:10px;padding:8px;box-shadow:0 8px 24px rgba(0,0,0,.3);font:14px "Microsoft JhengHei",sans-serif';
      lk.innerHTML='<input class="lk_u" placeholder="網址，例如 /about/corp/history 或 https://..." style="width:320px;padding:7px 9px;border:1px solid #ccd;border-radius:8px"><button class="lk_ok" type="button" style="border:0;border-radius:8px;padding:7px 12px;background:#f37021;color:#fff;font-weight:700;cursor:pointer">加上連結</button><button class="lk_no" type="button" style="border:0;border-radius:8px;padding:7px 10px;background:#eee;cursor:pointer">取消</button>';
      document.body.appendChild(lk);
      var lkR=null,lkX=null,lkSel='',lkOcc=0;
      fb('<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#263a5c" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>','插入連結（先反白要加連結的字）',function(){
        var sl=window.getSelection();if(!fx||!sl.rangeCount||sl.isCollapsed){msg.textContent='先用滑鼠反白要加連結的字，再按連結';return}
        var rg=sl.getRangeAt(0);if(!fx.el.contains(rg.commonAncestorContainer)){msg.textContent='反白的字要在同一段裡';return}
        lkSel=norm(sl.toString());if(!lkSel){msg.textContent='先反白要加連結的字';return}
        var pre=document.createRange();pre.setStart(fx.el,0);pre.setEnd(rg.startContainer,rg.startOffset);
        var pt=norm(pre.toString()),n=0,i=-1;while((i=pt.indexOf(lkSel,i+1))>=0)n++;lkOcc=n;
        lkR=rg.cloneRange();lkX=fx;
        var r=rg.getBoundingClientRect();lk.style.left=Math.max(4,Math.min(r.left+scrollX,document.documentElement.clientWidth-500))+'px';lk.style.top=(r.bottom+scrollY+8)+'px';lk.style.display='flex';
        var u=lk.querySelector('.lk_u');u.value='';setTimeout(function(){u.focus()},0);
      },'display:inline-flex;align-items:center;justify-content:center');
      lk.querySelector('.lk_no').onclick=function(){lk.style.display='none'};
      lk.querySelector('.lk_u').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();e.stopPropagation();lk.querySelector('.lk_ok').click()}if(e.key==='Escape')lk.style.display='none'},true);
      lk.querySelector('.lk_ok').onclick=async function(){
        var x=lkX,href=lk.querySelector('.lk_u').value.trim();if(!x||!href)return;
        try{
          var nw=cur(x);if(nw!==x.old){var t0=await post('old='+encodeURIComponent(x.old)+'&new='+encodeURIComponent(nw)+'&idx='+x.idx);if(t0!=='ok'){msg.textContent=t0.slice(0,60);return}x.old=nw;x.el.classList.remove('pen_dirty')}
          var r=await fetch('/admin/api/link',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'path='+encodeURIComponent(PATH)+'&old='+encodeURIComponent(x.old)+'&idx='+x.idx+'&sel='+encodeURIComponent(lkSel)+'&occ='+lkOcc+'&href='+encodeURIComponent(href)});
          var t=await r.text();
          if(t==='ok'){try{var a=document.createElement('a');a.href=href;lkR.surroundContents(a)}catch(e){}lk.style.display='none';msg.textContent='連結已存到後台 ✓（重新整理後就能點）'}
          else msg.textContent=t.slice(0,80);
        }catch(e){msg.textContent='連不上後台'}
      };
      /* 螢光標註：先反白重點文字，再按其中一種樣式 */
      var hlColor='';
      var doMark=async function(cls){
        var sl=window.getSelection();if(!fx||!sl.rangeCount||sl.isCollapsed){msg.textContent='先用滑鼠反白要標註的字，再按螢光筆';return}
        var rg=sl.getRangeAt(0);if(!fx.el.contains(rg.commonAncestorContainer)){msg.textContent='反白的字要在同一段裡';return}
        var sel=norm(sl.toString());if(!sel){msg.textContent='先反白要標註的字';return}
        var pre=document.createRange();pre.setStart(fx.el,0);pre.setEnd(rg.startContainer,rg.startOffset);
        var pt=norm(pre.toString()),n=0,i=-1;while((i=pt.indexOf(sel,i+1))>=0)n++;
        var x=fx,keep=rg.cloneRange();
        try{
          var nw=cur(x);if(nw!==x.old){var t0=await post('old='+encodeURIComponent(x.old)+'&new='+encodeURIComponent(nw)+'&idx='+x.idx);if(t0!=='ok'){msg.textContent=t0.slice(0,60);return}x.old=nw;x.el.classList.remove('pen_dirty')}
          var r=await fetch('/admin/api/link',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'kind='+(cls==='unmark'?'unmark':'mark')+'&cls='+cls+'&color='+encodeURIComponent(hlColor)+'&path='+encodeURIComponent(PATH)+'&old='+encodeURIComponent(x.old)+'&idx='+x.idx+'&sel='+encodeURIComponent(sel)+'&occ='+n});
          var t=await r.text();
          if(t==='ok'){try{var pm=keep.commonAncestorContainer;pm=pm.nodeType===3?pm.parentNode:pm;if(pm.matches&&pm.matches('mark.hl')&&norm(pm.textContent)===sel){if(cls==='unmark'){pm.replaceWith(document.createTextNode(pm.textContent))}else{pm.className='hl '+cls;if(hlColor)pm.style.setProperty('--hlc',hlColor);else pm.style.removeProperty('--hlc')}}else if(cls!=='unmark'){var m=document.createElement('mark');m.className='hl '+cls;if(hlColor)m.style.setProperty('--hlc',hlColor);keep.surroundContents(m)}}catch(e){}sl.removeAllRanges();msg.textContent=cls==='unmark'?'已取消標註 ✓':'標註已存到後台 ✓'}
          else msg.textContent=t.slice(0,80);
        }catch(e){msg.textContent='連不上後台'}
      };
      var hlBtns=[];[['hl_y','螢光黃（字的下半部）'],['hl_o','淡橘底色'],['hl_u','橘色粗底線'],['hl_p','簽字筆手繪底線'],['hl_b','螢光筆刷（黃色手刷感）']].forEach(function(h){hlBtns.push(fb('<mark class="hl '+h[0]+'" style="color:#263a5c">重點</mark>','螢光標註：'+h[1]+'（先反白要標註的字）',function(){doMark(h[0])},'font-size:12px;padding:0 6px'))});
      document.addEventListener('mousedown',function(e){if(lk.style.display==='flex'&&!lk.contains(e.target)&&!(e.target.closest&&e.target.closest('[data-penui]')))lk.style.display='none'},true);
      sep();
      [['#263a5c','深藍'],['#f37021','品牌橘'],['#1e7a46','綠'],['#b3261e','紅'],['#5b6a82','灰'],['#111111','黑'],['#ffffff','白']].forEach(function(c){fb('','顏色：'+c[1],function(){fs('color',c[0])},'min-width:22px;width:22px;height:22px;padding:0;border-radius:50%;background:'+c[0]+';border:2px solid #fff')});
      /* 更多顏色：點彩色圓圈打開調色盤，可選任何顏色 */
      var cp=document.createElement('label');cp.title='更多顏色（任選）';cp.setAttribute('data-penui','1');cp.style.cssText='position:relative;width:22px;height:22px;border-radius:50%;border:2px solid #fff;cursor:pointer;background:conic-gradient(red,#ff0,lime,cyan,blue,#f0f,red);flex:none';
      var ci=document.createElement('input');ci.type='color';ci.setAttribute('data-penui','1');ci.style.cssText='position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer;border:0;padding:0';
      cp.onmousedown=function(e){e.stopPropagation()};
      ci.addEventListener('change',function(){fs('color',ci.value)});
      cp.appendChild(ci);ft.appendChild(cp);
      sep();
      var AL=function(n){var l=n==='left'?[[3,3,18],[3,8,12],[3,13,18],[3,18,12]]:n==='center'?[[3,3,18],[6,8,12],[3,13,18],[6,18,12]]:[[3,3,18],[9,8,12],[3,13,18],[9,18,12]];return '<svg width="18" height="18" viewBox="0 0 24 22" fill="none" stroke="#263a5c" stroke-width="2.4" stroke-linecap="round">'+l.map(function(v){return '<line x1="'+v[0]+'" y1="'+v[1]+'" x2="'+(v[0]+v[2])+'" y2="'+v[1]+'"/>'}).join('')+'</svg>'};
      [['靠左對齊','left'],['置中對齊','center'],['靠右對齊','right']].forEach(function(a){fb(AL(a[1]),a[0],function(){fs('text-align',a[1])},'display:inline-flex;align-items:center;justify-content:center')});
      fb('清除','恢復預設樣式',function(){if(!fx)return;['font-size','font-weight','font-style','text-decoration','color','text-align'].forEach(function(k){fx.el.style.removeProperty(k)});fsave()},'font-size:12px');
      (function(){var w=document.createElement('label');w.title='螢光筆顏色（先選顏色，再按樣式）';w.setAttribute('data-penui','1');w.style.cssText='position:relative;display:inline-flex;align-items:center;gap:4px;color:#fff;font-size:12px;cursor:pointer;flex:none';var dot=document.createElement('span');dot.style.cssText='width:22px;height:22px;border-radius:50%;border:2px solid #fff;background:conic-gradient(red,#ff0,lime,cyan,blue,#f0f,red)';var ip=document.createElement('input');ip.type='color';ip.value='#ffe600';ip.setAttribute('data-penui','1');ip.style.cssText='position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer;border:0;padding:0';w.onmousedown=function(e){e.stopPropagation()};ip.addEventListener('input',function(){hlColor=ip.value;dot.style.background=ip.value;msg.textContent='螢光筆顏色：'+ip.value+'，再按一種樣式'});w.appendChild(dot);w.appendChild(ip);var rs=document.createElement('button');rs.type='button';rs.textContent='預設色';rs.title='螢光筆用原本的顏色';rs.style.cssText='border:0;border-radius:6px;height:24px;padding:0 6px;cursor:pointer;background:#fff;color:#263a5c;font:700 11px/1 sans-serif';rs.onmousedown=function(e){e.preventDefault()};rs.onclick=function(){hlColor='';dot.style.background='conic-gradient(red,#ff0,lime,cyan,blue,#f0f,red)';msg.textContent='螢光筆改回預設顏色'};hlBtns.push(w);hlBtns.push(rs)})();hlBtns.push(fb('取消標註','取消螢光標註（剛好反白已標註的字）',function(){doMark('unmark')},'font-size:12px'));var hlRow=document.createElement('div');hlRow.style.cssText='flex-basis:100%;height:0';ft.appendChild(hlRow);var hlLab=document.createElement('span');hlLab.textContent='螢光筆';hlLab.style.cssText='color:#fff;font-size:12px;margin-right:2px';ft.appendChild(hlLab);hlBtns.forEach(function(b){ft.appendChild(b)});
      document.body.appendChild(ft);
      document.addEventListener('focusin',function(e){if(!on)return;var x=items.filter(function(i){return i.el===e.target})[0];if(!x||x.el instanceof SVGElement)return;fx=x;var r=x.el.getBoundingClientRect();ft.style.display='flex';ft.style.left=Math.max(4,Math.min(r.left+scrollX,document.documentElement.clientWidth-580))+'px';ft.style.top=Math.max(4,r.top+scrollY-(ft.offsetHeight||40)-8)+'px'},true);
      document.addEventListener('mousedown',function(e){if(!on||!e.target.closest||(!e.target.closest('[data-pen]')&&!e.target.closest('[data-penui]')))ft.style.display='none'},true);
      btn.addEventListener('click',function(){setTimeout(function(){if(!on)ft.style.display='none'},0)});
    }
    /* 編輯時，連結不要跳走；Enter 換行（存成 <br>） */
    document.addEventListener('click',function(e){if(on&&e.target.closest&&e.target.closest('a')&&!e.target.closest('[data-penui]'))e.preventDefault()},true);
    document.addEventListener('keydown',function(e){if(on&&e.key==='Enter'&&e.target.getAttribute&&e.target.getAttribute('contenteditable')){e.preventDefault();if(!document.execCommand('insertLineBreak'))document.execCommand('insertHTML',false,'<br>')}},true);
  }
})();

/* 待確認標記：{待確認…} 用深紅底色標出（不改 DOM，上線前可一眼檢查） */
(function(){
  try{
    if(!window.CSS||!CSS.highlights||typeof Highlight==='undefined')return;
    var st=document.createElement('style');
    st.textContent='::highlight(tbd){color:#9b0018;background-color:#ffd9de;text-decoration:underline wavy #9b0018}';
    document.head.appendChild(st);
    var re=/\{待確認[^}]*\}/g;
    function run(){
      var h=new Highlight(),n=0,root=document.querySelector('main')||document.body;
      var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),t;
      while((t=w.nextNode())){
        var p=t.parentNode&&t.parentNode.nodeName;if(p==='SCRIPT'||p==='STYLE')continue;
        var s=t.nodeValue,m;re.lastIndex=0;
        while((m=re.exec(s))){var r=document.createRange();r.setStart(t,m.index);r.setEnd(t,m.index+m[0].length);h.add(r);n++;}
      }
      CSS.highlights.set('tbd',h);window.__tbdCount=n;
    }
    if(document.readyState!=='loading')run();else document.addEventListener('DOMContentLoaded',run);
    window.addEventListener('load',function(){setTimeout(run,600)});
  }catch(e){}
})();

/* P029：訪客路徑紀錄（track.js），全站載入 */
;(function(){if(window.__qktrack)return;window.__qktrack=1;var s=document.createElement('script');s.src='/assets/track.js?v=20261218b';s.async=true;document.head.appendChild(s)})();

/* 網站小圖示（本機預覽用；上傳時 HTML 會直接寫入） */
;(function(){if(document.querySelector('link[rel~="icon"][href*="favicon"]'))return;var l=document.createElement('link');l.rel='icon';l.href='/assets/img/favicon-32.png';document.head.appendChild(l)})();

/* 2026-12-18：全站浮動按鈕（左下聯絡、右下回到頂端） */
;(function(){if(window.__qkfloatL)return;window.__qkfloatL=1;var s=document.createElement('script');s.src='/assets/float.js?v=20261218h';s.async=true;document.head.appendChild(s)})();

/* 麵包屑樣式（2026/12/19 JOE 選第 2 種）：箭頭分隔、目前頁品牌橘、首頁改房子圖示 */
(function(){
  if(window.__crumbStyle)return;window.__crumbStyle=1;
  var HOUSE='<svg class="crumb_home" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>';
  var st=document.createElement('style');
  st.textContent='.site_crumbs li+li::before{content:"\\203A"!important;font-size:1.15em;line-height:1;margin-right:6px;opacity:.75}'+
  '.site_crumbs ol{align-items:center}.site_crumbs li{display:inline-flex;align-items:center}'+
  '.crumb_home{display:block;width:16px;height:16px}.crumb_sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}'+
  '.site_crumbs li.crumb_cur,.site_crumbs li.crumb_cur a{color:#F37021!important;font-weight:700}'+
  '.site_crumbs.crumb_dark li.crumb_cur,.site_crumbs.crumb_dark li.crumb_cur a{color:#FFB37A!important}'+
  '.site_crumbs li:not(.crumb_cur) a{text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px}.site_crumbs li.crumb_cur{font-size:1.1em}.site_crumbs li.crumb_cur a{text-decoration:none;pointer-events:none;cursor:default}'+
  '.crumb_fix .cf_in a:first-of-type{display:inline-flex;align-items:center}.crumb_fix .cf_in>:last-child{color:#F37021!important;font-weight:700}';
  document.head.appendChild(st);
  function lum(c){var m=c.match(/\d+(\.\d+)?/g);if(!m)return 0;return(0.299*m[0]+0.587*m[1]+0.114*m[2])/255;}
  function homeIcon(a){if(!a||a.querySelector('.crumb_home'))return;var t=a.textContent.trim()||'首頁';a.innerHTML=HOUSE+'<span class="crumb_sr">'+t+'</span>';a.setAttribute('aria-label',t);a.title=t;}
  function run(){
    document.querySelectorAll('nav.site_crumbs').forEach(function(nav){
      var lis=nav.querySelectorAll('li');if(!lis.length)return;
      var last=lis[lis.length-1];last.classList.add('crumb_cur');
      if(lum(getComputedStyle(lis[0]).color)>0.6)nav.classList.add('crumb_dark');
      var a=lis[0].querySelector('a');if(a&&a.getAttribute('href')==='/')homeIcon(a);
    });
    var f=document.querySelector('.crumb_fix .cf_in');if(f){var fa=f.querySelector('a');if(fa&&fa.getAttribute('href')==='/')homeIcon(fa);}
  }
  function go(){run();setTimeout(run,0);setTimeout(run,600);}
  if(document.readyState!=='loading')go();else document.addEventListener('DOMContentLoaded',go);
})();

/* 2026/12/19 JOE：/quick-erp 是第二層總覽，但要保留舊官網 ERP 功能介紹，總覽清單下方照常顯示內文段落 */
(function(){
  var SHOW=['/quick-erp','/cloudapp','/prod/tdh'];
  if(SHOW.indexOf(location.pathname.replace(/\/$/,''))<0)return;
  document.documentElement.classList.add('pg_showall');
  var st=document.createElement('style');
  st.textContent='html.pg_hub.pg_showall .fw_content>section:not(.hub){display:block!important}html.pg_showall .fw_content>section.hub{display:block!important;margin-top:56px!important}html.pg_showall .fw_content>section.fw_frame:not(.hub){max-width:1100px;margin-left:auto!important;margin-right:auto!important;padding-left:20px;padding-right:20px;box-sizing:border-box}';
  document.head.appendChild(st);
  function mv(){var fc=document.querySelector('.fw_content'),hub=fc&&fc.querySelector(':scope>section.hub');if(!hub||hub.dataset.moved)return;var secs=fc.querySelectorAll(':scope>section.fw_frame:not(.hub)');var last=secs[secs.length-1];if(!last)return;fc.insertBefore(hub,last);hub.dataset.moved=1;}
  if(document.readyState!=='loading'){mv();setTimeout(mv,300);}else document.addEventListener('DOMContentLoaded',function(){mv();setTimeout(mv,300);});
})();
/* 卡片排版平衡：避免最後一排只剩一張（3+1 → 2×2、3+3+1 → 4+3；最後一排只剩一張就拉滿整排） */
(function(){
  var OK=/^(DIV|FIGURE|A|LI|ARTICLE|SECTION)$/;
  function vis(k){if(!OK.test(k.tagName))return false;var cs=getComputedStyle(k);return cs.display!=='none'&&cs.position!=='absolute'&&cs.position!=='fixed';}
  function run(){
    var m=document.querySelector('main')||document.body;
    [].forEach.call(m.querySelectorAll('[data-bal]'),function(e){e.style.removeProperty('grid-template-columns');e.removeAttribute('data-bal');});
    [].forEach.call(m.querySelectorAll('[data-bal-last]'),function(l){l.style.removeProperty('grid-column');l.removeAttribute('data-bal-last');});
    [].forEach.call(m.querySelectorAll('div,ul,ol,section'),function(e){
      if(e.closest('nav,header,footer,.site_toc,.site_crumbs'))return;
      var cs=getComputedStyle(e);if(cs.display!=='grid')return;
      var cols=cs.gridTemplateColumns.split(' ').filter(Boolean).length;if(cols<2)return;
      var all=[].filter.call(e.children,function(k){return !/^(STYLE|SCRIPT)$/.test(k.tagName)&&getComputedStyle(k).display!=='none';});
      var ks=all.filter(vis),n=ks.length;if(n<3||n!==all.length)return;
      var spans=ks.some(function(k){var s=getComputedStyle(k);return /span\s*[2-9]/.test(s.gridColumnStart+' '+s.gridColumnEnd);});
      if(!spans&&cols>=3&&n>cols&&n%cols===1){
        var w=e.clientWidth,best=0,cand=n===4?[2]:[cols+1,cols-1];
        cand.forEach(function(c){if(best||c<2)return;if(c>cols&&w/c<200)return;if(n%c!==1)best=c;});
        if(best){e.style.setProperty('grid-template-columns','repeat('+best+',minmax(0,1fr))','important');e.setAttribute('data-bal','c');}
      }
      var ec=e.dataset.bal==='c'?getComputedStyle(e).gridTemplateColumns.split(' ').filter(Boolean).length:cols;
      if(!spans&&ec>=3&&ec<=4&&n>ec&&n%ec>=2){
        var r=n%ec,L=ec*r;e.style.setProperty('grid-template-columns','repeat('+L+',minmax(0,1fr))','important');e.setAttribute('data-bal','c');
        ks.forEach(function(k,i){k.style.setProperty('grid-column','span '+(i>=n-r?ec:r),'important');k.setAttribute('data-bal-last','1');});
        return;
      }
      if(spans)return;
      var l=ks[n-1],p=ks[n-2],lr=l.getBoundingClientRect(),pr=p.getBoundingClientRect();
      if(lr.top>pr.top+4&&lr.width<e.clientWidth*0.9){l.style.setProperty('grid-column','1 / -1','important');l.setAttribute('data-bal-last','1');if(!e.dataset.bal)e.setAttribute('data-bal','l');}
    });
  }
  var t;function later(){clearTimeout(t);t=setTimeout(run,150);}
  if(document.readyState!=='loading')run();else document.addEventListener('DOMContentLoaded',run);
  window.addEventListener('load',function(){run();setTimeout(run,800);});
  window.addEventListener('resize',later);
})();
/* 手機版：寬卡片不再橫跨兩欄（避免左右超出） */
(function(){var st=document.createElement('style');st.textContent='.mc_grid{align-items:stretch!important}.mc_grid.mc_two{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:16px!important;margin:14px 0 0}.mc_grid .mc_card ul{list-style:none!important}.mc_grid .mc_card li{position:relative;padding-left:24px!important;font-size:16px;line-height:1.55;color:#2f3b52}.mc_grid .mc_card ul.mc_in li::before{content:"✓";position:absolute;left:2px;font-weight:800}.mc_grid .mc_card ul.mc_add li::before{content:"＋";position:absolute;left:0;font-weight:800}@media(max-width:700px){.mc_grid.mc_two{grid-template-columns:1fr!important}}.fw_content>section.fw_modcmp{margin-bottom:56px!important}.fw_modcmp .mc_more{margin-top:10px!important;margin-bottom:0!important}.mc_grid .mc_card{--mc:#23a58f;border:2px solid var(--mc)!important;border-radius:14px!important;padding:0!important;overflow:hidden;display:flex!important;flex-direction:column;background:#fff!important;box-shadow:0 4px 14px rgba(38,58,92,.06)}.mc_grid .mc_card:has(.mc_add){--mc:#3b8fd9}.mc_grid .mc_card>ul>li::before,.mc_grid .mc_card>ul>li::marker{color:var(--mc)!important}.mc_grid .mc_card>ul.mc_in>li,.mc_grid .mc_card>ul.mc_add>li{--c:var(--mc)}.mc_grid .mc_card>.mc_lab{margin:0!important;padding:13px 20px!important;background:var(--mc)!important;color:#fff!important;font-weight:700!important;font-size:16.5px!important;line-height:1.4!important;border:0!important}.mc_grid .mc_card>ul{padding:12px 22px 18px!important;margin:0!important;flex:1}.mc_grid .mc_card>ul>li{padding-top:10px!important;padding-bottom:10px!important;border-bottom:1.5px dashed #9fb0c6!important}.mc_grid .mc_card>ul>li:last-child{border-bottom:0!important}.fw_vflow.vf_h{display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr));gap:16px;padding:0!important;list-style:none}.fw_vflow.vf_h>li{display:flex!important;flex-direction:column;gap:8px;border:1.5px solid #e3e7ee!important;border-radius:14px;padding:16px 14px!important;position:relative;background:#fff;margin:0!important;min-height:0!important}.fw_vflow.vf_h>li::before{display:none!important}.fw_vflow.vf_h>li:not(:last-child)::after{content:"→";position:absolute;right:-15px;top:22px;color:#f37021;font-weight:700;font-size:18px;width:14px;text-align:center}.fw_vflow.vf_h .fw_vf_no{align-self:flex-start!important;margin:0!important;width:34px!important;height:34px!important;border-radius:50%;background:#f37021!important;color:#fff!important;font-size:15px!important;font-weight:700!important;line-height:34px!important;text-align:center;-webkit-text-stroke:0!important;flex:none!important;position:static!important}.fw_vflow.vf_h>li>div{display:flex;flex-direction:column;gap:6px;flex:1;padding:0!important}.fw_vflow.vf_h .fw_role{align-self:flex-start;margin:0!important}.fw_vflow.vf_h>li>div{align-items:flex-start;text-align:left}.fw_vflow.vf_h h3{font-size:17px!important;margin:0!important}.fw_vflow.vf_h p{font-size:14px!important;line-height:1.65!important;margin:0!important}.fw_vflow.vf_h .fw_vf_out{border-top:1px dashed #dfe4ea!important;padding:8px 0 0!important;background:none!important;color:#1f9a8a!important;font-weight:700;font-size:13px!important;border-radius:0!important;white-space:normal!important;position:static!important;margin:0!important;align-self:stretch;text-align:left!important}.fw_vflow.vf_h.vf_stair{grid-template-columns:repeat(3,minmax(0,1fr));align-items:stretch;border-bottom:4px solid #f37021;padding-bottom:0!important}.fw_vflow.vf_stair>li{border-top:6px solid #f37021!important;border-bottom:0!important;border-radius:14px 14px 0 0!important}.fw_vflow.vf_stair>li:nth-child(1){margin-top:150px!important;background:#fff7f2!important}.fw_vflow.vf_stair>li:nth-child(2){margin-top:75px!important;background:#fdebdf!important}.fw_vflow.vf_stair>li:nth-child(3){background:#fbdcc8!important}.fw_vflow.vf_stair>li:not(:last-child)::after{content:"↗"!important;top:-34px!important;right:-22px!important;font-size:26px!important;width:30px!important}.fw_vflow.vf_t{position:relative;padding:0!important;list-style:none;display:block!important}.fw_vflow.vf_t::before{content:"";position:absolute;left:19px;top:12px;bottom:12px;width:2px;background:#f3c8ae}.fw_vflow.vf_t>li{display:grid!important;grid-template-columns:40px minmax(0,1fr)!important;column-gap:18px;row-gap:2px;padding:0 0 22px!important;margin:0!important;border:0!important;background:none!important;min-height:0!important;position:relative}.fw_vflow.vf_t>li::before,.fw_vflow.vf_t>li::after{display:none!important}.fw_vflow.vf_t .fw_vf_no{grid-row:1/span 2;align-self:start!important;width:40px!important;height:40px!important;border-radius:50%;background:#f37021!important;color:#fff!important;font-size:15px!important;font-weight:700!important;line-height:40px!important;text-align:center;-webkit-text-stroke:0!important;position:relative!important;z-index:1;margin:0!important}.fw_vflow.vf_t>li>div{display:flex!important;flex-wrap:wrap;align-items:center;gap:4px 10px;padding:0!important}.fw_vflow.vf_t h3{order:1;font-size:17px!important;margin:0!important}.fw_vflow.vf_t .fw_role{order:2;margin:0!important}.fw_vflow.vf_t>li>div>p{order:3;flex-basis:100%;font-size:14.5px!important;line-height:1.7!important;margin:2px 0 0!important}.fw_vflow.vf_t .fw_vf_out{grid-column:2;justify-self:start;background:none!important;border:0!important;padding:2px 0 0!important;color:#1f9a8a!important;font-weight:700;font-size:13px!important;white-space:normal!important;position:static!important;margin:0!important;text-align:left!important}.fw_vflow.vf_h.c3{grid-template-columns:repeat(3,minmax(0,1fr));row-gap:34px}.fw_vflow.vf_h.c4{grid-template-columns:repeat(4,minmax(0,1fr));row-gap:34px}.fw_vflow.vf_h.c3>li:nth-child(3n):not(:last-child)::after,.fw_vflow.vf_h.c4>li:nth-child(4n):not(:last-child)::after{content:"↓";right:auto;left:50%;top:auto;bottom:-30px;transform:translateX(-50%)}.fw_vflow.vf_h.c4>li:nth-child(5){grid-area:2/4}.fw_vflow.vf_h.c4>li:nth-child(6){grid-area:2/3}.fw_vflow.vf_h.c4>li:nth-child(7){grid-area:2/2}.fw_vflow.vf_h.c4>li:nth-child(8){grid-area:2/1}.fw_vflow.vf_h.c3>li:nth-child(4){grid-area:2/3}.fw_vflow.vf_h.c3>li:nth-child(5){grid-area:2/2}.fw_vflow.vf_h.c3>li:nth-child(6){grid-area:2/1}.fw_vflow.vf_h.c4>li:nth-child(n+5):not(:last-child)::after,.fw_vflow.vf_h.c3>li:nth-child(n+4):not(:last-child)::after{content:"←";right:auto;left:-15px}@media(max-width:900px){.fw_vflow.vf_h,.fw_vflow.vf_h.c3,.fw_vflow.vf_h.c4{grid-template-columns:repeat(2,minmax(0,1fr))}.fw_vflow.vf_h>li{grid-area:auto!important}.fw_vflow.vf_h>li::after{display:none}.fw_vflow.vf_stair>li{margin-top:0!important}}@media(max-width:560px){.fw_vflow.vf_h,.fw_vflow.vf_h.vf_stair{grid-template-columns:1fr}}@media(max-width:700px){.fw_steps{grid-template-columns:1fr!important}.fw_steps>li{min-height:0!important}.fw_steps>li *{min-height:0!important}.rel3{width:calc(100% - 32px)!important}.rel3 .hd{flex-wrap:wrap;gap:2px 10px}.rel3 .hd b{font-size:17px!important}.rel3 .hd span.prog{white-space:nowrap}.rel3 a{flex-wrap:nowrap!important;gap:10px!important;padding:12px 6px!important}.rel3 a b{flex:1 1 0!important;min-width:0;font-size:15px!important}.rel3 a i.n{flex:0 0 30px!important;height:30px!important;font-size:14px!important}.rel3 .pn{flex-direction:column}.rel3 .pn i{display:none}.rel3 .pn a,.rel3 .pn a.nx{text-align:left!important}}body:has(.site_mobile_toggle[aria-expanded="true"]) .mm_subbar{display:none!important}.vsg_c p.w>b{display:none!important}.vsg_c p.w{color:#1a2233!important;font-weight:700!important}.vsg_c p.w.keep>b{display:inline-block!important}.vsg_c p.w.keep{color:#5b6a82!important;font-weight:400!important}.vsg_c h4{line-height:1.55!important}.fw_side .fw_chap{align-items:flex-start!important}.csx_r{grid-template-columns:auto 1fr!important}.csx_r b{padding:2px 8px!important;white-space:nowrap}.prb_c.big:has(.prb_ill){justify-content:flex-start!important}.prb_ill{margin-top:auto;padding-top:14px}.prb_ill svg{display:block;width:100%;height:auto;max-height:170px}.prb_c.big h4{font-size:26px!important;line-height:1.4!important}.prb_c.big h4 span{font-size:17px!important}.prb_c.big p{font-size:18px!important;line-height:1.7!important}.fw_content>section:has(+figure){margin-bottom:28px!important}.hub2 .hub_art{max-width:none!important}.crumb_fix{background:#fff!important}.crumb_fix .cf_in a:not(:first-of-type):not(:last-child){text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px}@media(max-width:600px){.prb_c.wide,.prb_c.big{grid-column:auto!important}.loc-map iframe{max-width:100%!important}.loc-p{grid-template-columns:minmax(0,1fr)!important}.loc-map,.loc-nav{max-width:100%;min-width:0}}';(document.head||document.documentElement).appendChild(st);})();

/* 卡片標題等高：同一列卡片的標題撐到一樣高，下面的內容就從同一條線開始 */
(function(){function run(){var all=document.querySelectorAll('main *');all.forEach(function(el){if(el.dataset&&el.dataset.eqh){el.style.minHeight='';delete el.dataset.eqh}});
var grids=[];document.querySelectorAll('main div,main ul,main ol,main section').forEach(function(g){var cs=getComputedStyle(g);if(cs.display!=='grid'&&cs.display!=='flex')return;var k=[].filter.call(g.children,function(c){return c.offsetParent!==null&&/^(DIV|LI|A|ARTICLE)$/.test(c.tagName)});if(k.length<2)return;var hs=k.map(function(c){return c.querySelector(':scope > h3, :scope > h4, :scope > a > h3')});if(hs.some(function(h){return !h}))return;grids.push([k,hs])});
grids.forEach(function(p){var k=p[0],hs=p[1],rows={};k.forEach(function(c,i){var t=Math.round(c.getBoundingClientRect().top);(rows[t]=rows[t]||[]).push(hs[i])});Object.keys(rows).forEach(function(t){var r=rows[t];if(r.length<2)return;var m=Math.max.apply(null,r.map(function(h){return h.getBoundingClientRect().height}));r.forEach(function(h){if(h.getBoundingClientRect().height<m-1){h.style.minHeight=m+'px';h.dataset.eqh='1'}})})})}
var tm;function later(){clearTimeout(tm);tm=setTimeout(run,150)}if(document.readyState!=='loading')later();else document.addEventListener('DOMContentLoaded',later);window.addEventListener('load',function(){setTimeout(run,900)});window.addEventListener('resize',later)})();

/* 卡片內每一段等高：同一排卡片結構相同時（例如「卡在哪／怎麼做」），每一段都撐到一樣高，下一段就從同一條線開始 */
(function(){function sig(c){return [].map.call(c.children,function(x){return x.tagName+'.'+(x.className||'')}).join('|')}
function run(){document.querySelectorAll('[data-eqr]').forEach(function(e){e.style.minHeight='';e.removeAttribute('data-eqr')});
if(innerWidth<700)return;
document.querySelectorAll('main div,main ul,main ol').forEach(function(g){var cs=getComputedStyle(g);if(cs.display!=='grid'&&cs.display!=='flex')return;
var k=[].filter.call(g.children,function(c){return c.offsetParent!==null&&/^(DIV|LI|ARTICLE)$/.test(c.tagName)&&c.children.length>=3});if(k.length<2)return;
var rows={};k.forEach(function(c){var t=Math.round(c.getBoundingClientRect().top);(rows[t]=rows[t]||[]).push(c)});
Object.keys(rows).forEach(function(t){var r=rows[t];if(r.length<2)return;var s=sig(r[0]);if(r.some(function(c){return sig(c)!==s}))return;
var n=r[0].children.length;for(var i=1;i<n-1;i++){var els=r.map(function(c){return c.children[i]});var m=Math.max.apply(null,els.map(function(e){return e.getBoundingClientRect().height}));els.forEach(function(e){if(e.getBoundingClientRect().height<m-1){e.style.minHeight=m+'px';e.setAttribute('data-eqr','1')}})}})})}
var tm;function later(){clearTimeout(tm);tm=setTimeout(run,250)}if(document.readyState!=='loading')later();else document.addEventListener('DOMContentLoaded',later);window.addEventListener('load',function(){setTimeout(run,1200)});window.addEventListener('resize',later)})();

/* 2026-12-19 JOE：頁尾拿掉據點地址那一排；版權年份寫 2027（系統 2027 年上線） */
(function(){var st=document.createElement('style');st.textContent='.ft_locs,.ft_corp{display:none!important}.ftB_bot>span a{display:inline!important}@media(min-width:900px){.ftB_bot>span{white-space:nowrap}}';document.head.appendChild(st);
function y(){document.querySelectorAll('.site_legal,.fw_ft_bottom p').forEach(function(p){if(!p.querySelector('a'))p.textContent=p.textContent.replace(/©\s*\d{4}/,'© 2027')})}
if(document.readyState!=='loading')y();else document.addEventListener('DOMContentLoaded',y)})();

/* 選單點擊：桌機滑過會展開選單，點下去直接進該層總覽（第一層、第二層都一樣）；手機維持點一下展開 */
(function(){
  if(window.__menuClick)return;window.__menuClick=1;
  function desk(){return window.matchMedia&&matchMedia('(hover: hover) and (pointer: fine)').matches;}
  function hrefFor(t){
    var s=t.closest('summary'), b=t.closest('button.mm_tab'), a;
    if(b){var sec=document.getElementById(b.getAttribute('aria-controls'));a=sec&&sec.querySelector('a[href]');return a&&/總覽/.test(a.textContent)?a.getAttribute('href'):null;}
    if(!s||!s.closest('header'))return null;
    var d=s.parentElement;
    if(d.classList.contains('site_top_group')){var li=d.parentElement;a=li.querySelector('.site_dropdown_intro a[href], .mm_rail_all[href]');return a&&a.getAttribute('href');}
    if(d.classList.contains('site_subgroup')){a=d.querySelector(':scope > .site_third > a[href]');return a&&a.getAttribute('href');}
    return null;
  }
  document.addEventListener('click',function(e){
    if(!desk()||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey)return;
    var h=hrefFor(e.target);if(!h)return;
    e.preventDefault();e.stopPropagation();location.href=h;
  },true);
})();
/* 桌機：點分類名稱就進總覽，選單裡的「總覽」連結藏起來；手機保留 */
(function(){if(document.getElementById('mc_hide'))return;var s=document.createElement('style');s.id='mc_hide';
s.textContent='@media (hover:hover) and (pointer:fine){header .site_dropdown_intro,header .site_third>a:first-child,header .mm_rail_all,header .mm_pane_all{display:none!important}header summary,header button.mm_tab{cursor:pointer}}';
document.head.appendChild(s);})();
/* 消息／文章列表（fw_newslist）改卡片：全站共用 */
(function(){if(document.getElementById('nl_cards'))return;var s=document.createElement('style');s.id='nl_cards';
s.textContent='ul.fw_newslist{list-style:none!important;padding:0!important;margin:12px 0 0!important;display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:16px!important;border:0!important}@media(max-width:900px){ul.fw_newslist{grid-template-columns:repeat(2,minmax(0,1fr))!important}}@media(max-width:560px){ul.fw_newslist{grid-template-columns:1fr!important}}'
+'ul.fw_newslist>li{grid-column:auto!important;width:auto!important;max-width:none!important;flex:none!important;margin:0!important;padding:0!important;border:0!important;display:flex!important}'
+'ul.fw_newslist>li>a{display:grid!important;grid-template-columns:auto 1fr!important;grid-template-rows:auto 1fr auto!important;gap:10px 10px!important;align-items:start!important;width:100%!important;padding:18px 18px 16px!important;border:1px solid #e3e8ef!important;border-radius:14px!important;background:#fff!important;box-shadow:0 2px 10px rgba(31,42,68,.06)!important;text-decoration:none!important;color:#1f2a44!important;transition:transform .15s,box-shadow .15s,border-color .15s}'
+'ul.fw_newslist>li>a:hover{transform:translateY(-2px);box-shadow:0 8px 22px rgba(31,42,68,.12)!important;border-color:#F37021!important}'
+'ul.fw_newslist time{grid-column:1!important;grid-row:1!important;font-size:13px!important;color:#6b7686!important;font-weight:700!important;align-self:center!important;width:auto!important}'
+'ul.fw_newslist .fw_cat_badge{grid-column:2!important;grid-row:1!important;justify-self:end!important;align-self:center!important;margin:0!important}'
+'ul.fw_newslist b{grid-column:1/3!important;grid-row:2!important;font-size:16.5px!important;line-height:1.6!important;font-weight:700!important;width:auto!important;max-width:none!important}'
+'ul.fw_newslist i{grid-column:2!important;grid-row:3!important;justify-self:end!important;font-style:normal!important;color:#F37021!important;font-weight:800!important}'
+'ul.fw_newslist>li>a:hover b{color:#F37021!important}';
document.head.appendChild(s);})();
/* 子選單列（mm_sub_tab）：每個分頁字重、字級固定，切換頁面時不會變寬變窄 */
(function(){if(document.getElementById('sub_tab_fix'))return;var s=document.createElement('style');s.id='sub_tab_fix';
s.textContent='.mm_sub_row .mm_sub_tab{font-size:14px!important;font-weight:600!important;letter-spacing:.03em!important;line-height:1.2!important;padding:9px 14px!important;font-family:inherit!important}.mm_sub_row .mm_sub_tab.on{font-weight:600!important}';
document.head.appendChild(s);})();
/* 表格轉卡片（sw_tc）：標題一律白字、內文不加粗 */
(function(){if(document.getElementById('sw_tc_fix'))return;var s=document.createElement('style');s.id='sw_tc_fix';
s.textContent='.sw_tc h3,.sw_tc h3 *{color:#fff!important}.sw_tc p,.sw_tc p b,.sw_tc p strong{font-weight:400!important;color:#2d3748}.sw_tc p span{font-weight:800!important}';
document.head.appendChild(s);})();

/* 2026-12-20 foot_even：頁尾每欄 5 個連結，欄位等高；不足的從大選單第三階補，太多的留 4 個＋「看全部 →」；桌機 6 欄排滿一列 */
(function(){
  function run(){
    var f=document.querySelector('.site_footer');if(!f)return;
    var st=document.createElement('style');st.textContent='@media(min-width:1251px){.ftB_grid{grid-template-columns:repeat(6,minmax(0,1fr))!important}}.ftB_slg span{display:none!important}.ftB_slg{min-width:150px!important;flex:none!important;overflow:visible!important;justify-content:center!important}.ftB_slg b{white-space:normal!important;overflow:visible!important;text-overflow:clip!important;max-width:none!important;line-height:1.45!important;font-size:17px!important}@media(min-width:1251px){footer.site_footer .ftB_top{flex-wrap:nowrap!important;justify-content:flex-start!important}footer.site_footer .ftB_l{flex:0 1 auto!important;width:auto!important;min-width:0!important}footer.site_footer .ftB_r{flex:none!important;width:auto!important;margin-left:0!important}}';document.head.appendChild(st);
    var top=f.querySelector('.ftB_top'),sl=f.querySelector('.ftB_slg'),rr=f.querySelector('.ftB_r');
    function fit(){if(!sl)return;sl.style.display='';var b=sl.querySelector('b');if(b&&b.textContent.indexOf('近三十年的企業資訊服務經驗')>=0)b.innerHTML='<i style="display:block;font-style:normal;text-align:justify;text-align-last:justify">鈞陽累積近三十年</i><i style="display:block;font-style:normal;text-align:justify;text-align-last:justify">企業資訊服務經驗</i>';b.style.display='inline-block';}
    fit();window.addEventListener('resize',fit);
    var N=5;
    f.querySelectorAll('.ftB_c').forEach(function(nav){
      var h=nav.querySelector('h3');var ul=nav.querySelector('ul');if(!h||!ul||!ul.children.length)return;
      var name=h.textContent.trim();var lis=[].slice.call(ul.children);
      if(lis.length>N){
        lis.slice(N-1).forEach(function(x){x.remove()});
        var a0=h.querySelector('a')||nav.querySelector('a');
        var g=[].find.call(document.querySelectorAll('.site_top_group'),function(x){var s=x.querySelector(':scope>summary');return s&&s.textContent.replace('⌄','').trim()===name});
        var ov=g&&g.querySelector('.site_dropdown_intro a');
        var li=document.createElement('li');var a=document.createElement('a');a.href=ov?ov.getAttribute('href'):'/res';a.textContent='看全部 →';li.append(a);ul.append(li);
      }else if(lis.length<N){
        var have={};lis.forEach(function(x){var a=x.querySelector('a');if(a)have[a.getAttribute('href')]=1});
        var g2=[].find.call(document.querySelectorAll('.site_top_group'),function(x){var s=x.querySelector(':scope>summary');return s&&s.textContent.replace('⌄','').trim()===name});
        if(!g2)return;
        var cand=[].slice.call(g2.querySelectorAll('.site_third ul a[href]'));
        for(var i=0;i<cand.length&&ul.children.length<N;i++){var hr=cand[i].getAttribute('href');if(have[hr])continue;have[hr]=1;var li2=document.createElement('li');var a2=document.createElement('a');a2.href=hr;a2.textContent=cand[i].textContent.trim();li2.append(a2);ul.append(li2)}
      }
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(run,0)});else setTimeout(run,0);
})();

/* 2026-12-20 nl_img：專欄頁文章列表改成跟大選單一樣的圖片卡（縮圖＋大日期＋標題＋進一步了解）；縮圖、日期取自大選單的圖片卡，沒有縮圖用品牌色底圖 */
(function(){
  var MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function css(){if(document.getElementById('nl_img'))return;var s=document.createElement('style');s.id='nl_img';
    s.textContent='ul.fw_newslist.nl_img{grid-template-columns:repeat(3,minmax(0,1fr))!important}@media(max-width:900px){ul.fw_newslist.nl_img{grid-template-columns:repeat(2,minmax(0,1fr))!important}}@media(max-width:560px){ul.fw_newslist.nl_img{grid-template-columns:1fr!important}}'
    +'ul.fw_newslist.nl_img>li{grid-column:auto!important}'
    +'ul.fw_newslist.nl_img>li>a{display:flex!important;flex-direction:column!important;padding:0!important;overflow:hidden!important;gap:0!important;position:relative!important}'
    +'ul.fw_newslist.nl_img .nl_th{display:block!important;width:100%!important;aspect-ratio:16/10;background:linear-gradient(135deg,#fff1e6,#ffd9bf);overflow:hidden}ul.fw_newslist.nl_img .nl_th img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .3s}ul.fw_newslist.nl_img a:hover .nl_th img{transform:scale(1.04)}'
    +'ul.fw_newslist.nl_img .nl_th.nl_ph{display:flex!important;align-items:center;justify-content:center;color:#F37021;font-weight:800;font-size:22px;letter-spacing:.08em}'
    +'ul.fw_newslist.nl_img .nl_bd{display:flex;flex-direction:column;gap:8px;padding:14px 16px 14px;flex:1}'
    +'ul.fw_newslist.nl_img .nl_dt{color:#6b7686;font-size:14px;line-height:1.2}ul.fw_newslist.nl_img .nl_dt b{font-size:28px!important;color:#1f2a44!important;font-weight:500!important;margin-right:4px;line-height:1!important}ul.fw_newslist.nl_img .nl_dt small{font-size:13px}'
    +'ul.fw_newslist.nl_img .nl_bd>b{font-size:15.5px!important;line-height:1.55!important;display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'
    +'ul.fw_newslist.nl_img .nl_mr{margin-top:auto;align-self:flex-end;color:#6b7686;font-size:13px}ul.fw_newslist.nl_img .nl_mr:before{content:"→";display:inline-flex;width:20px;height:20px;border:1px solid #c9d1dc;border-radius:50%;align-items:center;justify-content:center;margin-right:6px;font-size:11px}'
    +'ul.fw_newslist.nl_img .fw_cat_badge{position:absolute!important;top:10px;left:10px;margin:0!important;z-index:1}ul.fw_newslist.nl_img time,ul.fw_newslist.nl_img>li>a>i{display:none!important}';
    document.head.appendChild(s);}
  function run(){
    var lists=document.querySelectorAll('ul.fw_newslist:not(.nl_img)');if(!lists.length)return;css();
    lists.forEach(function(ul){
      ul.classList.add('nl_img');
      ul.querySelectorAll(':scope>li').forEach(function(li){li.style.setProperty('grid-column','auto','important')});
      ul.querySelectorAll(':scope>li>a').forEach(function(a){
        var href=a.getAttribute('href')||'';
        var mc=[].find.call(document.querySelectorAll('a.mm_imgcard'),function(x){return x.getAttribute('href')===href});
        var img=mc&&mc.querySelector('.mm_thumb img');var md=mc&&mc.querySelector('.mm_date');
        var tm=a.querySelector('time');var d=(tm&&tm.getAttribute('datetime'))||'';
        var title=a.querySelector('b');var tt=title?title.textContent:a.textContent.trim();
        var th=document.createElement('span');th.className='nl_th';
        if(img){var im=document.createElement('img');im.src=img.getAttribute('src');im.alt='';im.loading='lazy';th.appendChild(im)}else{th.classList.add('nl_ph');th.textContent='QUICKIN'}
        var bd=document.createElement('span');bd.className='nl_bd';
        var dt=document.createElement('span');dt.className='nl_dt';
        if(md){dt.innerHTML=md.innerHTML}else if(d){var p=d.split(/[-.\/]/);dt.innerHTML=p[2]?('<b>'+p[2]+'</b>'+(MON[+p[1]-1]||'')+'<small>.'+p[0]+'</small>'):('<b>'+(+p[1]||'')+'月</b><small>.'+p[0]+'</small>')}
        if(dt.innerHTML)bd.appendChild(dt);
        var nb=document.createElement('b');nb.textContent=tt;bd.appendChild(nb);
        var mr=document.createElement('span');mr.className='nl_mr';mr.textContent='進一步了解';bd.appendChild(mr);
        if(title)title.remove();
        a.insertBefore(bd,a.firstChild);a.insertBefore(th,a.firstChild);
      });
    });
  }
  function fix(){document.querySelectorAll('ul.fw_newslist.nl_img').forEach(function(u){var w=window.innerWidth;u.style.setProperty('grid-template-columns','repeat('+(w<=560?1:w<=900?2:3)+',minmax(0,1fr))','important');u.querySelectorAll(':scope>li').forEach(function(li){li.style.setProperty('grid-column','auto','important')})})}
  function go(){setTimeout(function(){run();fix()},300);setTimeout(fix,1200);setTimeout(fix,2500);window.addEventListener('resize',function(){setTimeout(fix,100)})}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();

/* 2026-12-20 麵包屑裡的「預約評估」連結被當成按鈕（a[data-cta] 橘底橘字看不到），麵包屑一律維持文字樣式 */
(function(){if(document.getElementById('crumb_cta_fix'))return;var s=document.createElement('style');s.id='crumb_cta_fix';
s.textContent='.crumb_fix a[data-cta]{background:none!important;box-shadow:none!important;border:0!important;padding:0!important;border-radius:0!important;color:#F37021!important;font-weight:inherit!important;min-height:0!important;display:inline!important}nav.site_crumbs a[data-cta]{background:none!important;box-shadow:none!important;border:0!important;padding:0!important;border-radius:0!important;color:inherit!important;font-weight:inherit!important;min-height:0!important;display:inline!important}nav.site_crumbs li.crumb_cur a[data-cta]{color:#F37021!important}';
document.head.appendChild(s);})();

/* 2026-12-20 手機版修正：預約評估頁電話改一欄（不再被截斷）、表單區改上下排 */
(function(){if(document.getElementById('m_fix_1220'))return;var s=document.createElement('style');s.id='m_fix_1220';
s.textContent='@media(max-width:640px){.cs_q{grid-template-columns:1fr!important}.cs_q a{min-width:0!important}.cs_q a .t,.cs_q .t{white-space:nowrap!important;overflow:visible!important;text-overflow:clip!important}.cta_box{grid-template-columns:1fr!important}.cta_box>*{min-width:0!important;width:auto!important}}';
document.head.appendChild(s);})();

/* 2026-12-20 第三層卡片列（fw_strip）下方加一條橘色粗圓弧，和上方圓角相反方向 */
(function(){if(document.getElementById('strip_arc'))return;var s=document.createElement('style');s.id='strip_arc';
s.textContent='.fw_hero_strip .fw_strip{position:relative;overflow:visible!important}.fw_hero_strip .fw_strip::after{content:"";position:absolute;left:10%;right:10%;bottom:-20px;height:18px;z-index:-1;border-bottom:5px solid #F37021;border-radius:0 0 50% 50%/0 0 100% 100%;pointer-events:none}@media(max-width:640px){.fw_hero_strip .fw_strip::after{left:6%;right:6%;bottom:-14px;height:12px;border-bottom-width:4px}}';
document.head.appendChild(s);})();

/* 2026-12-20 分享功能：所有頁面頁尾前一列（LINE、Facebook、複製連結；手機有系統分享），文章頁另在日期下方放一列 */
(function(){
  if(window.__shareBar)return;window.__shareBar=1;
  var st=document.createElement('style');
  st.textContent='.shr{display:flex;align-items:center;flex-wrap:wrap;gap:10px;font-size:14px;color:#6b7686}.shr b{font-weight:700;color:#1f2a44;margin-right:2px}.shr a,.shr button{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;padding:0;border-radius:50%;border:1px solid #d8dee8;background:#fff;color:#1f2a44;font-size:13.5px;font-weight:600;cursor:pointer;text-decoration:none;font-family:inherit}.shr a:hover,.shr button:hover{border-color:#F37021;color:#F37021}.shr a,.shr button{background:#fff1e6!important;border:0!important;color:#F37021!important}.shr a:hover,.shr button:hover{background:#F37021!important;color:#fff!important}.shr .s_lt{font:800 11px/1 Arial,sans-serif!important;letter-spacing:.3px;color:inherit!important;margin:0!important}.shr_wrap{max-width:1180px;margin:8px auto 36px;padding:18px 24px;border-top:1px solid #e6e9ee}.shr_top{margin-top:12px}.shr .s_msg{color:#0f7f7a;font-weight:700;font-size:13px}.shr .s_cp{background:#fff;color:#1f2a44}';
  document.head.appendChild(st);
  function bar(cls){
    var u=location.origin+location.pathname,t=document.title;
    var d=document.createElement('div');d.className='shr '+(cls||'');
    d.innerHTML='<b>分享這頁</b>'
      +'<a class="s_ln" title="分享到 LINE" aria-label="分享到 LINE" target="_blank" rel="nofollow noopener" href="https://social-plugins.line.me/lineit/share?url='+encodeURIComponent(u)+'"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M12 3C6.5 3 2 6.6 2 11c0 3.9 3.5 7.2 8.3 7.9.3.1.8.2.9.5.1.3.1.7 0 1l-.1.9c0 .3-.2 1 .9.5 1.1-.5 6-3.5 8.2-6.1C21.6 14.3 22 12.7 22 11c0-4.4-4.5-8-10-8zM8.3 13.4H6.4c-.3 0-.5-.2-.5-.5V9.2c0-.3.2-.5.5-.5s.5.2.5.5v3.2h1.4c.3 0 .5.2.5.5s-.2.5-.5.5zm1.9-.5c0 .3-.2.5-.5.5s-.5-.2-.5-.5V9.2c0-.3.2-.5.5-.5s.5.2.5.5v3.7zm4.5 0c0 .2-.1.4-.3.5h-.2c-.2 0-.3-.1-.4-.2l-1.9-2.6v2.3c0 .3-.2.5-.5.5s-.5-.2-.5-.5V9.2c0-.2.1-.4.3-.5h.2c.2 0 .3.1.4.2l1.9 2.6V9.2c0-.3.2-.5.5-.5s.5.2.5.5v3.7zm3-2.3c.3 0 .5.2.5.5s-.2.5-.5.5h-1.4v.9h1.4c.3 0 .5.2.5.5s-.2.5-.5.5h-1.9c-.3 0-.5-.2-.5-.5V9.2c0-.3.2-.5.5-.5h1.9c.3 0 .5.2.5.5s-.2.5-.5.5h-1.4v.9h1.4z"/></svg></a>'
      +'<a class="s_fb" title="分享到 Facebook" aria-label="分享到 Facebook" target="_blank" rel="nofollow noopener" href="https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(u)+'"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M14 8.5V6.8c0-.8.2-1.3 1.4-1.3H17V2.6c-.3 0-1.2-.1-2.4-.1-2.4 0-4 1.5-4 4.1v1.9H8V12h2.6v9.5H14V12h2.6l.4-3.5H14z"/></svg></a>'
      +'<a class="s_th" title="分享到 Threads" aria-label="分享到 Threads" target="_blank" rel="nofollow noopener" href="https://www.threads.net/intent/post?text='+encodeURIComponent(t+' '+u)+'"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M16.5 11.2c-.3-2.4-1.9-3.6-4.2-3.6-2.6 0-4.1 1.8-4.1 4.4 0 2.8 1.6 4.5 4 4.5 2.1 0 3.6-1.2 3.6-3 0-2.6-3.7-2.9-5.3-1.7M19.5 9C18.6 5.3 15.8 3 12 3 6.9 3 4 6.6 4 12s2.9 9 8 9c3.9 0 6.6-2 7.5-5.3"/></svg></a>'
      +'<button type="button" class="s_ig" title="分享到 Instagram" aria-label="分享到 Instagram"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg></button>'
      +'<button type="button" class="s_cp" title="複製連結" aria-label="複製連結"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg></button>'
      +'<span class="s_msg"></span>';
    d.querySelector('.s_cp').addEventListener('click',function(){var b=this;function ok(){var m=d.querySelector('.s_msg');m.textContent='連結已複製';setTimeout(function(){m.textContent=''},1800)}
      if(navigator.clipboard)navigator.clipboard.writeText(u).then(ok,function(){prompt('複製這個網址',u)});else prompt('複製這個網址',u)});
    d.querySelector('.s_ig').addEventListener('click',function(){var b=this;if(navigator.share&&/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)){navigator.share({title:t,url:u}).catch(function(){});return}
      function ok(){var m=d.querySelector('.s_msg');m.textContent='連結已複製，貼到 IG';setTimeout(function(){m.textContent=''},2600)}
      if(navigator.clipboard)navigator.clipboard.writeText(u).then(ok,function(){prompt('複製這個網址，貼到 IG',u)});else prompt('複製這個網址，貼到 IG',u)});
    var sy=d.querySelector('.s_sys');if(sy)sy.addEventListener('click',function(){navigator.share({title:t,url:u}).catch(function(){})});
    return d;
  }
  function go(){
    if(document.querySelector('.shr_wrap'))return;
    var f=document.querySelector('footer.site_footer');if(!f)return;
    var w=document.createElement('div');w.className='shr_wrap';w.appendChild(bar());f.parentNode.insertBefore(w,f);
    var meta=document.querySelector('.rs_hero .fw_meta, .fw_hero_slim .fw_meta');
    if(meta&&/^\/res\/[^\/]+\/[^\/]+/.test(location.pathname)){meta.parentNode.insertBefore(bar('shr_top'),meta.nextSibling)}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(go,900)});else setTimeout(go,900);
})();

/* fab_m_1220: mobile chat button no longer covers text */
(function(){if(window.__fabM)return;window.__fabM=1;
var st=document.createElement('style');st.textContent='@media(max-width:640px){button.qkf-b.qkf-ct:not(.on){background:#fff!important}button.qkf-b.qkf-ct{;box-shadow:0 3px 12px rgba(0,0,0,.18);border-radius:50%;width:44px!important;height:44px!important}button.qkf-b.qkf-ct.qkf-hide{opacity:0!important;transform:translateX(-60px)!important;pointer-events:none}}';document.head.appendChild(st);
var ly=window.scrollY,tm;window.addEventListener('scroll',function(){var b=document.querySelector('.qkf-ct');if(!b||innerWidth>640)return;var y=window.scrollY;if(y>ly+4)b.classList.add('qkf-hide');else if(y<ly-4)b.classList.remove('qkf-hide');ly=y;clearTimeout(tm);tm=setTimeout(function(){b.classList.remove('qkf-hide')},900)},{passive:true});})();

/* hero_seam_1220: mobile hero photo fills the whole hero, no seam */
(function(){if(window.__heroSeam)return;window.__heroSeam=1;var st=document.createElement('style');st.textContent='@media(max-width:900px){.fw_hero_full>img{position:absolute!important;top:0!important;left:0!important;width:100%!important;height:100%!important;object-fit:cover!important;max-height:none!important;filter:brightness(.5) saturate(.9)}.fw_hero_full{position:relative;overflow:hidden}}';document.head.appendChild(st);})();

/* fab_up_1220: mobile back-to-top button also hides while scrolling down */
(function(){if(window.__fabUp)return;window.__fabUp=1;var st=document.createElement('style');st.textContent='@media(max-width:640px){button.qkf-up{background:#fff!important;box-shadow:0 3px 12px rgba(0,0,0,.18)}button.qkf-up.qkf-hide{opacity:0!important;transform:translateX(60px)!important;pointer-events:none}}';document.head.appendChild(st);
var ly=window.scrollY,tm;window.addEventListener('scroll',function(){var b=document.querySelector('.qkf-up');if(!b||innerWidth>640)return;var y=window.scrollY;if(y>ly+4)b.classList.add('qkf-hide');else if(y<ly-4)b.classList.remove('qkf-hide');ly=y;clearTimeout(tm);tm=setTimeout(function(){b.classList.remove('qkf-hide')},900)},{passive:true});})();

/* csf_flow_1220: HTML flow charts (replace small-text SVGs) + mobile swipe for remaining wide SVG diagrams */
(function(){if(window.__csf)return;window.__csf=1;var st=document.createElement('style');
st.textContent='.csf{display:flex;flex-direction:column;margin:0;padding:14px;background:#fbfdfc;border-radius:16px}.csf>div{border:2px solid #263a5c;border-radius:14px;background:#f1f3f8;padding:14px 18px;box-shadow:0 2px 6px rgba(20,30,60,.08)}.csf>div.m{border-width:3px;background:linear-gradient(135deg,#eef1f8,#d3dae8)}.csf>div.o{border-color:#e8731a;background:#fde9d6}.csf>div.t{border-color:#0f7f7a;background:#e3f3f2}.csf b{display:block;font-size:17px;color:#1b2a44;line-height:1.45}.csf span{display:block;font-size:16px;color:#3a4a63;margin-top:4px;line-height:1.6}.csf .o b,.csf .o span{color:#7a3a0a}.csf .t b,.csf .t span{color:#0b4f4c}.csf i{display:block;height:30px;position:relative}.csf i:before{content:"";position:absolute;left:50%;top:4px;bottom:9px;border-left:2px dashed #263a5c}.csf i:after{content:"";position:absolute;left:calc(50% - 6px);bottom:2px;border:6px solid transparent;border-top:8px solid #263a5c;border-bottom:0}.csf_2{display:grid;grid-template-columns:1fr 1fr;gap:16px}.csf_h{margin:0 0 8px;font-size:17px;font-weight:800;color:#263a5c}@media(max-width:640px){.csf_2{grid-template-columns:1fr}.csf{padding:10px}}'+
'@media(max-width:640px){.svg_sw{overflow-x:auto;-webkit-overflow-scrolling:touch;margin:0 -4px;padding-bottom:6px}.svg_sw>svg{max-width:none!important}.svg_hint{display:block;text-align:center;font-size:13px;color:#8a93a1;margin:4px 0 10px}}';
document.head.appendChild(st);
function go(){if(innerWidth>640)return;document.querySelectorAll('figure svg[viewBox], .fw_content svg[viewBox]').forEach(function(s){if(s.__sw||!s.querySelector('text'))return;var v=s.viewBox.baseVal;if(!v||v.width<540)return;s.__sw=1;var w=document.createElement('div');w.className='svg_sw';s.parentNode.insertBefore(w,s);w.appendChild(s);s.style.width=Math.round(v.width)+'px';s.style.height='auto';var h=document.createElement('span');h.className='svg_hint';h.textContent='← 左右滑動看完整圖 →';w.parentNode.insertBefore(h,w.nextSibling)})}
if(document.readyState!=='loading')go();else document.addEventListener('DOMContentLoaded',go);})();

/* mfoot_even_1220: mobile footer columns all show 5 links (same as desktop .ftB_c); chat button hides over footer */
(function(){if(window.__mfootEven)return;window.__mfootEven=1;
function run(){var g=document.querySelector('.site_footer_grid');if(!g)return;var src={};document.querySelectorAll('footer .ftB_c').forEach(function(c){var h=c.querySelector('h3,h4,b,strong,.ftB_h');if(!h)return;var k=h.textContent.trim();var as=[].filter.call(c.querySelectorAll('a'),function(a){return a.textContent.trim()&&a.textContent.trim()!==k});src[k]=as.slice(0,5)});
g.querySelectorAll('nav').forEach(function(n){var h=n.querySelector('h3');if(!h)return;var k=h.textContent.trim(),as=src[k],ul=n.querySelector('ul');if(!as||as.length<5||!ul)return;ul.innerHTML='';as.forEach(function(a){var li=document.createElement('li'),b=document.createElement('a');b.href=a.getAttribute('href');b.textContent=a.textContent.trim();li.appendChild(b);ul.appendChild(li)})})}
setTimeout(run,600);setTimeout(run,1800);
var st=document.createElement('style');st.textContent='@media(max-width:640px){body.foot_in button.qkf-b.qkf-ct{opacity:0!important;pointer-events:none}}';document.head.appendChild(st);
function obs(){var f=document.querySelector('footer.site_footer');if(!f||!window.IntersectionObserver)return;new IntersectionObserver(function(e){document.body.classList.toggle('foot_in',e[0].isIntersecting)},{rootMargin:'0px 0px -30% 0px'}).observe(f)}
if(document.readyState!=='loading')obs();else document.addEventListener('DOMContentLoaded',obs);})();

/* noxshift_1222: stop mobile pages from panning left/right (decorations wider than the screen) */
(function(){if(window.__noX)return;window.__noX=1;var st=document.createElement('style');
st.textContent='.dr_ai,.dr_orbit{overflow-x:clip}@media(max-width:900px){html,body{overflow-x:clip;max-width:100%}body{position:relative}.dr_ai{overflow:hidden}.fw_logowall{margin-left:0!important;margin-right:0!important;max-width:100%}}';
document.head.appendChild(st);})();

/* cta_img_1224: big image CTA — photo fills the whole box (no grey band on top) */
(function(){if(window.__ctaImg)return;window.__ctaImg=1;var st=document.createElement('style');st.textContent='.fw_cta_img>img{height:100%!important;max-height:none!important;aspect-ratio:auto!important}';document.head.appendChild(st);})();

/* l2strip_chapwait_1224: (1) mobile 2nd-level entry cards compact, 2 per row, keep orange top line; (2) mobile chapter bar waits until the H1 has scrolled past so it never cuts the breadcrumb/title */
(function(){if(window.__l2s)return;window.__l2s=1;var st=document.createElement('style');
st.textContent='@media(max-width:640px){html body .fw_hero_strip .fw_strip.strip_l2{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important;background:transparent!important;box-shadow:none!important}html body .fw_hero_strip .fw_strip.strip_l2>li{padding:14px 14px!important;min-width:0!important;white-space:normal!important;border-top:3px solid #f37021!important;border-left:0!important;border-radius:8px!important;display:flex!important;flex-direction:row!important;align-items:center!important;text-align:left!important}html body .fw_hero_strip .fw_strip.strip_l2>li:last-child:nth-child(odd){grid-column:1/-1}html body .fw_hero_strip .fw_strip.strip_l2 a{display:flex!important;justify-content:space-between;align-items:center;gap:6px;width:100%;font-size:16px!important;line-height:1.4!important;font-weight:800;text-align:left!important}html body .fw_hero_strip .fw_strip.strip_l2 a:after{content:"→";color:#f37021;flex:0 0 auto}}'+
'@media(max-width:900px){.chap_fix.show.chap_wait{display:none!important}}';
document.head.appendChild(st);
function mark(){if(innerWidth>640)return;document.querySelectorAll('.fw_hero_strip .fw_strip').forEach(function(s){var li=s.querySelector('li');if(li&&parseFloat(getComputedStyle(li).borderTopWidth)>=3)s.classList.add('strip_l2')})}
setTimeout(mark,300);setTimeout(mark,1200);
function chk(){var b=document.querySelector('.chap_fix'),h=document.querySelector('h1');if(!b||!h)return;b.classList.toggle('chap_wait',h.getBoundingClientRect().bottom>110)}
window.addEventListener('scroll',chk,{passive:true});setTimeout(chk,500);})();

/* l2navy_l3arrow_1224: mobile 2nd-level entry cards = navy (white text, orange arrow), 2 per row, auto 1 per row when any name would wrap (e.g. Vietnamese); 3rd-level rows get an orange arrow */
(function(){if(window.__l2navy)return;window.__l2navy=1;var S='html body .fw_hero_strip .fw_strip';var st=document.createElement('style');
st.textContent='@media(max-width:640px){'+S+'.strip_l2>li{background:#243B5E!important;border:0!important;border-radius:10px!important;box-shadow:0 6px 16px rgba(20,30,50,.25)!important}'+S+'.strip_l2>li,'+S+'.strip_l2>li *{color:#fff!important}'+S+'.strip_l2 a:after{color:#ffb489!important}'+S+'.strip_l2.one_col{grid-template-columns:1fr!important}'+S+'.strip_l2.one_col>li{grid-column:auto!important}'+
S+':not(.strip_l2) li a{display:flex!important;justify-content:space-between;align-items:center;gap:6px;width:100%}'+S+':not(.strip_l2) li a:after{content:"→";color:#f37021;font-weight:800;flex:0 0 auto}}';
document.head.appendChild(st);
function fit(){if(innerWidth>640)return;document.querySelectorAll('.fw_hero_strip .fw_strip.strip_l2').forEach(function(s){s.classList.remove('one_col');var wrap=[].some.call(s.querySelectorAll('a'),function(a){var lh=parseFloat(getComputedStyle(a).lineHeight)||22;return a.getBoundingClientRect().height>lh*1.5});if(wrap)s.classList.add('one_col')})}
setTimeout(fit,700);setTimeout(fit,1600);window.addEventListener('resize',function(){clearTimeout(window.__fitT);window.__fitT=setTimeout(fit,200)});})();

/* desk_l2navy_1225: desktop too — 2nd-level entry cards navy with orange arrow, 3rd-level rows get orange arrow (same look as mobile) */
(function(){if(window.__deskL2)return;window.__deskL2=1;var S='html body .fw_hero_strip .fw_strip';var st=document.createElement('style');
st.textContent='@media(min-width:641px){'+S+'.strip_l2{gap:14px!important;background:transparent!important;box-shadow:none!important}'+S+'.strip_l2>li:before{display:none!important}'+S+'.strip_l2>li{background:#243B5E!important;border:0!important;border-bottom:3px solid #f37021!important;border-radius:10px!important;box-shadow:0 8px 20px rgba(20,30,50,.28)!important}'+S+'.strip_l2>li,'+S+'.strip_l2>li *{color:#fff!important}'+S+'.strip_l2 a,'+S+':not(.strip_l2) li a{display:flex!important;justify-content:space-between;align-items:center;gap:10px;width:100%}'+S+'.strip_l2 a:after{content:"→";color:#ffb489;font-weight:800;flex:0 0 auto}'+S+':not(.strip_l2) li a:after{content:"→";color:#f37021;font-weight:800;flex:0 0 auto}'+S+':not(.strip_l2)>li{display:flex!important;align-items:center!important}}';
document.head.appendChild(st);
function mark(){document.querySelectorAll('.fw_hero_strip .fw_strip').forEach(function(s){if(s.classList.contains('strip_l2'))return;var li=s.querySelector('li');if(li&&parseFloat(getComputedStyle(li).borderTopWidth)>=3)s.classList.add('strip_l2')})}
setTimeout(mark,300);setTimeout(mark,1200);})();
/* strip_nowrap_1225: desktop strip names stay on one line; shrink font only if needed */
(function(){var s=document.createElement('style');s.textContent='@media(min-width:641px){ul.fw_strip>li b{white-space:nowrap}}';document.head.appendChild(s);
function fit(){if(innerWidth<641)return;document.querySelectorAll('ul.fw_strip').forEach(function(ul){var bs=[].slice.call(ul.querySelectorAll(':scope>li b'));if(!bs.length)return;bs.forEach(function(b){b.style.fontSize=''});var f=parseFloat(getComputedStyle(bs[0]).fontSize);var ok=function(){return bs.every(function(b){return b.getBoundingClientRect().right<=b.closest('li').getBoundingClientRect().right-34})};while(!ok()&&f>14){f-=.5;bs.forEach(function(b){b.style.fontSize=f+'px'})}})}
setTimeout(fit,700);setTimeout(fit,1600);addEventListener('resize',function(){clearTimeout(fit.t);fit.t=setTimeout(fit,200)})})();
/* scn_align_1225: hub pages photo block aligns with heading/cards column */
(function(){var s=document.createElement('style');s.textContent='html.pg_hub .fw_content>.scn{max-width:none!important;margin-left:24px!important;margin-right:24px!important}';document.head.appendChild(s)})();
/* l1_faq_1225: L1 hub pages show FAQ (collapsed) below entry cards and photos */
(function(){var h=document.documentElement;if(!/\bpg_hub\b/.test(h.className)){if(document.readyState=='loading'){document.addEventListener('DOMContentLoaded',arguments.callee)}return}
var s=document.createElement('style');s.textContent='html.pg_hub .fw_content>section.fw_faq{display:block!important;margin:8px 24px 40px!important;max-width:none!important}';document.head.appendChild(s);
function go(){document.querySelectorAll('html.pg_hub .fw_content>section.fw_faq details[open]').forEach(function(d){d.removeAttribute('open')})}
if(document.readyState=='loading')document.addEventListener('DOMContentLoaded',go);else go()})();
/* res_herosame_1225: /res hero same height as other L1 pages (520 desktop / 428 mobile) */
(function(){if(location.pathname.replace(/\/$/,'')!=='/res')return;var s=document.createElement('style');s.textContent='.fw_hero_full{min-height:0!important;height:520px!important;box-sizing:border-box}.fw_hero_full>.fw_wrap{min-height:0!important;height:100%;box-sizing:border-box}.fw_hero_strip{margin-bottom:8px!important}@media(max-width:640px){.fw_hero_full{height:428px!important}}';document.head.appendChild(s)})();
