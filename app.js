(() => {
  "use strict";

  const root = document.documentElement;
  const THEME_KEY = "overseas-atlas-theme";

  /* ---------- Theme ---------- */
  const savedTheme = (() => {
    try { return localStorage.getItem(THEME_KEY); } catch { return null; }
  })();
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-v2-theme", savedTheme);
  }
  const themeToggle = document.getElementById("themeToggle");
  themeToggle?.addEventListener("click", () => {
    const next = root.getAttribute("data-v2-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-v2-theme", next);
    try { localStorage.setItem(THEME_KEY, next); } catch { /* ignore */ }
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "dark" ? "#090a0e" : "#fafaf9");
  });

  /* ---------- Header & Mobile Nav ---------- */
  const header = document.getElementById("siteHeader");
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  const onScroll = () => header?.classList.toggle("is-scrolled", window.scrollY > 24);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  menuToggle?.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!open));
    if (mobileNav) mobileNav.hidden = open;
    header?.classList.toggle("is-scrolled", !open || window.scrollY > 24);
  });
  mobileNav?.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      if (mobileNav) mobileNav.hidden = true;
      menuToggle?.setAttribute("aria-expanded", "false");
    });
  });

  /* ---------- Active Section ---------- */
  const navLinks = [...document.querySelectorAll(".site-nav a[data-link]")];
  const sections = navLinks.map((a) => document.getElementById(a.dataset.link)).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    const activeObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => a.classList.toggle("is-active", a.dataset.link === entry.target.id));
      });
    }, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });
    sections.forEach((s) => activeObserver.observe(s));
  }

  /* ---------- Scroll Reveal ---------- */
  const reveals = [...document.querySelectorAll(".reveal")];
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    reveals.forEach((el) => revealObserver.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Rotating Hero Keyword ---------- */
  const keyword = document.getElementById("heroKeyword");
  const words = ["看得懂的模块", "不串号的边界", "能核对的入口", "可放大的原图"];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (keyword && !reducedMotion) {
    let i = 0;
    setInterval(() => {
      keyword.classList.add("is-changing");
      setTimeout(() => {
        i = (i + 1) % words.length;
        keyword.textContent = words[i];
        keyword.classList.remove("is-changing");
      }, 280);
    }, 3200);
  }

  /* ---------- Lightbox ---------- */
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightboxImg");
  const lbCaption = document.getElementById("lightboxCaption");
  const lbClose = document.getElementById("lightboxClose");
  let lastFocused = null;

  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    lastFocused?.focus();
  };
  document.querySelectorAll("[data-zoom]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!lightbox || !lbImg) return;
      lastFocused = document.activeElement;
      lbImg.src = btn.dataset.zoom;
      lbImg.alt = btn.dataset.caption || "放大预览";
      if (lbCaption) lbCaption.textContent = btn.dataset.caption || "";
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
      lbClose?.focus();
    });
  });
  lbClose?.addEventListener("click", closeLightbox);
  lightbox?.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLightbox(); });

  /* ---------- Cobalt Horizon Dot Field (lightweight) ---------- */
  const canvas = document.getElementById("heroCanvas");
  if (canvas && !reducedMotion) {
    const ctx = canvas.getContext("2d");
    if (ctx) {
      let w = 0, h = 0, dpr = 1, raf = 0, t = 0;
      const resize = () => {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = canvas.clientWidth; h = canvas.clientHeight;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();
      window.addEventListener("resize", resize, { passive: true });

      const COLS = 46, ROWS = 14;
      const draw = () => {
        t += 0.006;
        ctx.clearRect(0, 0, w, h);
        const isDark = root.getAttribute("data-v2-theme") !== "light";
        const base = isDark ? "108, 139, 255" : "35, 56, 201";
        const horizon = h * 0.18;
        for (let r = 0; r < ROWS; r++) {
          const depth = (r + 1) / ROWS;
          const y = horizon + Math.pow(depth, 1.85) * (h - horizon + 40);
          const spread = 0.55 + depth * 0.95;
          const step = (w * spread) / COLS;
          const startX = (w - step * COLS) / 2;
          for (let c = 0; c < COLS; c++) {
            const wave = Math.sin(t * 1.4 + c * 0.24 + r * 0.36) * (2.2 + depth * 6);
            const x = startX + c * step;
            const py = y + wave;
            const distX = Math.abs(c - COLS / 2) / (COLS / 2);
            const alpha = Math.max(0.03, (0.08 + depth * 0.34) * (1 - distX * 0.55));
            const radius = 0.7 + depth * 1.25;
            ctx.beginPath();
            ctx.arc(x, py, radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${base}, ${alpha.toFixed(3)})`;
            ctx.fill();
          }
        }
        raf = requestAnimationFrame(draw);
      };
      const start = () => { if (!raf) raf = requestAnimationFrame(draw); };
      const stop = () => { cancelAnimationFrame(raf); raf = 0; };
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop())).observe(canvas);
      } else start();
      document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
    }
  }
})();
