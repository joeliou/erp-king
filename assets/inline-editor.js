/* ==========================================================================
   鈞陽系統整合｜前台「✏️ 一支筆」即時可視化編輯器（GitHub Pages 零主機版）
   支援：前台登入驗證、點選直接改文字、點圖直接換本機圖片、主色與字級微調、一鍵發布上線
   ========================================================================== */
(function () {
  "use strict";

  // 僅在公司區網（192.168.x.x / 10.x.x.x / 172.16-31.x.x）或本機環境顯示編輯鈕；外部公開網域完全隱藏
  const host = window.location.hostname || "";
  const isLanHost =
    /^192\.168\.\d{1,3}\.\d{1,3}$/.test(host) ||
    /^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host) ||
    /^172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}$/.test(host) ||
    host === "127.0.0.1" ||
    host === "localhost";
  const forceEdit = new URLSearchParams(window.location.search).get("edit") === "1";
  if (!isLanHost && !forceEdit) return;

  const REPO_OWNER = "joeliou";
  const REPO_NAME = "erp-king";
  const REPO_BRANCH = "main";
  const TOKEN_KEY = "erpking_editor_gh_token";
  const USER_KEY = "erpking_editor_gh_user";

  const state = {
    open: false,
    mode: "text", // "text" | "image" | "style"
    pendingImages: new Map(), // repoPath -> { base64, dataUrl }
    styleOverrides: { primary: "", fontScale: 100 },
  };

  // Inject isolated editor styles
  const styleEl = document.createElement("style");
  styleEl.id = "ek-editor-css";
  styleEl.textContent = `
    #ek-fab {
      position: fixed; right: 18px; bottom: 84px; z-index: 99990;
      display: inline-flex; align-items: center; gap: 6px; min-height: 44px;
      padding: 10px 16px; border-radius: 999px; border: 1px solid rgba(255,255,255,.22);
      background: #0b1f3a; color: #fff; font: 700 13px/1 "Noto Sans TC", sans-serif;
      box-shadow: 0 8px 24px rgba(11,31,58,.32); cursor: pointer;
      transition: transform .18s ease, background .18s ease;
    }
    #ek-fab:hover { transform: translateY(-2px); background: #1d4ed8; }
    #ek-bar {
      position: fixed; top: 12px; left: 50%; transform: translateX(-50%); z-index: 99995;
      display: none; flex-wrap: wrap; align-items: center; gap: 8px;
      max-width: calc(100vw - 24px); padding: 10px 14px; border-radius: 14px;
      background: rgba(11, 31, 58, .96); color: #f8fafc;
      border: 1px solid rgba(94, 234, 212, .35);
      box-shadow: 0 16px 40px rgba(0,0,0,.35);
      font: 600 13px/1.2 "Noto Sans TC", sans-serif;
    }
    #ek-bar.is-open { display: flex; }
    #ek-bar .ek-btn {
      padding: 7px 12px; border-radius: 8px; border: 1px solid rgba(255,255,255,.18);
      background: rgba(255,255,255,.08); color: #fff; cursor: pointer; font: inherit;
    }
    #ek-bar .ek-btn:hover { background: rgba(255,255,255,.18); }
    #ek-bar .ek-btn.is-active { background: #1d4ed8; border-color: #60a5fa; }
    #ek-bar .ek-btn.ek-publish { background: #0d9488; border-color: #5eead4; font-weight: 700; }
    #ek-bar .ek-btn.ek-publish:hover { background: #0f766e; }
    #ek-bar .ek-status { font-size: 12px; color: #5eead4; max-width: 240px; }
    #ek-style-pop, #ek-login-modal {
      position: fixed; z-index: 99998; background: #fff; color: #0b1f3a;
      border: 1px solid #cbd5e1; border-radius: 16px; padding: 18px 20px;
      box-shadow: 0 20px 50px rgba(11,31,58,.28); font-family: "Noto Sans TC", sans-serif;
      display: none;
    }
    #ek-style-pop { top: 72px; right: 20px; width: 280px; }
    #ek-style-pop.is-open { display: block; }
    #ek-login-modal {
      top: 50%; left: 50%; transform: translate(-50%, -50%); width: min(420px, calc(100vw - 32px));
    }
    #ek-login-modal.is-open { display: block; }
    #ek-login-modal h3, #ek-style-pop h4 { margin: 0 0 10px; font-size: 16px; }
    #ek-login-modal p { margin: 0 0 12px; font-size: 13px; color: #475569; line-height: 1.6; }
    #ek-login-modal input {
      width: 100%; box-sizing: border-box; padding: 10px 12px; border-radius: 8px;
      border: 1px solid #cbd5e1; font-size: 13px; margin-bottom: 12px;
    }
    .ek-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 10px 0; font-size: 13px; }
    body.ek-mode-text [data-ek-editable="1"] {
      outline: 1.5px dashed rgba(29, 78, 216, .45); outline-offset: 2px; border-radius: 4px; cursor: text;
    }
    body.ek-mode-text [data-ek-editable="1"]:focus {
      outline: 2px solid #0d9488; background: rgba(13, 148, 136, .08);
    }
    body.ek-mode-image img {
      outline: 2px dashed #0d9488 !important; outline-offset: 3px; cursor: pointer !important;
    }
    body.ek-mode-image img:hover { filter: brightness(1.08); }
  `;
  document.head.appendChild(styleEl);

  // Floating "✏️ 編輯" trigger button
  const fab = document.createElement("button");
  fab.id = "ek-fab";
  fab.type = "button";
  fab.title = "開啟前台編輯模式（Ctrl+Shift+E）";
  fab.setAttribute("aria-label", "開啟前台編輯模式"); fab.textContent = "✏️ 編輯";
  document.body.appendChild(fab);

  // Top floating editor toolbar
  const bar = document.createElement("div");
  bar.id = "ek-bar";
  bar.innerHTML = `
    <span style="color:#5eead4;font-weight:800;">✏️ 前台編輯</span>
    <button type="button" class="ek-btn is-active" data-ek-mode="text">改文字</button>
    <button type="button" class="ek-btn" data-ek-mode="image">換圖片</button>
    <button type="button" class="ek-btn" data-ek-mode="style">調樣式</button>
    <button type="button" class="ek-btn" id="ek-auth-btn">🔑 登入發布</button>
    <button type="button" class="ek-btn ek-publish" id="ek-publish-btn">☁️ 儲存並發布</button>
    <button type="button" class="ek-btn" id="ek-download-btn">💾 下載 HTML</button>
    <button type="button" class="ek-btn" id="ek-close-btn">✕ 結束</button>
    <span class="ek-status" id="ek-status"></span>
  `;
  document.body.appendChild(bar);

  // Style controls popover
  const stylePop = document.createElement("div");
  stylePop.id = "ek-style-pop";
  stylePop.innerHTML = `
    <h4>🎨 即時樣式微調</h4>
    <div class="ek-row">
      <label for="ek-color-primary">網站主色</label>
      <input id="ek-color-primary" type="color" value="#1d4ed8" />
    </div>
    <div class="ek-row">
      <label for="ek-font-scale">文字大小 (<span id="ek-font-val">100%</span>)</label>
      <input id="ek-font-scale" type="range" min="90" max="115" value="100" />
    </div>
    <div class="ek-row" style="justify-content:flex-end;margin-top:14px;">
      <button type="button" id="ek-style-reset" style="padding:6px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;cursor:pointer;">重設樣式</button>
    </div>
  `;
  document.body.appendChild(stylePop);

  // Login modal (GitHub Fine-grained Token)
  const loginModal = document.createElement("div");
  loginModal.id = "ek-login-modal";
  loginModal.innerHTML = `
    <h3>🔑 登入管理員發布權限</h3>
    <p>請輸入具備 <b>${REPO_OWNER}/${REPO_NAME}</b> 寫入權限的 GitHub Token（僅儲存在您這台電腦的瀏覽器中，不會外傳），登入後按「儲存並發布」即可直接更新線上網站。</p>
    <input id="ek-token-input" type="password" placeholder="github_pat_... 或 ghp_..." autocomplete="off" />
    <div class="ek-row" style="justify-content:flex-end;">
      <button type="button" id="ek-logout-btn" style="padding:8px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;cursor:pointer;">登出清除</button>
      <button type="button" id="ek-login-cancel" style="padding:8px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#f1f5f9;cursor:pointer;">取消</button>
      <button type="button" id="ek-login-save" style="padding:8px 14px;border-radius:8px;border:0;background:#1d4ed8;color:#fff;font-weight:700;cursor:pointer;">驗證並登入</button>
    </div>
  `;
  document.body.appendChild(loginModal);

  // Hidden file picker for image replacement
  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = "image/*";
  fileInput.style.display = "none";
  document.body.appendChild(fileInput);

  let activeImgTarget = null;
  const statusEl = bar.querySelector("#ek-status");
  const authBtn = bar.querySelector("#ek-auth-btn");

  function setStatus(msg) {
    if (statusEl) statusEl.textContent = msg;
  }

  function refreshAuthLabel() {
    const user = localStorage.getItem(USER_KEY);
    authBtn.textContent = user ? `✅ ${user}` : "🔑 登入發布";
  }
  refreshAuthLabel();

  function getEditableNodes() {
    const scope = document.querySelector("main") || document.body;
    return Array.from(scope.querySelectorAll("h1,h2,h3,h4,p,li b,li span,a.btn,blockquote,td,th,figcaption,summary"));
  }

  function applyMode(mode) {
    state.mode = mode;
    bar.querySelectorAll("[data-ek-mode]").forEach((b) => {
      b.classList.toggle("is-active", b.getAttribute("data-ek-mode") === mode);
    });
    document.body.classList.toggle("ek-mode-text", state.open && mode === "text");
    document.body.classList.toggle("ek-mode-image", state.open && mode === "image");
    stylePop.classList.toggle("is-open", state.open && mode === "style");

    getEditableNodes().forEach((el) => {
      if (el.closest("#ek-bar, #ek-style-pop, #ek-login-modal, #ek-fab")) return;
      if (state.open && mode === "text") {
        el.setAttribute("contenteditable", "true");
        el.setAttribute("data-ek-editable", "1");
      } else {
        el.removeAttribute("contenteditable");
        el.removeAttribute("data-ek-editable");
      }
    });

    if (mode === "text") setStatus("點選畫面上任意文字即可直接修改");
    if (mode === "image") setStatus("點選畫面上任意圖片即可從電腦換圖");
    if (mode === "style") setStatus("拖拉右側面板微調配色與字級");
  }

  function toggleEditor(forceOpen) {
    state.open = typeof forceOpen === "boolean" ? forceOpen : !state.open;
    bar.classList.toggle("is-open", state.open);
    fab.style.display = state.open ? "none" : "inline-flex";
    if (state.open) {
      applyMode(state.mode);
    } else {
      document.body.classList.remove("ek-mode-text", "ek-mode-image");
      stylePop.classList.remove("is-open");
      loginModal.classList.remove("is-open");
      getEditableNodes().forEach((el) => {
        el.removeAttribute("contenteditable");
        el.removeAttribute("data-ek-editable");
      });
    }
  }

  fab.addEventListener("click", () => toggleEditor(true));
  bar.querySelector("#ek-close-btn").addEventListener("click", () => toggleEditor(false));
  bar.querySelectorAll("[data-ek-mode]").forEach((b) => {
    b.addEventListener("click", () => applyMode(b.getAttribute("data-ek-mode")));
  });

  // Image click handler in "image" mode
  document.addEventListener(
    "click",
    (e) => {
      if (!state.open || state.mode !== "image") return;
      const img = e.target.closest("img");
      if (!img || img.closest("#ek-bar, #ek-style-pop, #ek-login-modal")) return;
      e.preventDefault();
      e.stopPropagation();
      activeImgTarget = img;
      fileInput.value = "";
      fileInput.click();
    },
    true
  );

  fileInput.addEventListener("change", () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file || !activeImgTarget) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const base64 = dataUrl.split(",")[1] || "";
      const ext = (file.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "");
      const safeName = `custom-${Date.now()}.${ext || "png"}`;
      const repoPath = `assets/media/${safeName}`;
      state.pendingImages.set(repoPath, { base64, dataUrl });
      activeImgTarget.src = dataUrl;
      activeImgTarget.removeAttribute("srcset");
      activeImgTarget.setAttribute("data-ek-new-src", `/${repoPath}`);
      setStatus(`已預覽新圖片（發布時將自動上傳 ${safeName}）`);
    };
    reader.readAsDataURL(file);
  });

  // Style controls
  function ensureCustomStyleTag() {
    let el = document.getElementById("ek-custom-theme");
    if (!el) {
      el = document.createElement("style");
      el.id = "ek-custom-theme";
      document.head.appendChild(el);
    }
    return el;
  }

  function updateCustomStyle() {
    const parts = [];
    if (state.styleOverrides.primary) {
      parts.push(`:root{--primary:${state.styleOverrides.primary};--brand:${state.styleOverrides.primary};}`);
      parts.push(`a.btn-primary,.dr_cta a{background-color:${state.styleOverrides.primary}!important;}`);
    }
    if (state.styleOverrides.fontScale !== 100) {
      parts.push(`html{font-size:${state.styleOverrides.fontScale}%;}`);
    }
    ensureCustomStyleTag().textContent = parts.join("\n");
  }

  stylePop.querySelector("#ek-color-primary").addEventListener("input", (e) => {
    state.styleOverrides.primary = e.target.value;
    updateCustomStyle();
  });
  stylePop.querySelector("#ek-font-scale").addEventListener("input", (e) => {
    state.styleOverrides.fontScale = Number(e.target.value);
    stylePop.querySelector("#ek-font-val").textContent = `${e.target.value}%`;
    updateCustomStyle();
  });
  stylePop.querySelector("#ek-style-reset").addEventListener("click", () => {
    state.styleOverrides = { primary: "", fontScale: 100 };
    stylePop.querySelector("#ek-font-scale").value = "100";
    stylePop.querySelector("#ek-font-val").textContent = "100%";
    const el = document.getElementById("ek-custom-theme");
    if (el) el.remove();
    setStatus("已重設樣式");
  });

  // Login modal actions
  authBtn.addEventListener("click", () => {
    loginModal.querySelector("#ek-token-input").value = localStorage.getItem(TOKEN_KEY) || "";
    loginModal.classList.add("is-open");
  });
  loginModal.querySelector("#ek-login-cancel").addEventListener("click", () => {
    loginModal.classList.remove("is-open");
  });
  loginModal.querySelector("#ek-logout-btn").addEventListener("click", () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    refreshAuthLabel();
    loginModal.classList.remove("is-open");
    setStatus("已登出並清除本機憑證");
  });
  loginModal.querySelector("#ek-login-save").addEventListener("click", async () => {
    const token = loginModal.querySelector("#ek-token-input").value.trim();
    if (!token) return;
    setStatus("正在驗證 GitHub 帳號...");
    try {
      const resp = await fetch("https://api.github.com/user", {
        headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" },
      });
      if (!resp.ok) throw new Error("Token 無效或權限不足");
      const user = await resp.json();
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, user.login || "已登入");
      refreshAuthLabel();
      loginModal.classList.remove("is-open");
      setStatus(`登入成功：${user.login}`);
    } catch (err) {
      setStatus(`登入失敗：${err.message}`);
    }
  });

  // Serialize clean HTML without editor UI
  function buildCleanHtml() {
    const clone = document.documentElement.cloneNode(true);
    ["#ek-fab", "#ek-bar", "#ek-style-pop", "#ek-login-modal", "#ek-editor-css"].forEach((sel) => {
      const n = clone.querySelector(sel);
      if (n) n.remove();
    });
    clone.querySelectorAll('input[type="file"][style*="display: none"]').forEach((n) => n.remove());
    const body = clone.querySelector("body");
    if (body) body.classList.remove("ek-mode-text", "ek-mode-image");
    clone.querySelectorAll("[contenteditable]").forEach((n) => n.removeAttribute("contenteditable"));
    clone.querySelectorAll("[data-ek-editable]").forEach((n) => n.removeAttribute("data-ek-editable"));
    clone.querySelectorAll("img[data-ek-new-src]").forEach((img) => {
      img.setAttribute("src", img.getAttribute("data-ek-new-src"));
      img.removeAttribute("data-ek-new-src");
    });
    return "<!DOCTYPE html>\n" + clone.outerHTML;
  }

  function currentRepoFilePath() {
    let p = window.location.pathname.replace(/^\/+|\/+$/g, "");
    if (!p) return "index.html";
    if (p.endsWith(".html") || p.endsWith(".htm")) return p;
    return `${p}/index.html`;
  }

  async function ghPutFile(token, path, base64Content, message) {
    const apiUrl = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${path}`;
    let sha = undefined;
    const getResp = await fetch(`${apiUrl}?ref=${REPO_BRANCH}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" },
    });
    if (getResp.ok) {
      const info = await getResp.json();
      sha = info.sha;
    }
    const putResp = await fetch(apiUrl, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message, content: base64Content, branch: REPO_BRANCH, sha }),
    });
    if (!putResp.ok) {
      const errTxt = await putResp.text();
      throw new Error(`上傳 ${path} 失敗 (${putResp.status}): ${errTxt.slice(0, 120)}`);
    }
  }

  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    bytes.forEach((b) => (bin += String.fromCharCode(b)));
    return btoa(bin);
  }

  // Publish to GitHub directly
  bar.querySelector("#ek-publish-btn").addEventListener("click", async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      loginModal.classList.add("is-open");
      setStatus("請先登入管理員 Token 再發布");
      return;
    }
    try {
      setStatus("正在上傳圖片與更新頁面...");
      for (const [repoPath, imgData] of state.pendingImages.entries()) {
        await ghPutFile(token, repoPath, imgData.base64, `Inline editor: upload ${repoPath}`);
      }
      const htmlPath = currentRepoFilePath();
      const cleanHtml = buildCleanHtml();
      await ghPutFile(token, htmlPath, utf8ToBase64(cleanHtml), `Inline editor: update ${htmlPath}`);
      state.pendingImages.clear();
      setStatus("✅ 已儲存並發布！約 30–60 秒後線上生效");
    } catch (err) {
      setStatus(`❌ ${err.message}`);
    }
  });

  // Local HTML download fallback
  bar.querySelector("#ek-download-btn").addEventListener("click", () => {
    const blob = new Blob([buildCleanHtml()], { type: "text/html;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = currentRepoFilePath().replace(/\//g, "_");
    a.click();
    setStatus("已下載修改後的 HTML 檔案");
  });

  // Keyboard shortcut Ctrl+Shift+E or ?edit=1
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "e") {
      e.preventDefault();
      toggleEditor();
    }
  });
  if (new URLSearchParams(window.location.search).get("edit") === "1") {
    toggleEditor(true);
  }
})();
