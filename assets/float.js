/* 2026-12-18 全站浮動按鈕（JOE 選第 4 種）：左下＝聯絡（點開：打電話／預約諮詢／LINE），右下＝回到頂端
   平常是透明描框，點開才變橘色。電話一律國際格式；依訪客時區把越南據點排前面（城市級需要 IP 服務，之後再加） */
;(function(){
if(window.__qkfloat)return;window.__qkfloat=1;
var OFF=[{k:'tc',c:'台中總公司',n:'+886 4 2312 5656',t:'+886423125656'},{k:'tp',c:'新北',n:'+886 2 2999 6650',t:'+886229996650'},{k:'ks',c:'高雄',n:'+886 7 222 0221',t:'+88672220221'},{k:'hcm',c:'越南・胡志明',n:'+84 28 3962 6868',t:'+842839626868'},{k:'hn',c:'越南・河內',n:'+84 24 3678 1166',t:'+842436781166'}];
var near='';try{var tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';if(/Ho_Chi_Minh|Saigon/.test(tz))near='hcm';}catch(e){}
try{var g=localStorage.getItem('qk_near');if(g)near=g;}catch(e){}
var list=OFF.slice();if(near)list.sort(function(a,b){return (b.k===near)-(a.k===near)});
var css='.qkf,.qkf *{box-sizing:border-box;font-family:inherit}'
+'.qkf-b{position:fixed;bottom:18px;z-index:9990;width:50px;height:50px;border-radius:50%;display:grid;place-items:center;cursor:pointer;border:0;padding:0;-webkit-tap-highlight-color:transparent;transition:transform .15s,opacity .25s,background .2s}'
+'.qkf-b:active{transform:scale(.92)}.qkf-b svg{width:24px;height:24px;display:block}'
+'.qkf-ct{left:2px;width:44px;color:#F37021;background:none}.qkf-ct svg{width:30px;height:30px;filter:drop-shadow(0 0 2px #fff) drop-shadow(0 0 4px rgba(255,255,255,.95))}'
+'.qkf-ct.on{color:#E2620F}'
+'.qkf-up{right:2px;width:44px;background:none;color:#F37021;opacity:0;pointer-events:none}.qkf-up.show{opacity:1;pointer-events:auto}'
+'.qkf-up svg{width:30px;height:30px;filter:drop-shadow(0 0 2px #fff) drop-shadow(0 0 4px rgba(255,255,255,.95))}'
+'.qkf-dim{position:fixed;inset:0;z-index:9988;background:rgba(20,20,30,.15);opacity:0;pointer-events:none;transition:.2s}.qkf-dim.on{opacity:1;pointer-events:auto}'
+'.qkf-m{position:fixed;left:12px;bottom:80px;z-index:9989;display:flex;flex-direction:column;gap:9px;align-items:flex-start;opacity:0;transform:translateY(12px) scale(.97);transform-origin:left bottom;pointer-events:none;transition:.22s;max-height:calc(100vh - 110px);overflow:auto}'
+'.qkf-m.on{opacity:1;transform:none;pointer-events:auto}'
+'.qkf-g{background:rgba(255,255,255,.62);-webkit-backdrop-filter:blur(16px) saturate(1.6);backdrop-filter:blur(16px) saturate(1.6);border:1px solid rgba(255,255,255,.8);box-shadow:0 6px 22px rgba(20,20,40,.18),inset 0 1px 0 rgba(255,255,255,.9)}'
+'.qkf-m>a,.qkf-m>button{display:flex;align-items:center;gap:9px;height:48px;padding:0 18px;border-radius:24px;font-size:17px;font-weight:700;white-space:nowrap;text-decoration:none;color:#1f2328;cursor:pointer;font-family:inherit}'
+'.qkf-m svg{width:21px;height:21px;flex:none}.qkf-l svg{color:#06C755}.qkf-f svg{color:#E2620F}.qkf-t svg{color:#2f5fa8}'
+'.qkf-t .qkf-arr{width:16px;height:16px;color:#777;transition:transform .2s}.qkf-t.open .qkf-arr{transform:rotate(180deg)}'
+'.qkf-tels{display:none;flex-direction:column;gap:4px;padding:8px;border-radius:20px;min-width:250px}.qkf-tels.on{display:flex}'
+'.qkf-tels a{display:grid;grid-template-columns:1fr auto;gap:2px 10px;align-items:center;padding:9px 12px;border-radius:14px;text-decoration:none;color:#1f2328}'
+'.qkf-tels a:hover{background:rgba(255,255,255,.75)}.qkf-c{font-size:17px;font-weight:700}.qkf-n{font-size:15px;color:#555;grid-column:1}'
+'.qkf-tag{grid-row:1/3;grid-column:2;font-size:13px;background:#F37021;color:#fff;border-radius:999px;padding:3px 9px}.qkf-h{font-size:13px;color:#666;padding:2px 10px 4px}'
+'@media print{.qkf{display:none!important}}';
// 2026-12-18 JOE 選 B：兩顆鈕外圍一圈橘色圓框、裡面全透明（不用毛玻璃）
css+='.qkf-ct,.qkf-up{width:46px;height:46px;border:1.8px solid #F37021!important;background:none!important}.qkf-ct{left:4px;bottom:76px}.qkf-up{right:4px;bottom:76px}.qkf-ct svg,.qkf-up svg{width:24px;height:24px}.qkf-ct.on{background:#F37021!important;color:#fff}.qkf-m{left:4px;bottom:132px}';
var I={up:'<path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
chat:'<path transform="translate(0 1.4)" d="M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v6.5a2.5 2.5 0 0 1-2.5 2.5h-5.5l-4 3.2v-3.2h-.5a2.5 2.5 0 0 1-2.5-2.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
x:'<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
chev:'<path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
line:'<path fill="currentColor" d="M12 3C6.5 3 2 6.6 2 11c0 3.9 3.5 7.2 8.3 7.9.3.1.8.2.9.5.1.3.1.7 0 1l-.1.9c0 .3-.2 1 .9.5 1.1-.5 5.9-3.5 8-6C21.4 14.3 22 12.7 22 11c0-4.4-4.5-8-10-8z"/>',
form:'<path d="M7 3h7l5 5v13H7z M14 3v5h5 M10 13h6M10 17h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>',
tel:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'};
function sv(k,c){return '<svg viewBox="0 0 24 24" aria-hidden="true"'+(c?' class="'+c+'"':'')+'>'+I[k]+'</svg>'}
function build(){
 var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 var w=document.createElement('div');w.className='qkf';
 w.innerHTML='<div class="qkf-dim"></div><div class="qkf-m" role="region" aria-label="快速聯絡方式"><div class="qkf-tels qkf-g"><div class="qkf-h">選一個據點，點了直接撥號</div>'
 +list.map(function(o){return '<a href="tel:'+o.t+'" data-k="'+o.k+'"><span class="qkf-c">'+o.c+'</span><span class="qkf-n">'+o.n+'</span>'+(o.k===near?'<span class="qkf-tag">離你最近</span>':'')+'</a>'}).join('')
 +'</div><button type="button" class="qkf-g qkf-t">'+sv('tel')+'打電話'+sv('chev','qkf-arr')+'</button>'
 +'<a class="qkf-g qkf-f" href="/consult">'+sv('form')+'預約免費諮詢</a>'
 +'<a class="qkf-g qkf-l" href="https://lin.ee/sjFLU8x" target="_blank" rel="noopener">'+sv('line')+'LINE 直接聊</a></div>'
 +'<button type="button" class="qkf-b qkf-ct" aria-label="聯絡我們" aria-expanded="false">'+sv('chat')+'</button>'
 +'<button type="button" class="qkf-b qkf-up" aria-label="回到頂端">'+sv('up')+'</button>';
 document.body.appendChild(w);
 var m=w.querySelector('.qkf-m'),ct=w.querySelector('.qkf-ct'),dim=w.querySelector('.qkf-dim'),tels=w.querySelector('.qkf-tels'),tb=w.querySelector('.qkf-t'),up=w.querySelector('.qkf-up');
 function tel(on){tels.classList.toggle('on',on);tb.classList.toggle('open',on)}
 function open(on){m.classList.toggle('on',on);ct.classList.toggle('on',on);dim.classList.toggle('on',on);ct.setAttribute('aria-expanded',on);ct.innerHTML=sv(on?'x':'chat');if(!on)tel(false)}
 ct.onclick=function(){open(!m.classList.contains('on'))};dim.onclick=function(){open(false)};
 tb.onclick=function(){tel(!tels.classList.contains('on'))};
 document.addEventListener('keydown',function(e){if(e.key==='Escape')open(false)});
 up.onclick=function(){window.scrollTo({top:0,behavior:'smooth'})};
 function sc(){up.classList.toggle('show',(window.scrollY||document.documentElement.scrollTop)>400)}
 window.addEventListener('scroll',sc,{passive:true});sc();
}
if(document.body)build();else document.addEventListener('DOMContentLoaded',build);
})();
