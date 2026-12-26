// 頁籤／按鈕切換：內容全部已寫在 HTML，這裡只切換顯示。沒有 JS 時所有內容照樣全部顯示。
document.querySelectorAll('[data-fw-tabs]').forEach(function (box) {
  var tabs = box.querySelectorAll('[role=tab]');
  box.classList.add('fw_js');
  function pick(t) {
    tabs.forEach(function (x) {
      var on = x === t, p = document.getElementById(x.getAttribute('aria-controls'));
      x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
      if (p) p.classList.toggle('is-active', on);
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pick(t); });
    t.addEventListener('keydown', function (e) {
      var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (d) { e.preventDefault(); var n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); pick(n); }
    });
  });
  pick(tabs[0]);
});
// F02 左側章節目錄：捲動時高亮目前所在章節（連結本身是一般錨點，沒有 JS 也能點）
(function () {
  var nav = document.querySelector('.fw_chap'); if (!nav) return;
  var head = document.querySelector('.site_chrome');
  function setHead() { document.documentElement.style.setProperty('--fw-head', (head ? Math.round(head.getBoundingClientRect().height) : 80) + 'px'); }
  setHead(); window.addEventListener('resize', setHead);
  var links = [].slice.call(nav.querySelectorAll('a'));
  var secs = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  function update() {
    var line = window.innerHeight * 0.35, cur = 0;
    secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= line) cur = i; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {   // 捲到底：最後一段
      for (var i = secs.length - 1; i >= 0; i--) if (secs[i] && secs[i].getBoundingClientRect().top < window.innerHeight) { cur = i; break; }
    }
    links.forEach(function (a, i) {
      var on = i === cur; a.classList.toggle('is-current', on);
      if (on) { a.setAttribute('aria-current', 'location'); if (nav.scrollWidth > nav.clientWidth) nav.scrollLeft = a.offsetLeft - 24; }
      else a.removeAttribute('aria-current');
    });
  }
  var ticking = false;
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; update(); }); } }, { passive: true });
  update();
})();
// F16 分類篩選：所有卡片都在 HTML 裡，按鈕只切換顯示
document.querySelectorAll('[data-fw-filter]').forEach(function (box) {
  var btns = box.querySelectorAll('.fw_filter_bar button'), items = box.querySelectorAll('.fw_filter_list>li');
  btns.forEach(function (b) {
    b.setAttribute('aria-pressed', b.classList.contains('is-on'));
    b.addEventListener('click', function () {
      var c = b.dataset.cat;
      btns.forEach(function (x) { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); });
      items.forEach(function (li) { li.classList.toggle('is-hidden', c !== 'all' && li.dataset.cat !== c); });
    });
  });
});
// F18 示範表單：不送出資料
document.querySelectorAll('[data-fw-demo-form]').forEach(function (f) {
  f.addEventListener('submit', function (e) { e.preventDefault(); var n = f.querySelector('.fw_form_note'); if (n) n.textContent = '這是示範頁，資料沒有送出。正式頁面會串接到聯絡表單系統。'; });
});
// F30 影片：示範頁不載入外部影片，按下只提示（正式版改成點了才載入 YouTube）
document.querySelectorAll('[data-fw-video]').forEach(function (b) {
  b.addEventListener('click', function () { b.setAttribute('data-note', '示範：正式版會在這裡載入影片'); b.classList.add('is-noted'); });
});
// F35-A 公告可關閉、F36-B 複製連結
document.querySelectorAll('[data-fw-close]').forEach(function (b) { b.addEventListener('click', function () { b.closest('.fw_notice').classList.add('is-closed'); }); });
document.querySelectorAll('[data-fw-copy]').forEach(function (b) {
  b.addEventListener('click', function () {
    try { navigator.clipboard.writeText(location.href).then(function () { b.textContent = '已複製'; }, function () { b.textContent = '請手動複製網址'; }); }
    catch (e) { b.textContent = '請手動複製網址'; }
  });
});
// F20-H 評論看全文（全文本來就在 HTML，只是 CSS 截短）
document.querySelectorAll('[data-fw-more]').forEach(function (b) {
  var card = b.closest('.fw_rv'), t = card.querySelector('.fw_rv_txt');
  if (t.scrollHeight <= t.clientHeight + 2) { b.hidden = true; return; }
  b.addEventListener('click', function () { var o = card.classList.toggle('is-open'); b.textContent = o ? '收合' : '看全文'; });
});
// 「框架示範」小按鈕：點外面就收起
document.addEventListener('click', function (e) {
  document.querySelectorAll('.fw_demo_dd[open]').forEach(function (d) { if (!d.contains(e.target)) d.open = false; });
});
// 示範用：顯示／隱藏框架編號標籤
var tg = document.getElementById('fw_toggle_tags');
if (tg) tg.addEventListener('click', function () {
  var on = document.body.classList.toggle('fw_show_tags');
  tg.textContent = on ? '隱藏框架編號' : '顯示框架編號';
});
// 超過 6 項的切換區塊：依頁面換不同樣式（sw_v1 上方格狀、sw_v2 深藍側欄、sw_v3 雙欄索引、sw_v4 右側時間軸）
(function () {
  var p = location.pathname, h = 0;
  for (var i = 0; i < p.length; i++) h = (h * 31 + p.charCodeAt(i)) >>> 0;
  document.querySelectorAll('.fw_switch').forEach(function (s, k) {
    var n = s.querySelectorAll('[role=tab]').length; if (n <= 6) return;
    var c = [4, 6, 5, 3].filter(function (x) { return n % x === 0; })[0];
    var vs = ['sw_v2', 'sw_v4']; if (c) vs.push('sw_v1'); if (n % 2 === 0) vs.push('sw_v3');
    vs.sort();
    var v = vs[(h + k * 7) % vs.length];
    s.classList.add('sw_vx', v);
    if (v === 'sw_v1') s.style.setProperty('--swc', c);
  });
})();
// 創辦人的話：火箭從 2027 卡片垂直往上衝出去（依實際版面計算）
(function () {
  function go() {
    document.querySelectorAll('.fw_tpm').forEach(function (box) {
      var k6 = box.querySelector('.k6'), rk = box.querySelector('.rocket'), tp = box.querySelector('.trail path');
      if (!k6 || !rk || !tp || getComputedStyle(rk).display === 'none') return;
      var b = box.getBoundingClientRect(), r = k6.getBoundingClientRect();
      var pd = box.querySelector('.pad'), pr = pd ? pd.getBoundingClientRect() : r; var x0 = r.left - b.left + r.width / 2, y0 = pr.top - b.top - 100, W = b.width;
      var d = 'M ' + x0 + ' ' + y0 + ' L ' + x0 + ' 70';
      rk.style.offsetPath = "path('" + d + "')"; tp.setAttribute('d', d);
      /* 2008 → 2017：右側轉彎箭頭 */
      var k3 = box.querySelector('.k3'), k4 = box.querySelector('.k4'), sv = box.querySelector('.trail');
      if (k3 && k4 && sv) {
        if (!sv.querySelector('#tpmHead')) sv.insertAdjacentHTML('afterbegin', '<defs><marker id="tpmHead" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="#f37021"/></marker></defs>');
        var ut = sv.querySelector('path.ut'); if (!ut) { ut = document.createElementNS('http://www.w3.org/2000/svg', 'path'); ut.setAttribute('class', 'ut'); sv.appendChild(ut); }
        var a3 = k3.getBoundingClientRect(), a4 = k4.getBoundingClientRect();
        var xs = a3.right - b.left + 2, y3 = a3.top - b.top + a3.height / 2, y4 = a4.top - b.top + a4.height / 2, xr = xs + 40, rr = 16;
        ut.setAttribute('d', 'M ' + xs + ' ' + y3 + ' H ' + (xr - rr) + ' Q ' + xr + ' ' + y3 + ' ' + xr + ' ' + (y3 + rr) + ' V ' + (y4 - rr) + ' Q ' + xr + ' ' + y4 + ' ' + (xr - rr) + ' ' + y4 + ' H ' + (xs + 8));
        var uh = sv.querySelector('path.uth'); if (!uh) { uh = document.createElementNS('http://www.w3.org/2000/svg', 'path'); uh.setAttribute('class', 'uth'); sv.appendChild(uh); }
        uh.setAttribute('d', 'M ' + (xs - 2) + ' ' + y4 + ' l 16 -11 v 22 z');
      }
    });
  }
  go(); window.addEventListener('resize', go); window.addEventListener('load', go); setTimeout(go, 1200);
})();
