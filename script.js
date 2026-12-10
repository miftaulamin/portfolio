/* Miftaul Amin — Evidence Board portfolio interactions */
(function () {
  "use strict";
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => [...(c || document).querySelectorAll(s)];
  const now = () => new Date().toTimeString().slice(0, 8);

  /* ---------- flags ---------- */
  const won = new Set();
  function awardFlag(key) {
    if (won.has(key)) return;
    won.add(key);
    const el = $(`.flag[data-flag="${key}"]`);
    if (el) el.classList.add("won");
    $("#flagCount").textContent = `${won.size} / 3`;
    if (won.size === 3) {
      const st = $("#flagStamp");
      st.classList.add("show");
      setTimeout(() => st.classList.remove("show"), 2600);
    }
  }

  /* ---------- hero evidence board ---------- */
  const BOARD = {
    hackerone: ["HACKERONE BUG HUNT 2026 — Finalist", "Placed as a finalist in HackerOne's live bug hunt, competing against a field of security researchers — real programs, real reports, real triage."],
    technonext: ["TECHNONEXT CYBER INVASION ’25 — Finalist", "Finalist at the TechnoNext Cyber Invasion 2025 national cybersecurity competition."],
    bsc: ["B.SC. CSE — IIUC (2025–2029)", "Undergraduate computer science student at International Islamic University of Chittagong, based in Chattogram."],
    labs: ["HANDS-ON LABS — where the skills were built", "Practical, repeated practice: OWASP Juice Shop web exploitation, HackTheBox and TryHackMe environments, VulnHub machines and Metasploitable 2."],
  };
  $$("#boardSvg .node").forEach((node) => {
    const activate = () => {
      $$("#boardSvg .node").forEach((n) => n.classList.remove("active"));
      node.classList.add("active");
      const d = BOARD[node.dataset.node];
      if (d) { $("#boardDetailTitle").textContent = d[0]; $("#boardDetailText").textContent = d[1]; }
    };
    node.addEventListener("click", activate);
    node.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(); } });
  });

  /* ---------- lab tabs ---------- */
  function showLab(key) {
    $$(".lab-tab").forEach((t) => t.classList.toggle("on", t.dataset.lab === key));
    $$(".lab-panel").forEach((p) => p.classList.toggle("on", p.dataset.panel === key));
  }
  $$(".lab-tab").forEach((t) => t.addEventListener("click", () => showLab(t.dataset.lab)));
  $$("[data-goto-lab]").forEach((a) => a.addEventListener("click", () => showLab(a.dataset.gotoLab)));

  /* ---------- Lab: show the ORIGINAL projects ---------- */
  const ORIG_NOTES = {
    secmon: "Original desktop screens — use the thumbnails to inspect each panel, or open the repo to run it.",
    keshwood: "Live production store at keshwood.com — browse categories and products inside the frame.",
    sustota: "Live production app — use its demo-data entry inside the frame to explore without an account.",
  };
  $$("[data-load-original]").forEach((btn) => btn.addEventListener("click", () => {
    const panel = btn.closest(".lab-panel");
    const frame = panel?.querySelector("iframe.orig-iframe");
    const poster = panel?.querySelector(".orig-poster");
    const verdict = panel?.querySelector("[data-orig-verdict]");
    const key = panel?.dataset.panel;
    if (!frame) return;
    const spinner = panel?.querySelector(".orig-loading");
    btn.disabled = true;
    btn.textContent = "● Loading original…";
    frame.hidden = false; /* start loading now (poster + spinner stack above it) */
    frame.closest(".orig-frame")?.classList.add("loaded");
    if (spinner) spinner.hidden = false;
    if (verdict) verdict.textContent = "Loading the original project in the frame…";
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      if (spinner) spinner.hidden = true;
      if (ok) {
        frame.hidden = false;
        if (poster) poster.style.display = "none";
        btn.textContent = "● Original loaded — interact in the frame";
        if (verdict) verdict.innerHTML = `<b class="good">✓ Original loaded.</b> ${ORIG_NOTES[key] || ""}`;
      } else {
        frame.hidden = true;
        frame.removeAttribute("src");
        if (poster) poster.style.display = "";
        btn.disabled = false;
        btn.textContent = "▶ Retry loading original";
        if (verdict) verdict.innerHTML = `<b class="bad">This site won't embed here.</b> The poster above is a real screenshot of the original — use “Open full screen ↗” to use it directly.`;
      }
      if (key) awardFlag(key);
    };
    if (frame.getAttribute("src")) { finish(true); return; }
    frame.addEventListener("load", () => {
      let blocked = false;
      try { blocked = !!frame.contentDocument && frame.contentDocument.location.href.startsWith("about:blank"); } catch (e) { blocked = false; }
      setTimeout(() => finish(!blocked), blocked ? 0 : 600);
    }, { once: true });
    /* Never abort a slow load: after 12s just update the message and keep waiting. */
    setTimeout(() => {
      if (!settled && verdict) verdict.textContent = "Still loading… slow connection — the frame will appear when ready, or use “Open full screen ↗”.";
    }, 12000);
    frame.src = frame.dataset.src;
  }));
  const smMain = $("#smGalleryMain");
  if (smMain) {
    $$(".sm-thumb").forEach((t) => t.addEventListener("click", () => {
      smMain.src = t.dataset.img;
      $$(".sm-thumb").forEach((x) => x.classList.toggle("sel", x === t));
      const v = $("#secmonVerdict");
      if (v) v.innerHTML = `<b class="good">✓ Original SecMon screen:</b> ${t.dataset.label}`;
      awardFlag("secmon");
    }));
  }
  $$("[data-award]").forEach((a) => a.addEventListener("click", () => awardFlag(a.dataset.award)));

  /* ---------- arsenal filter ---------- */
  $$("#arsenalFilters .f").forEach((f) => f.addEventListener("click", () => {
    $$("#arsenalFilters .f").forEach((x) => x.classList.remove("on"));
    f.classList.add("on");
    const cat = f.dataset.filter;
    $$("#toolGrid .tool").forEach((t) => t.classList.toggle("hide", cat !== "all" && t.dataset.cat !== cat));
  }));

  /* ---------- scroll progress (red string under the header) ---------- */
  const prog = $("#scrollProgress");
  if (prog) {
    let ticking = false;
    const updProg = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - window.innerHeight;
      prog.style.transform = `scaleX(${max > 0 ? h.scrollTop / max : 0})`;
      ticking = false;
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(updProg); } }, { passive: true });
    updProg();
  }

  /* ---------- achievements board: pins pop when it scrolls in ---------- */
  const boardEl = $(".board");
  if (boardEl) {
    const bo = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { boardEl.classList.add("drawn"); bo.disconnect(); }
    }), { threshold: 0.3 });
    bo.observe(boardEl);
  }

  /* ---------- hero photo: slow, smooth tilt toward the pointer ---------- */
  const photoPanel = $(".hero-photo-panel");
  if (photoPanel && window.matchMedia("(pointer:fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let trx = 0, tryR = 0, crx = 0, cry = 0, hovering = false, tiltRaf = null;
    const tiltLoop = () => {
      crx += (trx - crx) * 0.07;
      cry += (tryR - cry) * 0.07;
      photoPanel.style.transform = `perspective(900px) rotateX(${cry}deg) rotateY(${crx}deg) rotate(-1deg)`;
      if (hovering || Math.abs(trx - crx) > 0.05 || Math.abs(tryR - cry) > 0.05) {
        tiltRaf = requestAnimationFrame(tiltLoop);
      } else { photoPanel.style.transform = ""; tiltRaf = null; }
    };
    photoPanel.addEventListener("pointerenter", () => { hovering = true; });
    photoPanel.addEventListener("pointermove", (e) => {
      const r = photoPanel.getBoundingClientRect();
      trx = ((e.clientX - r.left) / r.width - 0.5) * 7;
      tryR = ((e.clientY - r.top) / r.height - 0.5) * -5;
      if (!tiltRaf) tiltLoop();
    });
    photoPanel.addEventListener("pointerleave", () => {
      hovering = false; trx = 0; tryR = 0;
      if (!tiltRaf) tiltLoop();
    });
  }

  /* ---------- scroll reveal ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.08 });
  $$(".reveal").forEach((el) => io.observe(el));

  /* ---------- subtle card tilt (pointer-fine devices only) ---------- */
  if (window.matchMedia("(pointer:fine)").matches) {
    $$(".file, .tool, .exp-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const rx = ((e.clientY - r.top) / r.height - 0.5) * -3;
        const ry = ((e.clientX - r.left) / r.width - 0.5) * 3;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px)`;
      });
      card.addEventListener("mouseleave", () => { card.style.transform = ""; });
    });
  }
})();
