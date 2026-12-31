/* ============================================================
   menu.js — full-screen pixel menu.
   Clip-path reveal, staggered link entrance, the moving corner
   frame that follows the hovered/active item, and scroll locking.
   ============================================================ */

(function () {
  "use strict";

  var btn = document.getElementById("menuBtn");
  var menu = document.getElementById("fullMenu");
  var list = document.getElementById("menuList");
  var corners = document.getElementById("menuCorners");
  var links = Array.from(document.querySelectorAll("[data-menu-link]"));
  if (!btn || !menu || !list) return;

  var isOpen = false;
  var linksCol = menu.querySelector(".menu__links-col");

  /* place the corner frame over a given link */
  function moveCornersTo(el, animate) {
    if (!corners || !el || window.innerWidth <= 960) return;

    var colRect = linksCol.getBoundingClientRect();
    var r = el.getBoundingClientRect();
    var x = r.left - colRect.left;
    var y = r.top - colRect.top;
    var w = r.width;
    var h = r.height;

    if (animate === false || NV.reduced) {
      gsap.set(corners, { x: x, y: y, width: w, height: h });
    } else {
      gsap.to(corners, {
        x: x,
        y: y,
        width: w,
        height: h,
        duration: 0.45,
        ease: "power3.out"
      });
    }
  }

  function activeLink() {
    return list.querySelector(".menu__link.is-active") || links[0];
  }

  function openMenu() {
    if (isOpen) return;
    isOpen = true;

    btn.classList.add("is-open");
    btn.setAttribute("aria-expanded", "true");
    btn.setAttribute("aria-label", "Close menu");
    menu.classList.add("is-open");
    menu.setAttribute("aria-hidden", "false");
    if (NV.lenis) NV.lenis.stop();

    if (NV.reduced) {
      menu.style.clipPath = "none";
      moveCornersTo(activeLink(), false);
      return;
    }

    gsap.killTweensOf(menu);
    gsap.set(menu, { clipPath: "inset(0% 0% 100% 0%)" });

    var items = menu.querySelectorAll(".menu__item");
    var side = menu.querySelectorAll(".menu__side > *");

    gsap
      .timeline({ defaults: { ease: "power4.out" } })
      .to(menu, {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 0.7,
        ease: "power4.inOut"
      })
      .fromTo(
        items,
        { y: 70, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, stagger: 0.06 },
        "-=0.35"
      )
      .fromTo(
        side,
        { x: 46, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.55, stagger: 0.08 },
        "-=0.5"
      )
      .add(function () {
        moveCornersTo(activeLink(), false);
      });
  }

  function closeMenu() {
    if (!isOpen) return;
    isOpen = false;

    btn.classList.remove("is-open");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-label", "Open menu");
    menu.setAttribute("aria-hidden", "true");
    if (NV.lenis) NV.lenis.start();

    if (NV.reduced) {
      menu.classList.remove("is-open");
      menu.style.clipPath = "";
      return;
    }

    gsap.killTweensOf(menu);
    gsap.to(menu, {
      clipPath: "inset(0% 0% 100% 0%)",
      duration: 0.5,
      ease: "power3.inOut",
      onComplete: function () {
        menu.classList.remove("is-open");
      }
    });
  }

  function toggleMenu() {
    isOpen ? closeMenu() : openMenu();
  }

  btn.addEventListener("click", toggleMenu);

  /* active state + corner movement */
  links.forEach(function (link) {
    link.addEventListener("click", function () {
      links.forEach(function (l) {
        l.classList.remove("is-active");
      });
      link.classList.add("is-active");
      moveCornersTo(link, false);
      // the global anchor handler closes overlays + scrolls
    });

    link.addEventListener("mouseenter", function () {
      moveCornersTo(link, true);
    });
  });

  list.addEventListener("mouseleave", function () {
    moveCornersTo(activeLink(), true);
  });

  /* ESC closes */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && isOpen) closeMenu();
  });

  /* any hash navigation asks overlays to close */
  document.addEventListener("nv:close-overlays", closeMenu);

  /* keep the frame aligned on resize / after fonts load */
  window.addEventListener("resize", function () {
    if (isOpen) moveCornersTo(activeLink(), false);
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      if (isOpen) moveCornersTo(activeLink(), false);
    });
  }
})();
