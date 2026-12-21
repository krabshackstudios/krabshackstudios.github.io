(function () {
  "use strict";
  var d = document;

  // Mobile nav
  var toggle = d.querySelector(".nav-toggle"), nav = d.getElementById("nav");
  if (toggle && nav) {
    var setOpen = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("open", open);
    };
    toggle.addEventListener("click", function () { setOpen(toggle.getAttribute("aria-expanded") !== "true"); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    d.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { setOpen(false); toggle.focus(); }
    });
  }

  // Reveal on scroll.
  // Hidden state only exists under html.js (set inline in <head>). Anything that goes wrong
  // here must leave content visible, so every path ends by adding "in".
  var items = Array.prototype.slice.call(d.querySelectorAll(".reveal"));
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var reveal = function (el) { el.classList.add("in"); };
  var revealAll = function () { items.forEach(reveal); };
  // An element is due once its top is above the bottom edge of the viewport (including
  // elements scrolled past, e.g. after a jump or Back to top), with a little lead so the
  // fade starts just before it comes into view.
  var due = function (el) {
    var vh = window.innerHeight || d.documentElement.clientHeight;
    return el.getBoundingClientRect().top < vh * 1.08;
  };
  var sweep = function () {
    var left = 0;
    items.forEach(function (el) {
      if (el.classList.contains("in")) return;
      if (due(el)) reveal(el); else left++;
    });
    return left;
  };
  try {
    if (reduce || !("IntersectionObserver" in window)) {
      revealAll();
    } else {
      var ticking = false;
      var onScroll = function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () { ticking = false; if (sweep() === 0) stop(); });
      };
      var io = new IntersectionObserver(function () { onScroll(); }, {
        threshold: 0,
        rootMargin: "0px 0px 8% 0px"
      });
      var stop = function () {
        io.disconnect();
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
      };
      items.forEach(function (el) { io.observe(el); });
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      window.addEventListener("hashchange", onScroll);
      window.addEventListener("pageshow", onScroll);
      // Items already on screen at load fade in gently on the next frame.
      requestAnimationFrame(function () { requestAnimationFrame(sweep); });
    }
  } catch (e) {
    revealAll();
  }
  window.__ksRevealReady = true;
  // Safety net: if nothing revealed an item after 2.5 s, show it.
  setTimeout(revealAll, 2500);

  // Gallery arrows (strips stay scrollable and keyboard-focusable without them)
  d.querySelectorAll("[data-gallery]").forEach(function (g) {
    var strip = g.querySelector(".strip");
    if (!strip) return;
    var prev = d.createElement("button"), next = d.createElement("button");
    prev.type = next.type = "button";
    prev.className = "gal-btn prev"; next.className = "gal-btn next";
    // Visible arrow is decorative; the accessible name comes from visually hidden text.
    prev.innerHTML = '<span aria-hidden="true">\u2039</span><span class="sr">Previous screenshot</span>';
    next.innerHTML = '<span aria-hidden="true">\u203A</span><span class="sr">Next screenshot</span>';
    g.appendChild(prev); g.appendChild(next);
    var step = function (dir) {
      var f = strip.querySelector("figure");
      var w = f ? f.getBoundingClientRect().width + 16 : strip.clientWidth * 0.8;
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      strip.scrollBy({ left: dir * w, behavior: reduce ? "auto" : "smooth" });
    };
    var update = function () {
      prev.disabled = strip.scrollLeft < 4;
      next.disabled = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 4;
    };
    prev.addEventListener("click", function () { step(-1); });
    next.addEventListener("click", function () { step(1); });
    strip.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    strip.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    });
    update();
  });

  // Copy email
  var cp = d.querySelector("[data-copy]"), st = d.querySelector(".copy-status");
  if (cp && st) {
    cp.addEventListener("click", function () {
      var txt = cp.getAttribute("data-copy");
      var done = function (ok) {
        st.textContent = ok ? "Copied! See you in the inbox." : "Couldn\u2019t copy. Select the address above instead.";
        setTimeout(function () { st.textContent = ""; }, 3500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { done(false); });
      } else { done(false); }
    });
  }

  var y = d.getElementById("year"); if (y) y.textContent = new Date().getFullYear();
})();

// Back to top: the sticky header made #top a no-op, so scroll explicitly.
document.querySelectorAll('a[href="#top"]').forEach(function (a) {
  a.addEventListener("click", function (e) {
    e.preventDefault();
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    if (history.replaceState) history.replaceState(null, "", location.pathname);
  });
});

