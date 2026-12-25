/* HERO — the big banner under the header (slides come from SITE.heroSlides in site-config.js)
   + the scrolling green free-delivery bar. You normally never edit this file. */
(() => {
  const S = window.SITE, NR = window.NR, id = (i) => document.getElementById(i);
  const box = id("hbBars"), dots = id("hbDots"), list = S.heroSlides || [];
  if (!box) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mk = (t, c) => { const e = document.createElement(t); if (c) e.className = c; return e; };
  let n = 0, timer, x0 = null, moved = false, arrow, more;
  const open = (s, e) => {                      // slide click -> category filter or page section
    e.preventDefault(); if (moved) { moved = false; return; }
    if (s.filter) NR.setCategory(s.filter);
    const to = s.filter ? "#shop" : s.link;
    if (to && to.startsWith("#")) document.querySelector(to).scrollIntoView({ behavior: "smooth" });
  };
  const els = list.map((s) => {
    const d = mk("div", "hb-slide");
    if (s.type === "intro") {
      d.innerHTML = `<div class="hb-intro"><h1>We’re here to assist you</h1><img class="hb-logo" src="data:image/jpeg;base64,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" alt="NaturaChem logo"><div class="hb-btnwrap"><button type="button" class="hb-arrow" aria-expanded="false">ⓘ Why we believe in chemistry <span>⌄</span></button></div><div class="hb-more" hidden><ul><li><b>Why NaturaChem?</b><br>Nature inspires. Chemistry explains. We bring you both.</li><li><b>Is 100% natural always safe?</b><br>No. Poison ivy is natural too. Safety depends on the ingredient, the dose and your skin.</li><li><b>What is a chemical?</b><br>Water. Oxygen. Vitamin C. All matter is chemistry, so “chemical-free” skincare doesn’t exist.</li><li><b>Our standard</b><br>Clear ingredients. Honest claims. Patch test first. No miracles.</li></ul><strong>NaturaChem: Inspired by Chemistry</strong></div><div class="hb-three"><a href="#shop" data-f="moisturiser">Moisturisers</a><a href="#shop" data-f="serum">Serums</a><a href="#shop" data-f="sunscreen">Sun protection</a></div></div>`;
      arrow = d.querySelector(".hb-arrow"); more = d.querySelector(".hb-more");
      d.querySelectorAll("[data-f]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); NR.setCategory(a.dataset.f); id("shop").scrollIntoView({ behavior: "smooth" }); }));
    } else {
      const a = mk("a"); a.href = s.link || "#shop"; a.setAttribute("aria-label", s.alt || "");
      a.addEventListener("click", (e) => open(s, e));
      if (s.type === "video") { const v = mk("video"); v.muted = true; v.playsInline = true; v.preload = "metadata"; v.poster = s.poster || ""; v.src = s.src; a.appendChild(v); }
      else { const im = mk("img", "hb-media"); im.src = s.src; im.alt = s.alt || ""; a.appendChild(im); }
      d.appendChild(a);
    }
    box.appendChild(d);
    const b = mk("button"); b.type = "button"; b.setAttribute("aria-label", "Slide " + (dots.children.length + 1)); b.onclick = () => show(dots.children.length && [...dots.children].indexOf(b)); dots.appendChild(b);
    return d;
  });
  function show(i) {
    clearTimeout(timer); n = (i + els.length) % els.length;
    els.forEach((x, k) => {
      x.classList.toggle("on", k === n); dots.children[k].classList.toggle("on", k === n);
      const v = x.querySelector("video"); if (v) { if (k === n && !reduce) { v.currentTime = 0; v.play().catch(() => {}); } else v.pause(); }
    });
    box.style.aspectRatio = list[n].ratio || "16/9"; box.classList.remove("open");
    if (more) { more.hidden = true; arrow.setAttribute("aria-expanded", false); }
    if (!reduce) timer = setTimeout(() => show(n + 1), 5000);   // 5 seconds per slide
  }
  if (arrow) arrow.onclick = () => { more.hidden = !more.hidden; arrow.setAttribute("aria-expanded", !more.hidden); box.classList.toggle("open", !more.hidden); clearTimeout(timer); if (more.hidden && !reduce) timer = setTimeout(() => show(n + 1), 5000); };
  box.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; moved = false; }, { passive: true });
  box.addEventListener("touchend", (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40) { moved = true; show(n + (dx < 0 ? 1 : -1)); } });
  show(0);
  // Scrolling green free-delivery bar (text from SITE.freeDelivery.barText)
  const fb = id("freeBar");
  if (fb) { const t = `<span>${window.SITE_UI.icon("truck")}${window.SITE_UI.esc(S.freeDelivery.barText)}</span>`; fb.innerHTML = `<div class="free-track">${t.repeat(8)}</div>`; }

  // Subtle December Christmas neon light strip + floating Santa sleigh + falling snow (auto-active Dec 1 - Dec 31)
  if (new Date().getMonth() === 11) {
    const hdr = id("siteHeader");
    if (hdr && !hdr.querySelector(".xmas-neon-strip")) {
      const strip = document.createElement("div");
      strip.className = "xmas-neon-strip";
      strip.setAttribute("aria-hidden", "true");
      hdr.appendChild(strip);
    }
    if (!reduce && !document.querySelector(".xmas-santa-wrap")) {
      const sw = document.createElement("div");
      sw.className = "xmas-santa-wrap";
      sw.setAttribute("aria-hidden", "true");
      sw.innerHTML = `<div class="xmas-santa"><svg viewBox="0 0 220 56" fill="currentColor" aria-hidden="true">
        <!-- Reindeer 2 (lead) -->
        <path d="M188 26c4-3 8-2 11 1l5-3c1-1 3 0 2 2l-3 4 4 2c1 1 0 3-2 3h-4l-3 7c-1 2-3 1-3-1l2-6-6 1-2 6c-1 2-3 1-3-1l2-7c-3-2-3-6 0-8zm13-6l-2-5m2 5l4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
        <!-- Reindeer 1 -->
        <path d="M142 29c4-3 8-2 11 1l5-3c1-1 3 0 2 2l-3 4 4 2c1 1 0 3-2 3h-4l-3 7c-1 2-3 1-3-1l2-6-6 1-2 6c-1 2-3 1-3-1l2-7c-3-2-3-6 0-8zm13-6l-2-5m2 5l4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
        <!-- Reins -->
        <path d="M96 34 Q138 30 186 29" fill="none" stroke="currentColor" stroke-width="1.2" opacity="0.8"/>
        <!-- Sleigh & Santa -->
        <path d="M22 42c16 4 46 4 64 0 5-1 9-4 11-8l-4-1c-2 3-5 5-9 6H30l-4-6-4 2 4 7z"/>
        <path d="M30 36h48c3 0 6-2 7-5l3-6H66l-4 5H34l-4-8H22l8 14z"/>
        <!-- Santa silhouette & hat -->
        <circle cx="52" cy="20" r="5"/>
        <path d="M44 26c2-3 14-3 16 0l2 6H42l2-6z"/>
        <path d="M47 16l5-6 6 5-11 1z"/>
        <circle cx="52" cy="9" r="2" fill="#e8c98f"/>
        <!-- Sack of gifts -->
        <ellipse cx="36" cy="25" rx="7" ry="6"/>
      </svg></div>`;
      document.body.appendChild(sw);
    }
  }
  if (new Date().getMonth() === 11 && !reduce) {
    const cv = document.createElement("canvas");
    cv.setAttribute("aria-hidden", "true");
    cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:90";
    document.body.appendChild(cv);
    const ctx = cv.getContext("2d");
    let w = 0, h = 0, flakes = [];
    const resize = () => {
      w = cv.width = window.innerWidth;
      h = cv.height = window.innerHeight;
      const target = Math.min(48, Math.max(20, Math.round(w / 32)));
      while (flakes.length < target) {
        flakes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 1.4 + Math.random() * 2.4,
          vy: 0.45 + Math.random() * 0.85,
          vx: (Math.random() - 0.5) * 0.35,
          a: 0.35 + Math.random() * 0.45,
          gold: Math.random() < 0.22
        });
      }
      if (flakes.length > target) flakes.length = target;
    };
    resize();
    window.addEventListener("resize", resize);
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.y * 0.015) * 0.25;
        if (f.y > h + 6) { f.y = -6; f.x = Math.random() * w; }
        if (f.x > w + 6) f.x = -6;
        if (f.x < -6) f.x = w + 6;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = f.gold ? `rgba(232,201,143,${f.a})` : `rgba(255,255,255,${f.a})`;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
})();
