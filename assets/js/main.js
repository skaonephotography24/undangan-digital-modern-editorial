/**
 * Main interactions for the invitation.
 */
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const qsa = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  // ---------- Toast ----------
  let toastTimer = null;
  function showToast(message) {
    const el = $("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-show"), 2400);
  }
  window.showToast = showToast;

  // ---------- Helpers ----------
  function safeText(value, fallback) {
    return value == null || value === "" ? fallback : value;
  }
  function setText(id, value) {
    const el = $(id);
    if (el && value != null) el.textContent = value;
  }
  function setSrc(id, value) {
    const el = $(id);
    if (el && value) el.src = value;
  }
  function setHref(id, value) {
    const el = $(id);
    if (el && value) el.href = value;
  }

  function getGuestName() {
    try {
      const params = new URLSearchParams(window.location.search);
      const raw = (params.get("to") || "").trim();
      if (!raw) return "Tamu Undangan";
      // basic sanitization/length limit
      return raw.replace(/[<>]/g, "").slice(0, 80);
    } catch (_) {
      return "Tamu Undangan";
    }
  }

  function splitName(full) {
    // "Raka Aditya, S.Ds." -> "Raka" (first word) for hero display; keep simple
    if (!full) return "";
    const first = full.split(",")[0].trim();
    const parts = first.split(/\s+/);
    return parts[0] || first;
  }

  // ---------- Hydrate from config ----------
  function hydrate(config) {
    if (!config) return;

    const groomFull = config.couple?.groom?.name || "Mempelai Pria";
    const brideFull = config.couple?.bride?.name || "Mempelai Wanita";
    const groomShort = splitName(groomFull);
    const brideShort = splitName(brideFull);
    const coupleShort = config.couple?.short || groomShort + " & " + brideShort;

    // Title/meta
    document.title = "Undangan Pernikahan — " + coupleShort;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", "Undangan pernikahan " + coupleShort + ". Kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu.");

    // Cover
    setText("coverDate", config.dateLabelShort || config.dateLabel || "");
    setText("coverGroom", groomShort);
    setText("coverBride", brideShort);
    setSrc("coverImage", config.coverImage);

    // Brand / hero
    setText("brandText", groomShort.charAt(0) + " & " + brideShort.charAt(0));
    setText("heroGroom", groomShort);
    setText("heroBride", brideShort);
    setText("heroDate", config.dateLabel || "");
    setSrc("heroImage", config.heroImage);

    // Couple
    setSrc("groomPhoto", config.couple?.groom?.photo);
    setText("groomName", groomFull);
    setText("groomParents", config.couple?.groom?.parents || "");
    setHref("groomIg", config.couple?.groom?.instagram || "#");

    setSrc("bridePhoto", config.couple?.bride?.photo);
    setText("brideName", brideFull);
    setText("brideParents", config.couple?.bride?.parents || "");
    setHref("brideIg", config.couple?.bride?.instagram || "#");

    // Countdown label
    setText("countdownDateLabel", config.dateLabel || "");

    // Events
    const akad = config.events?.akad || {};
    const resepsi = config.events?.resepsi || {};
    setText("akadTitle", akad.title || "Akad Nikah");
    setText("akadDate", config.dateLabel || "");
    setText("akadTime", akad.time || "");
    setText("akadVenue", akad.venue || "");
    setText("akadAddress", akad.address || "");
    setHref("akadMap", akad.mapsUrl || "#");

    setText("resepsiTitle", resepsi.title || "Resepsi");
    setText("resepsiDate", config.dateLabel || "");
    setText("resepsiTime", resepsi.time || "");
    setText("resepsiVenue", resepsi.venue || "");
    setText("resepsiAddress", resepsi.address || "");
    setHref("resepsiMap", resepsi.mapsUrl || "#");

    // Gift
    renderGifts(config.gift || {});
    setSrc("qrisImage", config.gift?.qrisImage);
    setText("qrisNote", config.gift?.qrisNote || "Scan dengan aplikasi e-wallet / mobile banking apa pun");

    // Gallery
    renderGallery(config.gallery || []);

    // Closing
    setSrc("closingImage", config.closingImage);
    setText("closingNames", coupleShort);
    const familyLine = "Keluarga Besar " + (config.couple?.groom?.parents || "").replace(/^Putra\s+\S+\s+dari\s+/i, "") +
      " · Keluarga Besar " + (config.couple?.bride?.parents || "").replace(/^Putri\s+\S+\s+dari\s+/i, "");
    // simpler: build from config
    setText("closingFamily", buildFamilyLine(config));
    setText("footerCouple", coupleShort);

    // Store for other functions
    window.__INVITE_CONFIG__ = config;
  }

  function buildFamilyLine(config) {
    const g = config.couple?.groom?.parents || "";
    const b = config.couple?.bride?.parents || "";
    // Extract "Bapak ... & Ibu ..." part
    function extractParents(str) {
      const m = str.match(/(Bapak\s.+)$/i);
      return m ? m[1].trim() : str.trim();
    }
    const gp = extractParents(g);
    const bp = extractParents(b);
    if (gp && bp) return "Keluarga Besar " + gp + " · Keluarga Besar " + bp;
    return "Keluarga Besar Kedua Mempelai";
  }

  // ---------- Gifts ----------
  function renderGifts(gift) {
    const wrap = $("giftAccounts");
    if (!wrap) return;
    const accounts = Array.isArray(gift.accounts) ? gift.accounts : [];
    if (!accounts.length) {
      wrap.innerHTML = '<p class="wish-empty">Informasi rekening akan diumumkan kemudian.</p>';
      return;
    }
    wrap.innerHTML = accounts.map((acc, idx) => {
      const bank = escapeHTML(acc.bank || "Bank");
      const number = escapeHTML(acc.number || "-");
      const name = escapeHTML(acc.name || "");
      return (
        '<div class="account-card">' +
          '<p class="account-bank">' + bank + "</p>" +
          '<p class="account-number" id="accNum' + idx + '">' + number + "</p>" +
          '<p class="account-name">a.n. ' + name + "</p>" +
          '<button class="copy-btn" type="button" data-copy="' + escapeAttr(acc.number || "") + '" data-copy-target="accNum' + idx + '">Salin</button>' +
        "</div>"
      );
    }).join("");
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
  function escapeAttr(str) {
    return escapeHTML(str).replace(/`/g, "&#096;");
  }

  // ---------- Gallery ----------
  let galleryItems = [];
  let lightboxIndex = 0;

  function renderGallery(items) {
    galleryItems = Array.isArray(items) ? items.filter(Boolean) : [];
    const grid = $("galleryGrid");
    const count = $("galleryCount");
    if (count) count.textContent = String(galleryItems.length).padStart(2, "0") + " foto";
    if (!grid) return;
    if (!galleryItems.length) {
      grid.innerHTML = '<p class="wish-empty">Galeri akan segera ditambahkan.</p>';
      return;
    }
    grid.innerHTML = galleryItems.map((src, i) => {
      const alt = "Foto galeri " + (i + 1);
      return (
        '<button type="button" class="gallery-item" data-index="' + i + '" aria-label="Buka ' + alt + '">' +
          '<img src="' + escapeAttr(src) + '" alt="' + escapeAttr(alt) + '" loading="lazy" />' +
        "</button>"
      );
    }).join("");
  }

  function openLightbox(index) {
    if (!galleryItems.length) return;
    lightboxIndex = (index + galleryItems.length) % galleryItems.length;
    const lb = $("lightbox");
    const img = $("lightboxImage");
    const cap = $("lightboxCaption");
    if (!lb || !img) return;
    img.src = galleryItems[lightboxIndex];
    img.alt = "Foto galeri " + (lightboxIndex + 1);
    if (cap) cap.textContent = (lightboxIndex + 1) + " / " + galleryItems.length;
    lb.classList.add("is-open");
    lb.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    const lb = $("lightbox");
    if (!lb) return;
    lb.classList.remove("is-open");
    lb.setAttribute("aria-hidden", "true");
    // only restore scroll if cover is not locked
    if (!document.body.classList.contains("is-locked")) {
      document.body.style.overflow = "";
    }
  }
  function stepLightbox(dir) {
    openLightbox(lightboxIndex + dir);
  }

  function initLightbox() {
    const grid = $("galleryGrid");
    if (grid) {
      grid.addEventListener("click", function (e) {
        const btn = e.target.closest(".gallery-item");
        if (!btn) return;
        const idx = parseInt(btn.getAttribute("data-index"), 10) || 0;
        openLightbox(idx);
      });
    }
    const close = $("lightboxClose");
    const prev = $("lightboxPrev");
    const next = $("lightboxNext");
    const lb = $("lightbox");
    if (close) close.addEventListener("click", closeLightbox);
    if (prev) prev.addEventListener("click", function () { stepLightbox(-1); });
    if (next) next.addEventListener("click", function () { stepLightbox(1); });
    if (lb) {
      lb.addEventListener("click", function (e) {
        if (e.target === lb) closeLightbox();
      });
    }
    document.addEventListener("keydown", function (e) {
      const lbEl = $("lightbox");
      if (!lbEl || !lbEl.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    });
  }

  // ---------- Cover / Open ----------
  function initCover() {
    const guest = getGuestName();
    setText("guestName", guest);

    const cover = $("cover");
    const openBtn = $("openBtn");
    if (cover) {
      // trigger entrance animation
      cover.classList.add("animate-in");
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          cover.classList.add("is-loaded");
        });
      });
    }
    if (!openBtn || !cover) return;

    openBtn.addEventListener("click", function () {
      if (cover.classList.contains("is-opening") || cover.classList.contains("is-hidden")) return;

      // elegant exit
      cover.classList.add("is-opening");
      document.body.classList.remove("is-locked");

      // reveal hero content with stagger after cover starts opening
      setTimeout(() => {
        revealHero();
      }, 350);

      // finalize hide
      setTimeout(() => {
        cover.classList.add("is-hidden");
        cover.classList.remove("is-opening");
      }, 950);

      // show header
      const header = $("siteHeader");
      if (header) header.classList.add("is-visible");

      // play music (user gesture)
      playMusic();

      // keep position at top/hero naturally
      const home = $("home");
      if (home) {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    });
  }

  function revealHero() {
    const items = qsa(".hero-reveal");
    items.forEach((el) => {
      // respect inline --d delay; just add is-visible
      el.classList.add("is-visible");
    });
  }

  // ---------- Header / Nav ----------
  function initHeader() {
    const header = $("siteHeader");
    const toggle = $("menuToggle");
    const nav = $("siteNav");
    if (!header) return;

    function onScroll() {
      if (window.scrollY > 20) header.classList.add("is-scrolled");
      else header.classList.remove("is-scrolled");
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        const open = nav.classList.toggle("is-open");
        toggle.classList.toggle("is-open", open);
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
      // close on nav link click
      nav.querySelectorAll("a").forEach((a) => {
        a.addEventListener("click", function () {
          nav.classList.remove("is-open");
          toggle.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
        });
      });
      // close on outside click
      document.addEventListener("click", function (e) {
        if (!nav.classList.contains("is-open")) return;
        if (header.contains(e.target)) return;
        nav.classList.remove("is-open");
        toggle.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    }
  }

  // ---------- Countdown ----------
  function initCountdown(config) {
    const targetStr = config?.eventDateISO;
    if (!targetStr) return;
    const target = new Date(targetStr).getTime();
    if (isNaN(target)) return;

    const dEl = $("cdDays");
    const hEl = $("cdHours");
    const mEl = $("cdMinutes");
    const sEl = $("cdSeconds");
    if (!dEl || !hEl || !mEl || !sEl) return;

    function pad(n) { return String(Math.max(0, n)).padStart(2, "0"); }

    function setNum(el, val) {
      if (el.textContent === val) return;
      el.textContent = val;
      el.classList.add("tick");
      setTimeout(() => el.classList.remove("tick"), 180);
    }

    function tick() {
      const now = Date.now();
      let diff = target - now;
      if (diff <= 0) {
        dEl.textContent = "00";
        hEl.textContent = "00";
        mEl.textContent = "00";
        sEl.textContent = "00";
        return false;
      }
      const totalSeconds = Math.floor(diff / 1000);
      const days = Math.floor(totalSeconds / (3600 * 24));
      const hours = Math.floor((totalSeconds % (3600 * 24)) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;
      setNum(dEl, pad(days));
      setNum(hEl, pad(hours));
      setNum(mEl, pad(minutes));
      setNum(sEl, pad(seconds));
      return true;
    }

    tick();
    const timer = setInterval(function () {
      if (!tick()) clearInterval(timer);
    }, 1000);
  }

  // ---------- Calendar (.ics) ----------
  function pad2(n) { return String(n).padStart(2, "0"); }
  function toICSDate(date) {
    // use UTC components for ICS
    return (
      date.getUTCFullYear() +
      pad2(date.getUTCMonth() + 1) +
      pad2(date.getUTCDate()) +
      "T" +
      pad2(date.getUTCHours()) +
      pad2(date.getUTCMinutes()) +
      pad2(date.getUTCSeconds()) +
      "Z"
    );
  }
  function escapeICS(str) {
    return String(str)
      .replace(/\\/g, "\\\\")
      .replace(/;/g, "\\;")
      .replace(/,/g, "\\,")
      .replace(/\n/g, "\\n");
  }

  function downloadICS(config) {
    if (!config || !config.eventDateISO) {
      showToast("Tanggal acara belum dikonfigurasi.");
      return;
    }
    const start = new Date(config.eventDateISO);
    if (isNaN(start.getTime())) {
      showToast("Format tanggal acara tidak valid.");
      return;
    }
    // Default duration 3 hours
    const end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
    const couple = config.couple?.short || "Pernikahan";
    const venue = config.events?.akad?.venue || "";
    const address = config.events?.akad?.address || "";
    const location = (venue + (address ? ", " + address : "")).trim();
    const description =
      "Pernikahan " + couple + ". " +
      (config.events?.akad?.title || "Akad") + ": " + (config.events?.akad?.time || "") + ". " +
      (config.events?.resepsi?.title || "Resepsi") + ": " + (config.events?.resepsi?.time || "") + ".";

    const uid = "undangan-" + Date.now() + "@undangan-digital";
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Undangan Digital//ID",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      "UID:" + uid,
      "DTSTAMP:" + toICSDate(new Date()),
      "DTSTART:" + toICSDate(start),
      "DTEND:" + toICSDate(end),
      "SUMMARY:" + escapeICS("Pernikahan " + couple),
      "LOCATION:" + escapeICS(location),
      "DESCRIPTION:" + escapeICS(description),
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pernikahan-" + couple.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".ics";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("File kalender berhasil diunduh.");
  }

  // ---------- Copy ----------
  function initCopy() {
    document.addEventListener("click", async function (e) {
      const btn = e.target.closest("[data-copy]");
      if (!btn) return;
      const value = btn.getAttribute("data-copy") || "";
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        btn.textContent = "Tersalin";
        btn.classList.add("copied");
        showToast("Nomor berhasil disalin.");
        setTimeout(() => {
          btn.textContent = "Salin";
          btn.classList.remove("copied");
        }, 1800);
      } catch (_) {
        // fallback
        const ta = document.createElement("textarea");
        ta.value = value;
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand("copy");
          showToast("Nomor berhasil disalin.");
        } catch (err) {
          showToast("Gagal menyalin. Silakan salin manual.");
        }
        document.body.removeChild(ta);
      }
    });
  }

  // ---------- Music ----------
  let musicReady = false;
  let musicPlaying = false;
  function initMusic(config) {
    const audio = $("bgMusic");
    const toggle = $("musicToggle");
    if (!audio || !toggle) return;
    const url = (config?.musicUrl || "").trim();
    if (!url) {
      toggle.hidden = true;
      return;
    }
    audio.src = url;
    audio.load();
    musicReady = true;
    toggle.hidden = false;

    toggle.addEventListener("click", function () {
      if (!musicReady) return;
      if (audio.paused) {
        audio.play().then(() => {
          musicPlaying = true;
          toggle.classList.add("is-playing");
          toggle.setAttribute("aria-pressed", "true");
          toggle.setAttribute("aria-label", "Jeda musik");
        }).catch(() => {
          showToast("Musik tidak dapat diputar.");
        });
      } else {
        audio.pause();
        musicPlaying = false;
        toggle.classList.remove("is-playing");
        toggle.setAttribute("aria-pressed", "false");
        toggle.setAttribute("aria-label", "Putar musik");
      }
    });
  }

  function playMusic() {
    const audio = $("bgMusic");
    const toggle = $("musicToggle");
    if (!audio || !musicReady) return;
    audio.play().then(() => {
      musicPlaying = true;
      if (toggle) {
        toggle.classList.add("is-playing");
        toggle.setAttribute("aria-pressed", "true");
        toggle.setAttribute("aria-label", "Jeda musik");
      }
    }).catch(() => {
      // autoplay blocked or no source; ignore silently, user can tap button
    });
  }

  // ---------- Reveal on scroll ----------
  function initReveal() {
    const items = qsa(".reveal:not(.hero-reveal)");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      // also show hero if no IO
      qsa(".hero-reveal").forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach((el) => obs.observe(el));
  }

  // ---------- Init ----------
  function init() {
    const config = window.CONFIG || {};
    hydrate(config);
    initCover();
    initHeader();
    initCountdown(config);
    initCopy();
    initLightbox();
    initMusic(config);
    initReveal();

    const calBtn = $("saveCalendarBtn");
    if (calBtn) calBtn.addEventListener("click", function () { downloadICS(config); });

    if (typeof window.initRSVP === "function") {
      window.initRSVP(config);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
