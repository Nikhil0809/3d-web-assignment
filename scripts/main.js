/* ============================================================
   main.js — core setup: GSAP plugins, Lenis smooth scroll,
   shared helpers and global anchor handling.
   Every other script reads from the global `NV` object.
   ============================================================ */

(function () {
  "use strict";

  var reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  var isTouch = window.matchMedia("(pointer: coarse)").matches;

  window.NV = {
    reduced: reducedMotion,
    isTouch: isTouch,
    lenis: null,
    scrollTo: scrollTo
  };

  gsap.registerPlugin(ScrollTrigger);

  /* ---- smooth scroll (skipped for reduced motion) ---- */
  if (!reducedMotion && typeof Lenis !== "undefined") {
    var lenis = new Lenis({
      duration: 1.15,
      easing: function (t) {
        return Math.min(1, 1.001 - Math.pow(2, -10 * t));
      },
      smoothWheel: true,
      touchMultiplier: 1.4
    });

    NV.lenis = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    gsap.ticker.add(function (time) {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }

  /* single place every script asks for a scroll */
  function scrollTo(target, options) {
    options = options || {};
    if (NV.lenis) {
      NV.lenis.scrollTo(target, {
        duration: options.duration || 1.25,
        offset: options.offset || 0,
        easing: function (t) {
          return 1 - Math.pow(1 - t, 4);
        }
      });
    } else if (typeof target === "number") {
      window.scrollTo({ top: target, behavior: "smooth" });
    } else if (target && target.scrollIntoView) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  }

  /* ---- global hash-link handling ----
     Lets the menu / drawer close first, then smooth-scrolls. */
  document.addEventListener("click", function (e) {
    var link = e.target.closest('a[href^="#"]');
    if (!link) return;

    var hash = link.getAttribute("href");
    if (!hash || hash === "#") return;

    var target = document.querySelector(hash);
    if (!target) return;

    e.preventDefault();

    // menu.js / forms.js listen for this and close their overlays
    document.dispatchEvent(new CustomEvent("nv:close-overlays"));

    window.setTimeout(function () {
      scrollTo(target);
    }, 60);

    if (history.pushState) history.pushState(null, "", hash);
  });

  /* ---- back to top ---- */
  var toTop = document.getElementById("toTop");
  if (toTop) {
    window.addEventListener(
      "scroll",
      function () {
        var y = window.scrollY || document.documentElement.scrollTop;
        toTop.classList.toggle("is-visible", y > 700);
      },
      { passive: true }
    );

    toTop.addEventListener("click", function () {
      scrollTo(0, { duration: 1.4 });
    });
  }

  /* ---- footer year ---- */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---- recalculate triggers once images/fonts settle ---- */
  window.addEventListener("load", function () {
    ScrollTrigger.refresh();
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      ScrollTrigger.refresh();
    });
  }

  /* ---- safety net: never leave content hidden if a tween fails ---- */
  window.setTimeout(function () {
    document.querySelectorAll("[data-reveal]:not(.is-revealed)").forEach(function (el) {
      el.classList.add("is-revealed");
      gsap.set(el, { opacity: 1, x: 0, y: 0, scale: 1 });
    });
  }, 4000);
})();