// Lightbox for showcase images. Without JS the links still open the full image file directly.
(function () {
  "use strict";
  var d = document;
  var links = Array.prototype.slice.call(d.querySelectorAll("a[data-lightbox]"));
  if (!links.length || typeof HTMLDialogElement === "undefined" || !HTMLDialogElement.prototype.showModal) return;

  var dlg = d.createElement("dialog");
  dlg.className = "lb";
  dlg.setAttribute("aria-label", "Image viewer");
  dlg.innerHTML =
    '<div class="lb-stage">' +
      '<figure class="lb-fig">' +
        '<img class="lb-img" alt="" decoding="async">' +
        '<figcaption class="lb-cap"><span class="lb-title"></span><span class="lb-count" aria-hidden="true"></span></figcaption>' +
      '</figure>' +
    '</div>' +
    '<button type="button" class="lb-btn lb-close" autofocus><span aria-hidden="true">\u00D7</span><span class="sr">Close image viewer</span></button>' +
    '<button type="button" class="lb-btn lb-nav lb-prev"><span aria-hidden="true">\u2039</span><span class="sr">Previous image</span></button>' +
    '<button type="button" class="lb-btn lb-nav lb-next"><span aria-hidden="true">\u203A</span><span class="sr">Next image</span></button>' +
    '<p class="sr lb-live" aria-live="polite"></p>';
  d.body.appendChild(dlg);

  var img = dlg.querySelector(".lb-img"), title = dlg.querySelector(".lb-title"),
      count = dlg.querySelector(".lb-count"), live = dlg.querySelector(".lb-live"),
      fig = dlg.querySelector(".lb-fig"), stage = dlg.querySelector(".lb-stage"),
      btnClose = dlg.querySelector(".lb-close"), btnPrev = dlg.querySelector(".lb-prev"), btnNext = dlg.querySelector(".lb-next");

  var group = [], index = 0, opener = null, scrollY = 0;

  var captionOf = function (a) {
    var f = a.closest("figure"), c = f && f.querySelector("figcaption");
    if (c && c.textContent.trim()) return c.textContent.trim();
    var i = a.querySelector("img");
    return i ? i.alt : "";
  };

  var show = function (i) {
    index = (i + group.length) % group.length;
    var a = group[index], thumb = a.querySelector("img"), cap = captionOf(a);
    img.src = a.getAttribute("href");
    img.alt = thumb ? thumb.alt : cap;
    // Reserve the right aspect ratio before the full image loads, so nothing jumps.
    if (thumb && thumb.getAttribute("width") && thumb.getAttribute("height")) {
      img.style.aspectRatio = thumb.getAttribute("width") + " / " + thumb.getAttribute("height");
    }
    title.textContent = cap;
    count.textContent = group.length > 1 ? (index + 1) + " / " + group.length : "";
    live.textContent = cap + (group.length > 1 ? ", image " + (index + 1) + " of " + group.length : "");
    var many = group.length > 1;
    btnPrev.hidden = btnNext.hidden = !many;
    // Preload neighbours.
    if (many) [index - 1, index + 1].forEach(function (n) {
      var p = new Image(); p.src = group[(n + group.length) % group.length].getAttribute("href");
    });
  };

  var open = function (a) {
    var g = a.closest("[data-lightbox-group]");
    group = g ? Array.prototype.slice.call(g.querySelectorAll("a[data-lightbox]")) : [a];
    opener = a;
    scrollY = window.scrollY || window.pageYOffset;
    show(group.indexOf(a));
    d.documentElement.classList.add("lb-open");
    dlg.showModal();
    btnClose.focus();
  };

  var close = function () { if (dlg.open) dlg.close(); };

  links.forEach(function (a) {
    a.addEventListener("click", function (e) {
      // Leave modified clicks (new tab, download, etc.) to the browser.
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      open(a);
    });
  });

  btnClose.addEventListener("click", close);
  btnPrev.addEventListener("click", function () { show(index - 1); });
  btnNext.addEventListener("click", function () { show(index + 1); });

  // Click on the dark backdrop (anything outside the picture and buttons) closes.
  dlg.addEventListener("click", function (e) {
    if (e.target === dlg || e.target === stage || e.target === fig) close();
  });

  // Keep Tab cycling among the viewer's own buttons (some browsers send one Tab stop to the page body).
  var trapTab = function (e) {
    var f = Array.prototype.filter.call(dlg.querySelectorAll("button"), function (b) { return !b.hidden; });
    if (!f.length) return;
    var i = f.indexOf(d.activeElement);
    e.preventDefault();
    if (i === -1) f[0].focus();
    else f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
  };

  dlg.addEventListener("keydown", function (e) {
    if (e.key === "Tab") { trapTab(e); return; }
    if (group.length < 2) return;
    if (e.key === "ArrowRight") { e.preventDefault(); show(index + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); show(index - 1); }
    else if (e.key === "Home") { e.preventDefault(); show(0); }
    else if (e.key === "End") { e.preventDefault(); show(group.length - 1); }
  });

  // Swipe left/right on touch screens.
  var tx = null, ty = null;
  stage.addEventListener("touchstart", function (e) {
    if (e.touches.length !== 1) { tx = null; return; }
    tx = e.touches[0].clientX; ty = e.touches[0].clientY;
  }, { passive: true });
  stage.addEventListener("touchend", function (e) {
    if (tx === null || group.length < 2) return;
    var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    tx = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(index + (dx < 0 ? 1 : -1));
  }, { passive: true });

  // Runs for every way of closing (button, backdrop, Esc).
  dlg.addEventListener("close", function () {
    d.documentElement.classList.remove("lb-open");
    window.scrollTo(0, scrollY);
    if (opener) opener.focus({ preventScroll: true });
    opener = null;
  });
})();
