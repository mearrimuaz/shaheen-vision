// Shaheen Vision — language, industry tabs, menu, scroll effects and the contact form.
(function () {
  "use strict";
  const T = window.I18N;
  const LANGS = ["en", "ar", "tr"];
  const saved = localStorage.getItem("sv_lang");
  const fromBrowser = (navigator.language || "en").slice(0, 2);
  let lang = LANGS.includes(saved) ? saved : LANGS.includes(fromBrowser) ? fromBrowser : "en";
  let industry = "retail";
  const t = (k) => (T[lang] && T[lang][k]) ?? T.en[k] ?? "";
  const WHATSAPP = "905352513616"; // Shaheen Vision WhatsApp number (international format, digits only)
  const waLink = () => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t("bot.waHello"))}`;

  /* ---------- line drawings for each industry (original, simple shapes) ---------- */
  const SCENES = {
    retail: `<rect class="frame" x="10" y="10" width="280" height="200" rx="14"/>
      <rect class="shape" x="34" y="40" width="40" height="130" rx="4"/><rect class="shape" x="96" y="40" width="40" height="130" rx="4"/>
      <rect class="shape" x="204" y="120" width="66" height="50" rx="6"/>
      <circle class="shape" cx="170" cy="96" r="10"/><rect class="shape" x="160" y="108" width="20" height="36" rx="8"/>
      <circle class="shape" cx="236" cy="78" r="9"/><rect class="shape" x="227" y="89" width="18" height="30" rx="7"/>
      <rect class="hit" x="150" y="80" width="40" height="72" rx="6"/><circle class="dot" cx="190" cy="80" r="4"/>`,
    factory: `<rect class="frame" x="10" y="10" width="280" height="200" rx="14"/>
      <rect class="shape" x="160" y="70" width="110" height="100" rx="6"/><circle class="shape" cx="215" cy="120" r="26"/>
      <path class="shape" d="M30 190h240" />
      <circle class="shape" cx="96" cy="86" r="12"/><rect class="shape" x="84" y="100" width="24" height="52" rx="9"/>
      <path class="hit" d="M140 60 L285 60 L285 180 L140 180 Z"/><rect class="hit" x="78" y="68" width="36" height="32" rx="6"/>
      <circle class="dot" cx="114" cy="68" r="4"/>`,
    logistics: `<rect class="frame" x="10" y="10" width="280" height="200" rx="14"/>
      <rect class="shape" x="40" y="96" width="120" height="66" rx="6"/><rect class="shape" x="160" y="114" width="54" height="48" rx="6"/>
      <circle class="shape" cx="74" cy="168" r="12"/><circle class="shape" cx="186" cy="168" r="12"/>
      <rect class="shape" x="232" y="50" width="10" height="120"/><rect class="shape" x="242" y="60" width="40" height="8"/>
      <rect class="hit" x="168" y="146" width="40" height="14" rx="3"/><circle class="dot" cx="208" cy="146" r="4"/>`,
    kitchen: `<rect class="frame" x="10" y="10" width="280" height="200" rx="14"/>
      <rect class="shape" x="30" y="130" width="240" height="20" rx="4"/>
      <circle class="shape" cx="90" cy="84" r="12"/><path class="shape" d="M76 72 q14 -16 28 0z"/><rect class="shape" x="78" y="98" width="24" height="32" rx="8"/>
      <circle class="shape" cx="190" cy="84" r="12"/><rect class="shape" x="178" y="98" width="24" height="32" rx="8"/>
      <ellipse class="shape" cx="240" cy="170" rx="18" ry="6"/>
      <rect class="hit" x="172" y="62" width="36" height="40" rx="6"/><circle class="dot" cx="208" cy="62" r="4"/>`,
    farm: `<rect class="frame" x="10" y="10" width="280" height="200" rx="14"/>
      <path class="shape" d="M24 150h252M40 130v40M90 130v40M140 130v40M190 130v40M240 130v40" />
      <ellipse class="shape" cx="96" cy="96" rx="30" ry="16"/><circle class="shape" cx="128" cy="86" r="8"/>
      <ellipse class="shape" cx="196" cy="100" rx="26" ry="14"/><circle class="shape" cx="224" cy="92" r="7"/>
      <rect class="hit" x="160" y="76" width="76" height="42" rx="6"/><circle class="dot" cx="236" cy="76" r="4"/>`,
  };

  /* ---------- apply language ---------- */
  function applyLang(next) {
    lang = next;
    localStorage.setItem("sv_lang", lang);
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = t("meta.title");
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      // our own trusted strings: only <em> is used for accents
      el.innerHTML = t(el.dataset.i18nHtml);
    });
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
    // WhatsApp links open with a ready greeting in the visitor's language
    document.querySelectorAll("[data-wa]").forEach((a) => { a.href = waLink(); });
    if (window.botRefresh) window.botRefresh();
    if (window.rotRestart) window.rotRestart();
    if (window.orbitRefresh) window.orbitRefresh();
    document.querySelectorAll(".langs button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    showIndustry(industry, false);
  }

  /* ---------- industry tabs ---------- */
  const panel = document.getElementById("panel");
  function showIndustry(key, animate = true) {
    industry = key;
    document.querySelectorAll("#tabs [data-ind]").forEach((b) => {
      const on = b.dataset.ind === key;
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
    });
    document.getElementById("panelArt").innerHTML = `<svg class="scene" viewBox="0 0 300 220" aria-hidden="true">${SCENES[key]}</svg>`;
    document.getElementById("pLead").textContent = t(`ind.${key}.lead`);
    document.getElementById("pList").innerHTML = ["n1", "n2", "n3"].map((n) => `<li>${escapeHtml(t(`ind.${key}.${n}`))}</li>`).join("");
    document.getElementById("pOut").textContent = t(`ind.${key}.out`);
    if (animate) { panel.classList.remove("swap"); void panel.offsetWidth; panel.classList.add("swap"); }
  }
  const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const tabs = document.getElementById("tabs");
  tabs.addEventListener("click", (e) => { const b = e.target.closest("[data-ind]"); if (b) showIndustry(b.dataset.ind); });
  tabs.addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    const list = [...tabs.querySelectorAll("[data-ind]")];
    const i = list.findIndex((b) => b.dataset.ind === industry);
    const forward = (e.key === "ArrowRight") !== (document.documentElement.dir === "rtl");
    const next = list[(i + (forward ? 1 : -1) + list.length) % list.length];
    showIndustry(next.dataset.ind); next.focus();
  });

  /* ---------- header: language buttons, mobile menu, shadow on scroll, active link ---------- */
  document.querySelectorAll(".langs button").forEach((b) => b.addEventListener("click", () => applyLang(b.dataset.lang)));
  const burger = document.getElementById("burger");
  const links = document.getElementById("links");
  burger.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    burger.setAttribute("aria-expanded", String(open));
  });
  links.addEventListener("click", (e) => {
    if (e.target.closest("a")) { links.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
  });
  const top = document.getElementById("top");
  const onScroll = () => {
    top.classList.toggle("scrolled", window.scrollY > 8);
    // back at the hero: no menu item is "current"
    if (window.scrollY < window.innerHeight * 0.5) links.querySelectorAll("a.on").forEach((a) => a.classList.remove("on"));
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const navLinks = [...links.querySelectorAll("a")];
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) navLinks.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === `#${en.target.id}`));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  navLinks.forEach((a) => { const s = document.querySelector(a.getAttribute("href")); if (s) spy.observe(s); });

  /* ---------- projects filter ---------- */
  const pjFilters = document.getElementById("pjFilters");
  pjFilters.addEventListener("click", (e) => {
    const b = e.target.closest("[data-f]");
    if (!b) return;
    pjFilters.querySelectorAll("[data-f]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    document.querySelectorAll("#pjGrid .pj").forEach((card) => {
      const show = b.dataset.f === "all" || card.dataset.cat === b.dataset.f;
      card.classList.toggle("hide", !show);
      if (show) card.classList.add("in");
    });
  });

  /* ---------- reveal on scroll ---------- */
  const rev = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); rev.unobserve(en.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 70}ms`; rev.observe(el); });

  /* ---------- contact form: opens the visitor's email app with everything filled in ---------- */
  const form = document.getElementById("form");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll("[required]").forEach((el) => {
      const bad = !el.value.trim() || (el.type === "email" && !/^\S+@\S+\.\S+$/.test(el.value));
      el.classList.toggle("bad", bad);
      if (bad && ok) { el.focus(); ok = false; }
    });
    if (!ok) return;
    const f = new FormData(form);
    const lines = [
      `${t("ct.name")}: ${f.get("name")}`,
      `${t("ct.company")}: ${f.get("company")}`,
      `${t("ct.email")}: ${f.get("email")}`,
      `${t("ct.cams")}: ${f.get("cams")}`,
      `${t("ct.industry")}: ${f.get("industry")}`,
      "",
      `${t("ct.msg")}`,
      `${f.get("msg") || "-"}`,
    ];
    const subject = `${t("ct.mailSubject")} — ${f.get("company")}`;
    window.location.href = `mailto:muazmearri1@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
  });
  form.addEventListener("input", (e) => e.target.classList.remove("bad"));

  /* ---------- help chat: guided answers (no AI), WhatsApp hand-off ---------- */
  const bot = {
    btn: document.getElementById("botBtn"), panel: document.getElementById("botPanel"), log: document.getElementById("botLog"),
    form: document.getElementById("botForm"), text: document.getElementById("botText"), teaser: document.getElementById("botTeaser"),
  };
  const TOPICS = ["what", "svc", "cams", "pilot", "price", "privacy", "ind", "alerts", "human"];
  const WA_ICON = document.querySelector(".wa-ico").outerHTML;
  let botTimer;

  // The conversation is kept as data (topics, not text), so switching language re-translates it in place.
  // me: { who: "me", topic } for a tapped question, { who: "me", text } for typed text; bot: { who: "bot", topic }
  let history = [];
  let pending = false;

  function add(html, who) {
    const m = document.createElement("div");
    m.className = `msg ${who === "me" ? "me" : "bot-m"}`;
    m.innerHTML = html;
    bot.log.appendChild(m);
  }
  function answerHtml(topic) {
    let html = escapeHtml(topic ? t(`bot.t.${topic}.a`) : t("bot.fallback"));
    if (!topic || ["human", "price"].includes(topic)) html += `<br><a class="act wa" href="${waLink()}" target="_blank" rel="noopener noreferrer">${WA_ICON}${escapeHtml(t("bot.wa"))}</a>`;
    if (topic === "svc") html += `<br><a class="act go" href="#services" data-close>${escapeHtml(t("nav.services"))} →</a>`;
    if (["pilot", "price", "what", "svc"].includes(topic)) html += `<br><a class="act go" href="#contact" data-close>${escapeHtml(t("bot.form"))} →</a>`;
    return html;
  }
  function render() {
    bot.log.innerHTML = "";
    add(escapeHtml(t("bot.hello")), "bot");
    history.forEach((h) => {
      if (h.who === "me") add(escapeHtml(h.text ?? t(`bot.t.${h.topic}.q`)), "me");
      else add(answerHtml(h.topic), "bot");
    });
    if (pending) {
      const typing = document.createElement("div");
      typing.className = "typing";
      typing.innerHTML = "<span></span><span></span><span></span>";
      bot.log.appendChild(typing);
    } else {
      const q = document.createElement("div");
      q.className = "quick";
      TOPICS.forEach((k) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = t(`bot.t.${k}.q`);
        b.addEventListener("click", () => ask({ who: "me", topic: k }, k));
        q.appendChild(b);
      });
      bot.log.appendChild(q);
    }
    bot.log.scrollTop = bot.log.scrollHeight;
  }
  function ask(entry, topic) {
    history.push(entry);
    pending = true;
    render();
    clearTimeout(botTimer);
    botTimer = setTimeout(() => {
      pending = false;
      history.push({ who: "bot", topic: topic === undefined ? match(entry.text) : topic });
      render();
    }, 650);
  }
  // free text → the topic whose keywords appear most (current language + English)
  function match(q) {
    const s = q.toLowerCase();
    let best = null, score = 0;
    TOPICS.forEach((k) => {
      const words = `${t(`bot.kw.${k}`)},${T.en[`bot.kw.${k}`]}`.split(",").map((w) => w.trim().toLowerCase()).filter(Boolean);
      const n = words.filter((w) => s.includes(w)).length;
      if (n > score) { score = n; best = k; }
    });
    return best;
  }
  // called on every language change: same conversation, new language
  window.botRefresh = render;
  // the ↻ button: start a fresh conversation
  window.botReset = () => {
    clearTimeout(botTimer);
    history = [];
    pending = false;
    render();
  };  function openBot(open) {
    bot.panel.hidden = !open;
    bot.btn.setAttribute("aria-expanded", String(open));
    bot.btn.setAttribute("aria-label", t(open ? "bot.close" : "bot.open"));
    bot.teaser.hidden = true;
    if (open) setTimeout(() => bot.text.focus({ preventScroll: true }), 50);
  }
  bot.btn.addEventListener("click", () => openBot(bot.panel.hidden));
  document.getElementById("botClose").addEventListener("click", () => openBot(false));
  document.getElementById("botRestart").addEventListener("click", () => window.botReset());
  document.getElementById("botTeaserOpen").addEventListener("click", () => openBot(true));
  document.getElementById("botTeaserX").addEventListener("click", () => { bot.teaser.hidden = true; });
  bot.form.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = bot.text.value.trim();
    if (!q) return;
    bot.text.value = "";
    ask({ who: "me", text: q });
  });
  bot.log.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) openBot(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !bot.panel.hidden) openBot(false); });
  // greeting bubble on every page open, a few seconds after arriving (closing it only hides it for this view)
  setTimeout(() => { if (bot.panel.hidden) bot.teaser.hidden = false; }, 3000);

  /* ---------- hero headline (same as Al-Minhaj): fixed white lead, then gold words typed letter by letter,
     held, erased letter by letter, next word. Split by grapheme so Arabic marks stay on their letter. ---------- */
  const rot = (() => {
    const h1 = document.querySelector(".hero h1");
    if (!h1) return null;
    h1.removeAttribute("data-i18n-html"); // the typewriter owns this heading now
    h1.classList.add("rot");
    h1.innerHTML = '<span class="rot-lead"></span><br><span class="rot-line" aria-hidden="true"><span class="rot-w text-shine"></span><i class="caret"></i></span>';
    const L = h1.querySelector(".rot-lead"), W = h1.querySelector(".rot-w");
    const S = document.getElementById("heroSub"); // paragraph that matches the typed word (hero.dN)
    const sub = (n) => t(`hero.d${n}`) || t("hero.sub");
    const scenes = document.querySelectorAll("#scenes .sc"); // hero lens scene n matches typed word n
    function showSub(n, animate) {
      scenes.forEach((s, k) => s.classList.toggle("on", k === (n - 1) % scenes.length));
      if (!S) return;
      if (!animate || still) { S.textContent = sub(n); return; }
      S.classList.add("out");
      setTimeout(() => { S.textContent = sub(n); S.classList.remove("out"); }, 350);
    }
    function fitSub() {
      if (!S) return;
      S.style.minHeight = "";
      const keep = S.textContent; let max = 0;
      for (let n = 1; T.en[`hero.w${n}`]; n++) { S.textContent = sub(n); max = Math.max(max, S.offsetHeight); }
      S.textContent = keep; S.style.minHeight = `${max}px`;
    }
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const TYPE = 85, DEL = 45, HOLD = 1800, GAP = 350;
    let i = 0, timer, run = 0;
    const words = () => { const out = []; for (let n = 1; T.en[`hero.w${n}`]; n++) out.push(t(`hero.w${n}`)); return out; };
    const seg = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
    const graphemes = (s) => (seg ? Array.from(seg.segment(s), (x) => x.segment) : Array.from(s));
    const wait = (ms, id) => new Promise((res, rej) => { timer = setTimeout(() => (id === run ? res() : rej()), ms); });
    // reserve the height of the longest word so the page below never jumps
    function fit() {
      h1.style.minHeight = "";
      const keep = W.textContent;
      let max = 0;
      words().forEach((w) => { W.textContent = w; max = Math.max(max, h1.offsetHeight); });
      W.textContent = keep;
      h1.style.minHeight = `${max}px`;
    }
    async function loop(id) {
      let first = true; // start() has already shown this word's paragraph
      try {
        for (;;) {
          const list = words(), chars = graphemes(list[i % list.length]);
          if (!first) showSub((i % list.length) + 1, true);
          first = false;
          if (still) { W.textContent = chars.join(""); await wait(3500, id); }
          else {
            for (let c = 1; c <= chars.length; c++) { W.textContent = chars.slice(0, c).join(""); await wait(TYPE, id); }
            await wait(HOLD, id);
            for (let c = chars.length - 1; c >= 0; c--) { W.textContent = chars.slice(0, c).join(""); await wait(DEL, id); }
            await wait(GAP, id);
          }
          i++;
        }
      } catch { /* restarted (language change) */ }
    }
    function start() {
      clearTimeout(timer); run++;
      L.textContent = t("hero.lead");
      h1.setAttribute("aria-label", `${t("hero.lead")} ${words().join(" · ")}`);
      W.textContent = "";
      fit(); fitSub(); showSub((i % words().length) + 1, false); loop(run);
    }
    const refit = () => { fit(); fitSub(); };
    let rs; window.addEventListener("resize", () => { clearTimeout(rs); rs = setTimeout(refit, 200); });
    if (document.fonts) document.fonts.ready.then(refit); // re-measure once the web fonts have loaded
    return { start };
  })();
  window.rotRestart = () => rot && rot.start();

  /* ---------- orbiting status labels: 4 slots circle the logo, each swaps to the next message in turn ---------- */
  const orbit = (() => {
    const pings = [...document.querySelectorAll("#orbit .ping")];
    if (!pings.length) return null;
    // kind of each message eye.m1..m12 (sets the dot colour)
    const KIND = ["ai", "elec", "elec", "soft", "ai", "soft", "robot", "elec", "ai", "elec", "elec", "ai"];
    const count = () => { let n = 0; while (T.en[`eye.m${n + 1}`]) n++; return n; };
    const shown = pings.map((_, k) => k * 3);   // spread the starting messages across the pool
    let next = pings.length, tick = 0, timer;
    function paint(k) {
      const m = shown[k] % count();
      pings[k].querySelector(".ping-t").textContent = t(`eye.m${m + 1}`);
      pings[k].className = `ping k-${KIND[m] || "ai"}`;
    }
    function step() {
      const k = tick++ % pings.length;
      shown[k] = next++ % count();
      pings[k].classList.add("swap");
      setTimeout(() => { paint(k); }, 250);
    }
    return {
      refresh() { pings.forEach((_, k) => paint(k)); },
      start() { clearInterval(timer); this.refresh(); if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) timer = setInterval(step, 2200); },
    };
  })();
  if (orbit) orbit.start();
  window.orbitRefresh = () => orbit && orbit.refresh();

  /* ---------- night mode: the button flips it and remembers; without a saved choice it follows the device ---------- */
  const themeBtn = document.getElementById("themeBtn");
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  function setTheme(dark, save) {
    if (dark) document.documentElement.dataset.theme = "dark"; else delete document.documentElement.dataset.theme;
    if (themeBtn) themeBtn.setAttribute("aria-pressed", String(dark));
    if (themeMeta) themeMeta.content = dark ? "#03100c" : "#022c22";
    if (save) try { localStorage.setItem("sv_theme", dark ? "dark" : "light"); } catch { /* private mode */ }
  }
  setTheme(document.documentElement.dataset.theme === "dark", false);
  if (themeBtn) themeBtn.addEventListener("click", () => setTheme(document.documentElement.dataset.theme !== "dark", true));
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
    let saved = null; try { saved = localStorage.getItem("sv_theme"); } catch { /* ignore */ }
    if (!saved) setTheme(e.matches, false);
  });

  /* ---------- stay up to date: browsers may keep an old copy of the page (GitHub Pages caches ~10 min).
     Ask the server for the current page, bypassing the cache; if it lists a newer app.js version, reload once. ---------- */
  (function autoUpdate() {
    const mine = (document.querySelector('script[src*="app.js?v="]') || {}).src?.split("v=")[1];
    if (!mine || !window.fetch) return;
    async function check() {
      try {
        // cache: "reload" fetches from the network and refreshes the browser's stored copy, so the reload below gets the new page
        const res = await fetch(location.pathname, { cache: "reload" });
        const live = (await res.text()).match(/app\.js\?v=(\w+)/)?.[1];
        if (live && live !== mine && sessionStorage.getItem("sv_reloaded_for") !== live) {
          sessionStorage.setItem("sv_reloaded_for", live); // never loop: one reload per new version
          location.reload();
        }
      } catch { /* offline: keep the current page */ }
    }
    setTimeout(check, 1500);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
  })();

  applyLang(lang);
})();
