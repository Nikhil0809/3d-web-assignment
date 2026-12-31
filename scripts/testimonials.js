/* ============================================================
   testimonials.js — feedback slider.
   Arrows, dots, touch swipe, keyboard and autoplay that pauses
   on hover / focus / hidden tab.
   ============================================================ */

(function () {
  "use strict";

  var slider = document.getElementById("testimonialSlider");
  if (!slider) return;

  var slides = Array.from(slider.querySelectorAll(".t-slide"));
  var mediaSlides = Array.from(slider.querySelectorAll(".t-slide-media"));
  var prevBtn = document.getElementById("tPrev");
  var nextBtn = document.getElementById("tNext");
  var dotsWrap = document.getElementById("tDots");
  var caseLink = slider.querySelector(".t-slider__case");
  if (!slides.length) return;

  // where the top-right arrow leads for each story
  var CASE_LINKS = [
    "https://www.nvrmndstudio.com/work/intellete",
    "https://www.nvrmndstudio.com/work/alfi-creative-studio",
    "https://www.nvrmndstudio.com/work/words-hurt"
  ];

  var index = 0;
  var timer = null;
  var AUTOPLAY_MS = 6500;

  /* build dots */
  slides.forEach(function (_, i) {
    var dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", "Go to testimonial " + (i + 1));
    dot.addEventListener("click", function () {
      goTo(i);
      restartAutoplay();
    });
    dotsWrap.appendChild(dot);
  });
  var dots = Array.from(dotsWrap.children);

  function animateIn(slide) {
    if (NV.reduced || typeof gsap === "undefined") return;
    var quote = slide.querySelector(".t-slide__quote");
    var author = slide.querySelector(".t-slide__author");
    gsap.fromTo(
      quote,
      { y: 26, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.65, ease: "power3.out" }
    );
    gsap.fromTo(
      author,
      { y: 18, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.55, delay: 0.12, ease: "power3.out" }
    );
  }

  function goTo(next) {
    index = (next + slides.length) % slides.length;

    slides.forEach(function (s, i) {
      s.classList.toggle("is-active", i === index);
    });
    mediaSlides.forEach(function (m, i) {
      m.classList.toggle("is-active", i === index);
    });
    dots.forEach(function (d, i) {
      d.classList.toggle("is-active", i === index);
      d.setAttribute("aria-current", i === index ? "true" : "false");
    });

    if (caseLink && CASE_LINKS[index]) caseLink.href = CASE_LINKS[index];

    var active = slides[index];
    if (active) animateIn(active);
  }

  function next() {
    goTo(index + 1);
  }
  function prev() {
    goTo(index - 1);
  }

  function startAutoplay() {
    if (NV.reduced) return;
    stopAutoplay();
    timer = window.setInterval(next, AUTOPLAY_MS);
  }
  function stopAutoplay() {
    if (timer) window.clearInterval(timer);
    timer = null;
  }
  function restartAutoplay() {
    stopAutoplay();
    startAutoplay();
  }

  if (nextBtn)
    nextBtn.addEventListener("click", function () {
      next();
      restartAutoplay();
    });
  if (prevBtn)
    prevBtn.addEventListener("click", function () {
      prev();
      restartAutoplay();
    });

  /* keyboard arrows while the slider is in view */
  slider.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") {
      next();
      restartAutoplay();
    }
    if (e.key === "ArrowLeft") {
      prev();
      restartAutoplay();
    }
  });

  /* basic touch swipe on the media panel */
  var media = slider.querySelector(".t-slider__media");
  if (media) {
    var startX = 0;
    media.addEventListener(
      "touchstart",
      function (e) {
        startX = e.touches[0].clientX;
        stopAutoplay();
      },
      { passive: true }
    );
    media.addEventListener(
      "touchend",
      function (e) {
        var dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 48) {
          dx < 0 ? next() : prev();
        }
        startAutoplay();
      },
      { passive: true }
    );
  }

  /* pause while hovering or keyboard focus is inside */
  slider.addEventListener("mouseenter", stopAutoplay);
  slider.addEventListener("mouseleave", startAutoplay);
  slider.addEventListener("focusin", stopAutoplay);
  slider.addEventListener("focusout", startAutoplay);

  document.addEventListener("visibilitychange", function () {
    document.hidden ? stopAutoplay() : startAutoplay();
  });

  goTo(0);
  startAutoplay();
})();
