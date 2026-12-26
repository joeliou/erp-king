/* 8889 大選單（照 8888 site_shell.js 的行為重寫）
   桌機：滑到第一階就展開面板，左欄是第二階分類（分頁籤），右側是第三階連結卡片。
   手機：☰ 選單逐層展開，每個第二階下面直接接它的第三階。
   沒有 JS 時，伺服器輸出的 <details> 選單一樣可以點開，搜尋引擎也讀得到全部連結。 */
(function () {
  'use strict';
  var header = document.querySelector('.site_header');
  if (!header) return;
  var chrome = header.closest('.site_chrome');
  var toggle = header.querySelector('.site_mobile_toggle');
  var groups = Array.prototype.slice.call(header.querySelectorAll('.site_top_group'));
  var mobileQuery = window.matchMedia('(max-width:900px)');
  var isMobile = function () { return !!(chrome && chrome.classList.contains('hs_h06')) || mobileQuery.matches; };
  var seq = 0;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function stripOverview(t) { return (t || '').replace('⌄', '').replace(/總覽\s*→\s*$/, '').trim(); }
  function linkCopy(a, cls, text) { var c = a.cloneNode(false); c.className = cls; c.textContent = text; return c; }
  function isCurrent(n) { return !!(n && n.getAttribute && n.getAttribute('aria-current') === 'page'); }

  /* 第一階沒有子選單的「免費諮詢」做成行動按鈕 */
  header.querySelectorAll('.site_top_list>li').forEach(function (li) {
    var a = li.querySelector(':scope>a,:scope>.site_label');
    if (a && /免費諮詢/.test(a.textContent)) li.classList.add('mm_cta');
  });

  /* 讀出伺服器輸出的第二階／第三階 */
  function readSections(drop) {
    return Array.prototype.map.call(drop.querySelectorAll(':scope .site_card_grid>li'), function (li) {
      var sub = li.querySelector(':scope>details.site_subgroup');
      if (!sub) {
        var node = li.querySelector(':scope>a,:scope>.site_label');
        return { label: node ? node.textContent.trim() : '', href: node && node.tagName === 'A' ? node : null, links: [], desc: li.dataset.desc || '', col: li.dataset.col || '' };
      }
      var third = sub.querySelector('.site_third');
      var links = Array.prototype.map.call(third.querySelectorAll(':scope>ul>li'), function (x) { return x.querySelector('a,.site_label'); }).filter(Boolean);
      return { label: stripOverview(sub.querySelector('summary').textContent), href: third.querySelector(':scope>a'), links: links, desc: li.dataset.desc || '', col: li.dataset.col || '' };
    });
  }

  var MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  /* 第三階的一張連結卡片：有封面圖或日期的文章做成圖片卡，標題後面接流量／曝光等級、NEW、O 標記 */
  function makeCard(node) {
    var li = el('li');
    var isLink = node.tagName === 'A';
    var card = isLink ? node.cloneNode(false) : el('span');
    card.className = 'mm_link' + (isLink ? '' : ' mm_soon');
    var meta = (node.closest('[data-menu-id]') || {}).dataset || {};
    var plain = node.textContent.trim();
    var imgCard = !!(meta.thumb || meta.date);
    if (imgCard) {
      card.classList.add('mm_imgcard');
      var fig = el('span', 'mm_thumb');
      if (meta.thumb) { var im = document.createElement('img'); var full = meta.thumb; var m_ = /\/assets\/photos\/([^\/?#]+)\.(webp|png|jpe?g)$/i.exec(full); im.src = m_ ? '/assets/img/thumb/' + m_[1] + '.webp' : full; if (m_) im.onerror = function () { im.onerror = null; im.src = full; }; im.width = 128; im.height = 88; im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; fig.append(im); }  /* 2026-12-18：選單縮圖改用 256×176 小圖 */
      card.append(fig);
      if (meta.date) {
        var p = meta.date.split('-');
        var dt = el('span', 'mm_date');
        dt.append(el('b', '', p[2]), el('span', '', ' ' + (MONTH[+p[1] - 1] || '')), el('small', '', '.' + p[0]));
        card.append(dt);
      }
    }
    card.dataset.plain = plain;
    var label = el('span', 'mm_link_label', (imgCard && meta.title) || plain);
    if (meta.grade) { var gb = el('span', 'mm_grade', meta.grade); if (meta.gradeTip) gb.title = meta.gradeTip; label.append(gb); }
    if (meta.expo) { var xb = el('span', 'mm_expo', meta.expo); if (meta.expoTip) xb.title = meta.expoTip; label.append(xb); }
    if (meta.new) label.append(el('span', 'mm_new', 'NEW'));
    if (meta.old) label.append(el('span', 'mm_old', 'O'));
    card.append(label);
    if (imgCard) card.append(el('span', 'mm_more', '進一步了解'));
    if (!isLink) card.append(el('span', 'mm_link_note', '待建立'));
    li.append(card);
    return li;
  }

  /* 同一格裡圖片卡和文字卡混在一起時，一律改回文字卡，避免大圖撐開選單 */
  function unifyCards(grid) {
    var imgs = grid.querySelectorAll('.mm_imgcard');
    if (!imgs.length || imgs.length === grid.children.length) return;
    imgs.forEach(function (c) {
      c.classList.remove('mm_imgcard');
      c.querySelectorAll('.mm_thumb,.mm_date,.mm_more').forEach(function (x) { x.remove(); });
      var lb = c.querySelector('.mm_link_label');
      if (lb && c.dataset.plain) lb.textContent = c.dataset.plain;
    });
  }

  function buildGroup(group) {
    var drop = group.querySelector(':scope>.site_dropdown');
    if (!drop) return;
    var intro = drop.querySelector('.site_dropdown_intro');
    var overview = intro ? intro.querySelector('a') : null;
    var topLabel = stripOverview(group.querySelector(':scope>summary').textContent);
    var sections = readSections(drop);

    var panel = el('div', 'mm_panel');
    var rail = el('div', 'mm_rail');
    rail.setAttribute('role', 'tablist');
    rail.setAttribute('aria-label', topLabel + '分類');
    var railHead = el('div', 'mm_rail_head');
    railHead.append(el('span', 'mm_rail_title', topLabel));
    if (overview) {
      /* 2026-12-16 總覽膠囊（B35-2）：四格圖示＋「總覽」＋分類數字＋斜上箭頭；數字依實際分類數自動算 */
      var cn = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'][sections.length] || String(sections.length);
      var ra = linkCopy(overview, 'mm_rail_all', '');
      ra.innerHTML = '<span class="mm_ga" aria-hidden="true"><i></i><i></i><i></i><i></i></span>總覽<span class="mm_gn">' + sections.length + '</span><span class="mm_gx" aria-hidden="true">↗</span>';
      ra.setAttribute('aria-label', topLabel + '總覽（' + cn + '大類）'); ra.title = topLabel + '總覽';
      railHead.append(ra);
    }
    rail.append(railHead);
    var body = el('div', 'mm_body');
    var tabs = [], panes = [];

    sections.forEach(function (s) {
      var id = 'mm' + (++seq);
      var tab = el('button', 'mm_tab');
      tab.type = 'button'; tab.id = id + 't';
      tab.setAttribute('role', 'tab'); tab.setAttribute('aria-controls', id);
      tab.append(el('span', 'mm_tab_label', s.label), el('span', 'mm_tab_count', s.links.length ? String(s.links.length) : ''));

      var pane = el('section', 'mm_pane');
      pane.id = id; pane.setAttribute('role', 'tabpanel'); pane.setAttribute('aria-labelledby', id + 't');
      var paneHead = el('div', 'mm_pane_head');
      paneHead.append(el('h3', 'mm_pane_title', s.label));
      if (s.href) {
        /* 2026-12-16 第二層總覽膠囊：同樣式但小一號、顏色淡一點；數字＝這一類的項目數 */
        var pa = linkCopy(s.href, 'mm_pane_all', '');
        pa.innerHTML = '<span class="mm_ga" aria-hidden="true"><i></i><i></i><i></i><i></i></span>總覽' + (s.links.length ? '<span class="mm_gn">' + s.links.length + '</span>' : '') + '<span class="mm_gx" aria-hidden="true">↗</span>';
        pa.setAttribute('aria-label', s.label + '總覽' + (s.links.length ? '（' + s.links.length + ' 項）' : ''));
        paneHead.append(pa);
      }
      pane.append(paneHead);

      if (s.links.length) {
        var grid = el('ul', 'mm_grid');
        s.links.forEach(function (n) { grid.append(makeCard(n)); });
        unifyCards(grid);
        pane.append(grid);
      } else if (s.href) {
        pane.append(linkCopy(s.href, 'mm_golink', '前往「' + s.label + '」 →'));
        if (s.desc) pane.append(el('p', 'mm_empty', s.desc));
      } else {
        pane.append(el('p', 'mm_empty', '這個分類的內容正在規劃中。'));
      }
      tabs.push(tab); panes.push(pane); rail.append(tab); body.append(pane);
    });

    function select(i) {
      tabs.forEach(function (t, j) {
        t.setAttribute('aria-selected', String(i === j));
        t.tabIndex = i === j ? 0 : -1;
        panes[j].hidden = i !== j;
      });
      group.dataset.mmActive = String(i);
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('mouseenter', function () { if (!isMobile()) select(i); });
      t.addEventListener('focus', function () { select(i); });
      t.addEventListener('click', function () { select(i); if (isMobile()) t.classList.toggle('mm_tab_open'); });
      t.addEventListener('keydown', function (e) {
        var step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        tabs[(i + step + tabs.length) % tabs.length].focus();
      });
    });
    /* 打開選單時，先停在目前頁面所在的分類 */
    if (tabs.length) {
      var cur = sections.findIndex(function (s) { return s.links.some(isCurrent); });
      select(cur < 0 ? 0 : cur);
    }
    /* 手機版：每個第二階後面直接接它的第三階 */
    tabs.forEach(function (t, i) {
      var copy = panes[i].cloneNode(true);
      copy.className = 'mm_pane mm_pane_mobile';
      copy.removeAttribute('id'); copy.removeAttribute('role'); copy.hidden = false;
      t.after(copy);
    });

    var menuId = (group.closest('[data-menu-id]') || {}).dataset;
    if (menuId && menuId.menuId === 'm-res') {
      resourceBar(drop, overview, topLabel, sections);
      panel.classList.add('mm_d2');
      resourcePanes(panes, sections);
    }
    panel.append(rail, body);
    drop.replaceChildren(panel);
    drop.classList.add('mm_drop');
  }

  /* 資源中心的頁面：分類標籤列固定在頁首下方（手機可左右滑） */
  function resourceBar(drop, overview, topLabel, sections) {
    var inRes = !!drop.querySelector('a[aria-current=page]') || isCurrent(overview);
    if (!inRes || document.querySelector('.mm_subbar')) return;
    var bar = el('nav', 'mm_subbar');
    bar.setAttribute('aria-label', topLabel + '分類');
    var inner = el('div', 'mm_subbar_in');
    inner.append(overview ? linkCopy(overview, 'mm_sub_home', topLabel) : el('b', 'mm_sub_home', topLabel));
    var row = el('div', 'mm_sub_row');
    sections.forEach(function (s) {
      var on = isCurrent(s.href) || s.links.some(isCurrent);
      var a = s.href ? linkCopy(s.href, 'mm_sub_tab' + (on ? ' on' : ''), s.label) : el('span', 'mm_sub_tab' + (on ? ' on' : ''), s.label);
      if (on) a.setAttribute('aria-current', 'true');
      row.append(a);
    });
    inner.append(row); bar.append(inner);
    (chrome || header).after(bar);
    var place = function () {
      var sticky = chrome && getComputedStyle(chrome).position === 'sticky';
      bar.style.top = (sticky ? chrome.getBoundingClientRect().height : 0) + 'px';
    };
    place(); window.addEventListener('resize', place);
    var on = row.querySelector('.on');
    if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
  }

  /* 資源中心下拉：總覽連結標出篇數，每個分類右邊加一欄「其他專欄新文章」 */
  function resourcePanes(panes, sections) {
    panes.forEach(function (p, i) {
      var n = sections[i].links.length, a = p.querySelector('.mm_pane_all');
      /* 2026-12-16 總覽改膠囊，數字已在膠囊裡，不再改字 */
    });
    var all = [];
    sections.forEach(function (s, si) {
      s.links.forEach(function (n) {
        var m = (n.closest('[data-menu-id]') || {}).dataset || {};
        if (n.tagName === 'A' && m.date) all.push({ si: si, href: n.getAttribute('href'), title: m.title || n.textContent.trim(), date: m.date, thumb: m.thumb || '', cat: s.label });
      });
    });
    all.sort(function (a, b) { return b.date.localeCompare(a.date); });
    panes.forEach(function (p, i) {
      var list = all.filter(function (x) { return x.si !== i; }).slice(0, 9);
      if (!list.length) return;
      var main = el('div', 'mm_pane_main');
      while (p.firstChild) main.append(p.firstChild);
      var side = el('aside', 'mm_side');
      side.append(el('b', 'mm_side_h', '其他專欄新文章'));
      list.forEach(function (x) {
        var a = document.createElement('a'); a.className = 'mm_side_item'; a.href = x.href;
        var th = el('i', 'mm_side_th');
        if (x.thumb) { var im = document.createElement('img'); im.src = x.thumb; im.alt = ''; im.width = 64; im.height = 44; im.loading = 'lazy'; th.append(im); } else th.textContent = 'QUICKIN';
        var tx = el('span', 'mm_side_tx');
        tx.append(el('span', 'mm_side_t', x.title), el('small', 'mm_side_d', x.cat + '・' + x.date.replace(/-/g, '/')));
        a.append(th, tx); side.append(a);
      });
      p.classList.add('mm_has_side'); p.append(main, side);
    });
  }

  /* 2026-12-18：大選單改成「用到才組」：滑到、點到、鍵盤移到那一組才組面板，
     頁面一開始的元素少很多（搜尋引擎、AI 讀到的就是伺服器輸出的那一份選單，不會重複兩份）。
     資源中心的頁面要顯示分類列，所以那一組一開始就組。 */
  var built = [];
  var keep = [];
  function ensure(g) {
    if (built.indexOf(g) >= 0) return; built.push(g);
    var d = g.querySelector(':scope>.site_dropdown'); g._orig = d ? d.innerHTML : null;
    buildGroup(g);
  }
  /* 關起來就拆回伺服器原本那份，頁面元素維持精簡（健檢工具量的時候不會多出整份大選單） */
  function teardown(g) {
    var i = built.indexOf(g); if (i < 0 || keep.indexOf(g) >= 0 || g._orig == null) return;
    var d = g.querySelector(':scope>.site_dropdown'); if (!d) return;
    d.innerHTML = g._orig; d.classList.remove('mm_drop'); built.splice(i, 1);
  }
  groups.forEach(function (g) {
    var d = (g.closest('[data-menu-id]') || {}).dataset;
    if (d && d.menuId === 'm-res' && g.querySelector('a[aria-current=page]')) { ensure(g); keep.push(g); }
  });

  /* 開關：桌機滑入開啟，點擊也可；手機用 ☰ */
  var mask = chrome ? chrome.querySelector('.site_drawer_mask') : null;
  function setMobileMenu(open) {
    if (mask) mask.hidden = !open;
    header.dataset.mobileOpen = String(open);
    if (toggle) { toggle.setAttribute('aria-expanded', String(open)); toggle.textContent = open ? '✕ 關閉' : '☰ 選單'; }
    if (!open) groups.forEach(function (g) { g.open = false; });
  }
  if (mask) mask.addEventListener('click', function () { setMobileMenu(false); });
  if (toggle) toggle.addEventListener('click', function () { setMobileMenu(toggle.getAttribute('aria-expanded') !== 'true'); });

  groups.forEach(function (g) {
    var summary = g.querySelector(':scope>summary');
    var timer;
    summary.addEventListener('click', function () { ensure(g); }, true);
    g.addEventListener('focusin', function () { ensure(g); });
    g.addEventListener('touchstart', function () { ensure(g); }, { passive: true });
    summary.setAttribute('aria-expanded', String(g.open));
    g.addEventListener('toggle', function () {
      if (g.open) ensure(g);
      else setTimeout(function () { if (!g.open && !g.matches(':hover') && !g.contains(document.activeElement)) teardown(g); }, 600);
      summary.setAttribute('aria-expanded', String(g.open));
      if (g.open) groups.forEach(function (x) { if (x !== g) x.open = false; });
    });
    g.addEventListener('mouseenter', function () { if (isMobile()) return; clearTimeout(timer); timer = setTimeout(function () { ensure(g); g.open = true; }, 220); });
    g.addEventListener('mouseleave', function () { if (isMobile()) return; clearTimeout(timer); timer = setTimeout(function () { g.open = false; }, 180); });
    summary.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown') return;
      e.preventDefault(); g.open = true;
      var first = g.querySelector('.mm_tab'); if (first) first.focus();
    });
  });
  /* 視窗失焦（切到別的視窗或點瀏覽器外掛）就收起並拆掉面板 */
  window.addEventListener('blur', function () { groups.forEach(function (g) { g.open = false; teardown(g); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var open = groups.find(function (g) { return g.open; });
    if (open) { open.open = false; open.querySelector('summary').focus(); }
    else if (toggle && toggle.getAttribute('aria-expanded') === 'true') { setMobileMenu(false); toggle.focus(); }
  });
  document.addEventListener('click', function (e) { if (!header.contains(e.target)) groups.forEach(function (g) { g.open = false; }); });
})();
