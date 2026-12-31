/* ============================================================
   reveal.js — scroll-triggered entrances and the scrubbed
   word highlight in the About statement.
   ============================================================ */

(function () {
  "use strict";

  var inited = false;

  var PRESETS = {
    up: { y: 46 },
    down: { y: -46 },
    left: { x: 70 },
    right: { x: -70 },
    fade: {},
    zoom: { scale: 0.94 }
  };

  /* split a block of text into word spans while keeping spaces */
  function splitWords(el) {
    var words = [];
    var parts = el.textContent.split(/(\s+)/);
    el.textContent = "";

    parts.forEach(function (part) {
      if (!part) return;
      if (/^\s+$/.test(part)) {
        el.appendChild(document.createTextNode(part));
      } else {
        var span = document.createElement("span");
        span.className = "about-word";
        span.textContent = part;
        el.appendChild(span);
        words.push(span);
      }
    });
    return words;
  }

  function initReveals() {
    if (inited) return;
    inited = true;

    /* ---- generic data-reveal entrances ---- */
    document.querySelectorAll("[data-reveal]").forEach(function (el) {
      var kind = el.getAttribute("data-reveal") || "up";
      var from = Object.assign({ opacity: 0 }, PRESETS[kind] || PRESETS.up);
      var delay = parseFloat(el.getAttribute("data-delay") || "0");

      if (NV.reduced) {
        el.classList.add("is-revealed");
        return;
      }

      gsap.fromTo(
        el,
        from,
        {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          duration: 1,
          delay: delay,
          ease: "power3.out",
          onComplete: function () {
            el.classList.add("is-revealed");
          },
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true
          }
        }
      );
    });

    /* ---- About statement: words light up on scrub ---- */
    var statement = document.querySelector("[data-words]");
    if (statement && !NV.reduced) {
      var words = splitWords(statement);
      gsap.set(words, { opacity: 0.16 });
      gsap.to(words, {
        opacity: 1,
        stagger: 0.05,
        ease: "none",
        scrollTrigger: {
          trigger: statement,
          start: "top 78%",
          end: "bottom 52%",
          scrub: 0.6
        }
      });
    }
  }

  // wait for the preloader so above-the-fold reveals are seen
  document.addEventListener("nv:ready", initReveals);
  // ...but never leave content hidden if that event is missed
  window.setTimeout(initReveals, 2600);
})();
