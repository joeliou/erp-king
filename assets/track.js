/* P029 官網訪客路徑（自家版）：記第一次來源、看過哪些頁、每頁停多久；送出表單時一起帶上。
   只存在訪客自己的瀏覽器；每頁離開時送一筆到 /api/hit.php。本機 8889 預覽不送。 */
(function () {
  var W = window, D = document, LS;
  try { LS = W.localStorage; LS.setItem('_qk', '1'); } catch (e) { LS = null; }
  function get(k, d) { try { var v = LS && LS.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function put(k, v) { try { LS && LS.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var local = /^(localhost|127\.|192\.168\.|10\.)/.test(location.hostname) || location.port === '8889';

  var vid = get('qk_vid');
  if (!vid) { vid = 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); put('qk_vid', vid); }

  // 這次進來的來源
  var q = new URLSearchParams(location.search), utm = [];
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid', 'src'].forEach(function (k) { if (q.get(k)) utm.push(k + '=' + q.get(k).slice(0, 80)); });
  var ref = D.referrer && D.referrer.indexOf(location.host) < 0 ? D.referrer.slice(0, 300) : '';
  function kind(r, u) {
    if (/gclid|utm_medium=cpc|utm_medium=paid/i.test(u)) return 'Google 廣告';
    if (/fbclid/i.test(u)) return 'Facebook';
    if (/utm_source=([^&]+)/i.test(u)) return u.match(/utm_source=([^&]+)/i)[1];
    if (!r) return '直接輸入／書籤';
    if (/google\./i.test(r)) return 'Google 搜尋';
    if (/bing\.|yahoo\./i.test(r)) return 'Bing／Yahoo 搜尋';
    if (/chatgpt|openai|perplexity|claude\.ai|gemini|copilot/i.test(r)) return 'AI 助理';
    if (/line\.me|lin\.ee/i.test(r)) return 'LINE';
    if (/facebook|instagram|fb\./i.test(r)) return 'Facebook／IG';
    if (/youtube/i.test(r)) return 'YouTube';
    try { return new URL(r).hostname; } catch (e) { return '其他網站'; }
  }
  var first = get('qk_first');
  if (!first) { first = { src: kind(ref, utm.join('&')), ref: ref, landing: location.pathname, utm: utm.join('&'), t: Date.now() }; put('qk_first', first); }

  // 瀏覽路徑（最多留 40 頁）
  var path = get('qk_path', []);
  path.push({ p: location.pathname, t: Date.now(), s: 0 });
  if (path.length > 40) path = path.slice(-40);
  put('qk_path', path);
  var t0 = Date.now(), visible = 0, lastShow = Date.now(), sent = false;
  function secs() { return Math.round((visible + (D.visibilityState === 'visible' ? Date.now() - lastShow : 0)) / 1000); }
  D.addEventListener('visibilitychange', function () {
    if (D.visibilityState === 'hidden') { visible += Date.now() - lastShow; send(); } else { lastShow = Date.now(); sent = false; }
  });
  W.addEventListener('pagehide', send);
  function send() {
    var s = Math.round(visible / 1000) || secs();
    var pp = get('qk_path', []); if (pp.length) { pp[pp.length - 1].s = s; put('qk_path', pp); }
    if (sent || local || !navigator.sendBeacon) return; sent = true;
    var body = JSON.stringify({ vid: vid, p: location.pathname, title: D.title.split('｜')[0].slice(0, 100), s: s, ref: ref, first: first.src, utm: utm.join('&') });
    try { navigator.sendBeacon('/api/hit.php', new Blob([body], { type: 'application/json' })); } catch (e) {}
  }

  function pathText() {
    var pp = get('qk_path', []); pp[pp.length - 1].s = secs();
    return pp.map(function (x) { return x.p + '｜' + (x.s || 0) + '秒'; }).join(' > ');
  }
  // 表單送出：補齊隱藏欄位再送到 /api/lead.php；回傳 Promise<{ok,msg}>
  W.qkLead = function (f) {
    var pp = get('qk_path', []), prev = pp.length > 1 ? pp[pp.length - 2].p : '';
    var set = function (n, v) { if (f.elements[n]) f.elements[n].value = v || ''; };
    set('vid', vid); set('first_src', first.src); set('first_ref', first.ref); set('landing', first.landing);
    set('utm', first.utm || utm.join('&')); set('path', pathText()); set('src', q.get('src') || prev);
    var fd = new FormData(f);
    ['topic', 'time', 'industry'].forEach(function (n) {
      var v = [].map.call(f.querySelectorAll('input[name=' + n + ']:checked'), function (i) { return i.value; });
      fd.set(n, v.join('、'));
    });
    if (local) return Promise.resolve({ ok: true, msg: 'local' });
    return fetch('/api/lead.php', { method: 'POST', body: fd, credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .catch(function () { return { ok: false, msg: '' }; });
  };
})();
