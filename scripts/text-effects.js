/* ============================================================
   text-effects.js
   1. Per-character rollover on [data-hover-anim] links
      (two stacked copies of each letter roll on hover).
   2. Hero intro timeline after the preloader finishes.
   ============================================================ */

(function () {
  "use strict";

  /* ---------- rolling hover text ---------- */

  function buildRoll(hoverEl) {
    var textEl = hoverEl.querySelector("[data-hover-text]");
    if (!textEl || textEl.dataset.rollBuilt) return;
    textEl.dataset.rollBuilt = "1";

    var raw = textEl.textContent;
    textEl.textContent = "";
    textEl.setAttribute("aria-label", raw);

    var tracks = [];

    Array.from(raw).forEach(function (ch) {
      var glyph = ch === " " ? "\u00A0" : ch;

      var mask = document.createElement("span");
      mask.className = "roll-char";

      var sizer = document.createElement("span");
      sizer.className = "roll-char__sizer";
      sizer.textContent = glyph;

      var track = document.createElement("span");
      track.className = "roll-char__track";

      var a = document.createElement("span");
      a.textContent = glyph;
      var b = document.createElement("span");
      b.textContent = glyph;
      b.setAttribute("aria-hidden", "true");

      track.appendChild(a);
      track.appendChild(b);
      mask.appendChild(sizer);
      mask.appendChild(track);
      textEl.appendChild(mask);
      tracks.push(track);
    });

    if (NV.reduced) return;

    hoverEl.addEventListener("mouseenter", function () {
      gsap.to(tracks, {
        yPercent: -50,
        duration: 0.45,
        ease: "power4.inOut",
        stagger: { each: 0.012 }
      });
    });

    hoverEl.addEventListener("mouseleave", function () {
      gsap.to(tracks, {
        yPercent: 0,
        duration: 0.35,
        ease: "power4.inOut",
        stagger: { each: 0.008, from: "random" }
      });
    });
  }

  document.querySelectorAll("[data-hover-anim]").forEach(buildRoll);

  /* ---------- hero entrance ---------- */

  var lineInners = document.querySelectorAll(".hero-line__inner");
  var corners = document.querySelectorAll(".frame-corners i");

  if (lineInners.length) {
    if (NV.reduced) {
      gsap.set(lineInners, { yPercent: 0 });
      gsap.set(corners, { opacity: 1, scale: 1 });
    } else {
      // start hidden so the lines can rise out of their masks
      gsap.set(lineInners, { yPercent: 115 });
      gsap.set(corners, { opacity: 0, scale: 0.4 });

      document.addEventListener("nv:ready", function () {
        gsap
          .timeline({ defaults: { ease: "power4.out" } })
          .to(lineInners, {
            yPercent: 0,
            duration: 1.15,
            stagger: 0.09
          })
          .to(
            corners,
            {
              opacity: 1,
              scale: 1,
              duration: 0.5,
              ease: "back.out(2)",
              stagger: 0.06
            },
            "-=0.55"
          );
      });
    }
  }
})();
