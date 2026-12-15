(() => {
  const I18N = window.SHAHEEN_I18N;
  let currentLang = localStorage.getItem("shaheen_lang") || "en";
  if (!I18N[currentLang]) currentLang = "en";

  let activeFilter = "all";
  let activeHudMode = "guard";

  const MODULE_ICONS = {
    guard: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    safety: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 18a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v2z"/><path d="M10 10V5a2 2 0 1 1 4 0v5"/><path d="M4 15v-3a8 8 0 0 1 16 0v3"/></svg>`,
    retail: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
    auto: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>`,
    kitchen: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>`,
    inspect: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="M11 8v6"/><path d="M8 11h6"/></svg>`,
    face: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="10" r="3"/><path d="M7 18a5 5 0 0 1 10 0"/></svg>`,
    agro: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`
  };

  function getNested(obj, path) {
    return path.split(".").reduce((acc, part) => (acc ? acc[part] : undefined), obj);
  }

  function renderModules(t) {
    const grid = document.getElementById("modulesGrid");
    if (!grid) return;
    grid.innerHTML = t.solutions.cards
      .map((card) => {
        const hiddenClass = activeFilter !== "all" && card.cat !== activeFilter ? " hidden" : "";
        return `
          <article class="module-card${hiddenClass}" data-cat="${card.cat}">
            <div class="module-top">
              <div class="module-icon">${MODULE_ICONS[card.id] || ""}</div>
              <span class="module-badge">${card.badge}</span>
            </div>
            <h3>${card.name}</h3>
            <p>${card.desc}</p>
            <div class="module-tags">
              ${card.tags.map((tag) => `<span class="module-tag">${tag}</span>`).join("")}
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderDeployList(id, items) {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = items
      .map((item) => `<li><span class="check-dot">✓</span><span>${item}</span></li>`)
      .join("");
  }

  function applyLanguage(lang) {
    currentLang = lang;
    localStorage.setItem("shaheen_lang", lang);
    const t = I18N[lang];

    document.documentElement.lang = t.lang;
    document.documentElement.dir = t.dir;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const val = getNested(t, el.getAttribute("data-i18n"));
      if (typeof val === "string") el.textContent = val;
    });

    document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
      const val = getNested(t, el.getAttribute("data-i18n-ph"));
      if (typeof val === "string") el.setAttribute("placeholder", val);
    });

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === lang);
    });

    renderModules(t);
    renderDeployList("deployList1", t.deployment.d1List);
    renderDeployList("deployList2", t.deployment.d2List);
    renderDeployList("deployList3", t.deployment.d3List);
    updateHudAlerts();
  }

  // Language switcher listeners
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
  });

  // Module filter listeners
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter;
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.toggle("active", b === btn));
      document.querySelectorAll(".module-card").forEach((card) => {
        const match = activeFilter === "all" || card.dataset.cat === activeFilter;
        card.classList.toggle("hidden", !match);
      });
    });
  });

  // Mobile Menu
  const mobileToggle = document.getElementById("mobileToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener("click", () => {
      const open = mobileMenu.classList.toggle("open");
      mobileToggle.setAttribute("aria-expanded", String(open));
    });
    mobileMenu.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mobileMenu.classList.remove("open");
        mobileToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Pilot Booking Form
  const pilotForm = document.getElementById("pilotForm");
  const formSuccess = document.getElementById("formSuccess");
  if (pilotForm && formSuccess) {
    pilotForm.addEventListener("submit", (e) => {
      e.preventDefault();
      pilotForm.style.display = "none";
      formSuccess.classList.add("show");
    });
  }

  // Active nav link & scroll reveal
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("visible");
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  // =========================================================
  // INTERACTIVE LIVE AI CAMERA HUD SIMULATOR
  // =========================================================
  const canvas = document.getElementById("hudCanvas");
  const ctx = canvas ? canvas.getContext("2d") : null;

  const HUD_SCENES = {
    guard: {
      camId: "CAM-04 // GATE_NORTH_PERIMETER",
      zoneLabel: "RESTRICTED ZONE A",
      zone: { x: 0.56, y: 0.28, w: 0.36, h: 0.54 },
      entities: [
        { id: "TRK-104", label: "PERSON", conf: 0.98, x: 0.22, y: 0.44, vx: 0.0014, vy: 0.0005, w: 0.11, h: 0.27, color: "#22d3ee" },
        { id: "TRK-109", label: "INTRUSION", conf: 0.96, x: 0.68, y: 0.42, vx: -0.0011, vy: 0.0008, w: 0.11, h: 0.28, color: "#f43f5e" },
        { id: "TRK-112", label: "VEHICLE", conf: 0.99, x: 0.16, y: 0.72, vx: 0.0019, vy: -0.0003, w: 0.19, h: 0.16, color: "#fbbf24" }
      ],
      alerts: {
        en: [
          { type: "danger", text: "[CAM-04] Perimeter intrusion in Zone A (96.4% conf)", time: "NOW" },
          { type: "info", text: "[CAM-04] WhatsApp alert + 10s clip dispatched to Security", time: "2s ago" }
        ],
        ar: [
          { type: "danger", text: "[CAM-04] رصد تسلل في المنطقة المحظورة A (دقة 96.4%)", time: "الآن" },
          { type: "info", text: "[CAM-04] تم إرسال تنبيه واتساب + مقطع فيديو للأمن", time: "قبل 2ث" }
        ],
        tr: [
          { type: "danger", text: "[CAM-04] Bölge A çevre ihlali tespit edildi (%96.4)", time: "ŞİMDİ" },
          { type: "info", text: "[CAM-04] Güvenlik ekibine WhatsApp klibi gönderildi", time: "2sn önce" }
        ]
      }
    },
    safety: {
      camId: "CAM-11 // WAREHOUSE_BAY_02",
      zoneLabel: "FORKLIFT CORRIDOR",
      zone: { x: 0.12, y: 0.55, w: 0.76, h: 0.34 },
      entities: [
        { id: "WRK-21", label: "PPE: OK", conf: 0.99, x: 0.26, y: 0.30, vx: 0.0012, vy: 0.0004, w: 0.11, h: 0.28, color: "#10b981" },
        { id: "WRK-24", label: "NO HELMET", conf: 0.95, x: 0.64, y: 0.36, vx: -0.001, vy: 0.0005, w: 0.11, h: 0.28, color: "#f43f5e" },
        { id: "FLT-03", label: "FORKLIFT", conf: 0.97, x: 0.35, y: 0.64, vx: 0.0022, vy: 0.0001, w: 0.22, h: 0.19, color: "#fbbf24" }
      ],
      alerts: {
        en: [
          { type: "danger", text: "[CAM-11] Missing hard hat detected — Worker WRK-24", time: "NOW" },
          { type: "warn", text: "[CAM-11] Forklift proximity warning logged in Bay 02", time: "4s ago" }
        ],
        ar: [
          { type: "danger", text: "[CAM-11] مخالفة سلامة: عدم ارتداء الخوذة — العامل WRK-24", time: "الآن" },
          { type: "warn", text: "[CAM-11] تحذير اقتراب رافعة شوكية في الممر 02", time: "قبل 4ث" }
        ],
        tr: [
          { type: "danger", text: "[CAM-11] Baret ihlali tespit edildi — Personel WRK-24", time: "ŞİMDİ" },
          { type: "warn", text: "[CAM-11] Koridor 02 forklift yakınlık uyarısı kaydedildi", time: "4sn önce" }
        ]
      }
    },
    retail: {
      camId: "CAM-02 // FLAGSHIP_CHECKOUT",
      zoneLabel: "QUEUE ZONE (4 WAIT)",
      zone: { x: 0.46, y: 0.24, w: 0.44, h: 0.6 },
      entities: [
        { id: "VIS-88", label: "SHOPPER", conf: 0.97, x: 0.20, y: 0.35, vx: 0.0015, vy: 0.0007, w: 0.10, h: 0.25, color: "#22d3ee" },
        { id: "VIS-91", label: "QUEUE #1", conf: 0.98, x: 0.56, y: 0.42, vx: 0.0004, vy: -0.0003, w: 0.10, h: 0.25, color: "#fbbf24" },
        { id: "VIS-92", label: "QUEUE #2", conf: 0.96, x: 0.70, y: 0.48, vx: -0.0004, vy: 0.0003, w: 0.10, h: 0.25, color: "#fbbf24" }
      ],
      alerts: {
        en: [
          { type: "warn", text: "[CAM-02] Checkout wait > 3m 20s — Open Register #3", time: "NOW" },
          { type: "info", text: "[CAM-02] Live Footfall: 1,428 visitors today (+14%)", time: "5s ago" }
        ],
        ar: [
          { type: "warn", text: "[CAM-02] وقت الانتظار تجاوز 3 دقائق — يُنصح بفتح كاشير 3", time: "الآن" },
          { type: "info", text: "[CAM-02] إجمالي الزوار اليوم: 1,428 زائر (+14%)", time: "قبل 5ث" }
        ],
        tr: [
          { type: "warn", text: "[CAM-02] Kasa bekleme > 3dk 20sn — 3. Kasayı Açın", time: "ŞİMDİ" },
          { type: "info", text: "[CAM-02] Günlük Ziyaretçi: 1.428 kişi (+%14)", time: "5sn önce" }
        ]
      }
    },
    auto: {
      camId: "CAM-07 // MAIN_ENTRY_ANPR",
      zoneLabel: "ANPR CAPTURE LANE",
      zone: { x: 0.18, y: 0.46, w: 0.64, h: 0.42 },
      entities: [
        { id: "PLT-01", label: "34 SHN 2026", conf: 0.99, x: 0.28, y: 0.54, vx: 0.0021, vy: 0.0002, w: 0.24, h: 0.22, color: "#22d3ee" },
        { id: "PLT-02", label: "VIP ACCESS", conf: 0.98, x: 0.60, y: 0.28, vx: -0.0017, vy: 0.0004, w: 0.20, h: 0.18, color: "#10b981" }
      ],
      alerts: {
        en: [
          { type: "info", text: "[CAM-07] Plate 34 SHN 2026 verified — Gate Barrier Opened", time: "NOW" },
          { type: "info", text: "[CAM-07] Parking Occupancy: 184 / 240 bays (76.6%)", time: "3s ago" }
        ],
        ar: [
          { type: "info", text: "[CAM-07] قراءة اللوحة 34 SHN 2026 بنجاح — تم فتح البوابة", time: "الآن" },
          { type: "info", text: "[CAM-07] إشغال المواقف: 184 / 240 موقف (76.6%)", time: "قبل 3ث" }
        ],
        tr: [
          { type: "info", text: "[CAM-07] 34 SHN 2026 plakası doğrulandı — Bariyer Açıldı", time: "ŞİMDİ" },
          { type: "info", text: "[CAM-07] Otopark Doluluk: 184 / 240 araç (%76.6)", time: "3sn önce" }
        ]
      }
    }
  };

  function updateHudAlerts() {
    const list = document.getElementById("hudAlertList");
    if (!list) return;
    const scene = HUD_SCENES[activeHudMode];
    const items = scene.alerts[currentLang] || scene.alerts.en;
    list.innerHTML = items
      .map(
        (it) => `
        <div class="hud-alert-item ${it.type}">
          <span>${it.text}</span>
          <span class="hud-alert-time">${it.time}</span>
        </div>
      `
      )
      .join("");
  }

  document.querySelectorAll(".hud-mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeHudMode = btn.dataset.mode;
      document.querySelectorAll(".hud-mode-btn").forEach((b) => b.classList.toggle("active", b === btn));
      updateHudAlerts();
    });
  });

  let scanY = 0;
  function drawCornerBox(c, x, y, w, h, color) {
    const len = Math.min(w, h) * 0.24;
    c.strokeStyle = color;
    c.lineWidth = 2;
    c.fillStyle = color + "18";
    c.fillRect(x, y, w, h);

    c.beginPath();
    // Top-left
    c.moveTo(x, y + len); c.lineTo(x, y); c.lineTo(x + len, y);
    // Top-right
    c.moveTo(x + w - len, y); c.lineTo(x + w, y); c.lineTo(x + w, y + len);
    // Bottom-right
    c.moveTo(x + w, y + h - len); c.lineTo(x + w, y + h); c.lineTo(x + w - len, y + h);
    // Bottom-left
    c.moveTo(x + len, y + h); c.lineTo(x, y + h); c.lineTo(x, y + h - len);
    c.stroke();
  }

  function renderHudFrame() {
    if (!canvas || !ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(320, Math.floor(rect.width));
    const h = Math.max(200, Math.floor(rect.height));

    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Background camera feed simulation
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#050b16");
    grad.addColorStop(1, "#091529");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Perspective surveillance floor grid
    ctx.strokeStyle = "rgba(34, 211, 238, 0.08)";
    ctx.lineWidth = 1;
    const step = 34;
    for (let x = 0; x < w; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y < h; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    // Scanning AI beam
    scanY = (scanY + 1.1) % h;
    const beamGrad = ctx.createLinearGradient(0, scanY - 18, 0, scanY + 2);
    beamGrad.addColorStop(0, "rgba(34, 211, 238, 0)");
    beamGrad.addColorStop(1, "rgba(34, 211, 238, 0.16)");
    ctx.fillStyle = beamGrad;
    ctx.fillRect(0, scanY - 18, w, 20);

    const scene = HUD_SCENES[activeHudMode];

    // Detection Zone Polygon
    const zx = scene.zone.x * w;
    const zy = scene.zone.y * h;
    const zw = scene.zone.w * w;
    const zh = scene.zone.h * h;
    ctx.save();
    ctx.setLineDash([6, 5]);
    ctx.strokeStyle = "rgba(251, 191, 36, 0.65)";
    ctx.fillStyle = "rgba(251, 191, 36, 0.06)";
    ctx.lineWidth = 1.5;
    ctx.fillRect(zx, zy, zw, zh);
    ctx.strokeRect(zx, zy, zw, zh);
    ctx.restore();

    ctx.font = "600 10px 'JetBrains Mono', monospace";
    ctx.fillStyle = "#fbbf24";
    ctx.fillText(scene.zoneLabel, zx + 8, zy + 15);

    // Animated Tracked Entities
    scene.entities.forEach((ent) => {
      ent.x += ent.vx;
      ent.y += ent.vy;
      if (ent.x < 0.05 || ent.x + ent.w > 0.95) ent.vx *= -1;
      if (ent.y < 0.14 || ent.y + ent.h > 0.92) ent.vy *= -1;

      const bx = ent.x * w;
      const by = ent.y * h;
      const bw = ent.w * w;
      const bh = ent.h * h;

      drawCornerBox(ctx, bx, by, bw, bh, ent.color);

      // Center tracking crosshair
      ctx.fillStyle = ent.color;
      ctx.beginPath();
      ctx.arc(bx + bw / 2, by + bh / 2, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Label tag
      const tagText = `${ent.label} ${(ent.conf * 100).toFixed(0)}%`;
      ctx.font = "700 10px 'JetBrains Mono', monospace";
      const tw = ctx.measureText(tagText).width + 10;
      ctx.fillStyle = ent.color;
      ctx.fillRect(bx, Math.max(4, by - 18), tw, 16);
      ctx.fillStyle = "#04070e";
      ctx.fillText(tagText, bx + 5, Math.max(15, by - 6));
    });

    // Camera overlay metadata
    ctx.font = "600 10px 'JetBrains Mono', monospace";
    ctx.fillStyle = "rgba(241, 245, 249, 0.85)";
    ctx.fillText(scene.camId, 12, 20);
    const nowStr = new Date().toTimeString().slice(0, 8);
    ctx.fillStyle = "#22d3ee";
    ctx.fillText(`REC ● ${nowStr} • 41ms`, w - 150, 20);

    requestAnimationFrame(renderHudFrame);
  }

  // Initialize
  applyLanguage(currentLang);
  requestAnimationFrame(renderHudFrame);
})();
