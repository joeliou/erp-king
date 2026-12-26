/* ==========================================================================
   鈞陽系統整合（DATAKING ERP｜AI 天地匯｜雲特助）
   Interactive UI Controller
   ========================================================================== */

(function () {
  "use strict";

  // 1. Sticky Header Scroll Shadow
  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // 2. Mobile Navigation Drawer
  const menuToggle = document.querySelector(".menu-toggle");
  const primaryNav = document.querySelector(".primary-nav");
  if (menuToggle && primaryNav) {
    menuToggle.addEventListener("click", () => {
      const open = primaryNav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });

    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        primaryNav.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 3. Interactive 5-Stage ERP Transaction Pipeline
  const pipelineData = {
    order: {
      title: "01 接單｜報價轉訂單、多通路自動彙整",
      desc: "無論是業務報價單轉正式訂單、B2B 經銷商線上下單，或透過雲特助串接 momo／蝦皮／LINE 訂貨，所有單據一次進入 DATAKING ERP，免除業務與內勤重複打單與漏單風險。",
      tags: ["報價轉訂單", "客戶歷史售價查詢", "多通路訂單彙整", "信用額度檢核"]
    },
    purchase: {
      title: "02 採購｜依安全庫存與訂單需求精準採購",
      desc: "依據未交訂單、現有庫存與安全存量自動建議請購與採購數量，搭配供應商詢價比價與交期追蹤，降低缺料停工與過量採購造成的資金積壓。",
      tags: ["訂單轉採購", "安全存量提醒", "供應商詢價比價", "進貨驗收對帳"]
    },
    inventory: {
      title: "03 庫存｜多倉進出貨、效期批號與 PDA 盤點",
      desc: "即時掌握總倉、門市、委外與越南廠等多倉存量，支援批號與有效期限控管；結合 AI 天地匯 WMS 與 PDA 掃碼揀貨，大幅縮短盤點時間並將帳料誤差降至最低。",
      tags: ["多倉調撥管理", "批號與效期控管", "WMS／PDA 掃碼", "即時庫存成本"]
    },
    production: {
      title: "04 生產｜BOM 物料表、製令排程與委外加工",
      desc: "完整串聯多階 BOM、製令開立、生產領退料與委外託工，精準歸集材料、人工與製費成本，讓製造與食品加工業者即時掌握每批工單的進度與真實毛利。",
      tags: ["多階 BOM 管理", "製令與領退料", "委外加工追蹤", "成本精算分析"]
    },
    finance: {
      title: "05 財務｜應收應付、票據資金與會計總帳自動拋轉",
      desc: "銷貨與進貨單據確認後自動拋轉應收應付帳款、票據資金與會計傳票，同步支援營業稅申報與損益表產出，讓財會人員從月底對帳地獄中解放。",
      tags: ["應收應付沖帳", "票據資金預測", "自動拋轉會計傳票", "營業稅申報整合"]
    }
  };

  const pipelineCards = document.querySelectorAll(".pipeline-card[data-stage]");
  const detailTitle = document.getElementById("pipeline-detail-title");
  const detailDesc = document.getElementById("pipeline-detail-desc");
  const detailTags = document.getElementById("pipeline-detail-tags");

  pipelineCards.forEach((card) => {
    card.addEventListener("click", () => {
      const key = card.getAttribute("data-stage");
      const info = pipelineData[key];
      if (!info) return;

      pipelineCards.forEach((c) => {
        c.classList.remove("is-active");
        c.setAttribute("aria-pressed", "false");
      });
      card.classList.add("is-active");
      card.setAttribute("aria-pressed", "true");

      if (detailTitle) detailTitle.textContent = info.title;
      if (detailDesc) detailDesc.textContent = info.desc;
      if (detailTags) {
        detailTags.innerHTML = info.tags
          .map((t) => `<span class="tag-chip">${t}</span>`)
          .join("");
      }
    });
  });

  // 4. Product Matrix Tabs
  const tabBtns = document.querySelectorAll(".tab-btn[data-tab]");
  const tabPanels = document.querySelectorAll(".product-panel[data-panel]");

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-tab");
      tabBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      tabPanels.forEach((panel) => {
        panel.classList.toggle("is-active", panel.getAttribute("data-panel") === target);
      });
    });
  });

  // 5. Consultation Form Preview & Mailto Helper
  const consultForm = document.getElementById("consult-form");
  const feedbackEl = document.getElementById("consult-feedback");
  if (consultForm && feedbackEl) {
    consultForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(consultForm);
      const company = (fd.get("company") || "").toString().trim();
      const name = (fd.get("name") || "").toString().trim();
      const phone = (fd.get("phone") || "").toString().trim();
      const industry = (fd.get("industry") || "").toString().trim();
      const users = (fd.get("users") || "").toString().trim();
      const pain = (fd.get("pain") || "").toString().trim();

      const subject = encodeURIComponent(`[官網預約評估] ${company} - ${industry}`);
      const body = encodeURIComponent(
        `公司名稱：${company}\n聯絡人：${name}\n聯絡電話：${phone}\n所屬產業：${industry}\n預計使用人數：${users}\n最想優先改善的作業卡點：\n${pain}`
      );
      const mailtoHref = `mailto:service@quickin.com.tw?subject=${subject}&body=${body}`;

      feedbackEl.innerHTML =
        `已為您整理好評估摘要（${company}｜${industry}）。` +
        `您可以立即 <a href="${mailtoHref}" style="text-decoration:underline;color:#0f766e;">點此透過電子郵件寄給鈞陽顧問</a>，` +
        `或直接致電台中總部 <a href="tel:+886423125656" style="text-decoration:underline;color:#0f766e;">+886-4-2312-5656</a> 由專人安排評估。`;
      feedbackEl.classList.add("is-visible");
    });
  }
})();
