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
