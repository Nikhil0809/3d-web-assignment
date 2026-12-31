/* ============================================================
   preloader.js — blue block grid + logo intro.
   Mirrors the original: logo appears, then the blocks dissolve
   in a random stagger. Fires `nv:ready` when the page can animate.
   ============================================================ */

(function () {
  "use strict";

  var preloader = document.getElementById("preloader");
  var grid = document.getElementById("preloaderGrid");
  var logo = preloader ? preloader.querySelector(".preloader__logo") : null;
  if (!preloader || !grid) {
    document.dispatchEvent(new CustomEvent("nv:ready"));
    return;
  }

  var BLOCKS = 20; // 5 columns x 4 rows, same as the reference
  for (var i = 0; i < BLOCKS; i++) {
    grid.appendChild(document.createElement("span"));
  }

  var blocks = grid.querySelectorAll("span");
  var finished = false;

  function finish() {
    if (finished) return;
    finished = true;
    preloader.classList.add("is-done");
    if (window.NV && NV.lenis) NV.lenis.start();
    document.dispatchEvent(new CustomEvent("nv:ready"));
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }

  // reduced motion / no GSAP: skip the show entirely
  if (NV.reduced || typeof gsap === "undefined") {
    preloader.style.display = "none";
    finish();
    return;
  }

  // lock page scroll while the loader is up
  if (NV.lenis) NV.lenis.stop();

  var tl = gsap.timeline({ onComplete: finish });

  tl.set(logo, { autoAlpha: 0, scale: 0.82 })
    .to(logo, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "power2.out" }, 0.25)
    .to(logo, { autoAlpha: 1, duration: 0.55 })
    .to(logo, { autoAlpha: 0, scale: 1.08, duration: 0.28, ease: "power2.in" })
    .to(
      blocks,
      {
        opacity: 0,
        duration: 0.45,
        ease: "none",
        stagger: { amount: 0.55, from: "random" }
      },
      "-=0.15"
    )
    // keep the timeline short even if a tween stalls
    .to({}, { duration: 0.15 });

  // hard failsafe: reveal the page no matter what
  window.setTimeout(finish, 5000);
})();
