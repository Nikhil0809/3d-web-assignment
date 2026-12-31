/* ============================================================
   cursor.js — lime follower with a text label.
   Uses gsap.quickTo for cheap, smooth position updates.
   Disabled on touch devices and for reduced-motion users.
   ============================================================ */

(function () {
  "use strict";

  var cursor = document.getElementById("cursor");
  var label = document.getElementById("cursorLabel");
  if (!cursor || !label) return;
  if (NV.isTouch || NV.reduced || !window.matchMedia("(pointer: fine)").matches) return;

  document.body.classList.add("cursor-on");

  gsap.set(cursor, { xPercent: -50, yPercent: -50, autoAlpha: 0 });

  var xTo = gsap.quickTo(cursor, "x", { duration: 0.32, ease: "power3" });
  var yTo = gsap.quickTo(cursor, "y", { duration: 0.32, ease: "power3" });

  window.addEventListener("mousemove", function (e) {
    xTo(e.clientX);
    yTo(e.clientY);
    gsap.to(cursor, { autoAlpha: 1, duration: 0.25, overwrite: "auto" });
  });

  document.documentElement.addEventListener("mouseleave", function () {
    gsap.to(cursor, { autoAlpha: 0, duration: 0.2 });
  });

  // event delegation: any element with data-cursor gets a label
  document.addEventListener("mouseover", function (e) {
    var target = e.target.closest("[data-cursor]");
    if (!target) return;
    label.textContent = target.getAttribute("data-cursor");
    cursor.classList.add("is-label");
  });

  document.addEventListener("mouseout", function (e) {
    var target = e.target.closest("[data-cursor]");
    if (!target) return;
    // only remove when actually leaving the labelled element
    if (e.relatedTarget && target.contains(e.relatedTarget)) return;
    cursor.classList.remove("is-label");
  });

  // press feedback
  window.addEventListener("mousedown", function () {
    gsap.to(cursor, { scale: 0.75, duration: 0.15 });
  });
  window.addEventListener("mouseup", function () {
    gsap.to(cursor, { scale: 1, duration: 0.3, ease: "back.out(2)" });
  });
})();
