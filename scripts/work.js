/* ============================================================
   work.js — selected work list:
   - masked line reveals + image parallax on scroll
   - accessible project preview modal with real case-study links
   ============================================================ */

(function () {
  "use strict";

  /* Content mirrors the public case studies on the original site.
     The modal keeps visitors on our page; the outbound button
     points to the real case study. */
  var PROJECTS = {
    "under-her-empire": {
      title: "Under Her Empire",
      meta: "Case Study · Brand & Web",
      date: "2024",
      image: "assets/images/work-under-her-empire.jpg",
      desc: "A culture-first production house based in New York. The founder wanted a rebrand and a website she could confidently pitch to bigger brands — one that showed the depth of the work and the perspective behind it.",
      tags: ["Branding", "Web Design", "Development", "Motion"],
      url: "https://www.nvrmndstudio.com/work/under-her-empire"
    },
    "clearing-the-fog": {
      title: "Clearing The Fog Therapy",
      meta: "Case Study · Therapy Brand",
      date: "2024",
      image: "assets/images/work-clearing-the-fog.png",
      desc: "A therapy practice that needed to feel like stepping into her world, not a clinic. Soft, human and calm — with a booking flow that removes every bit of friction for anxious first-time clients.",
      tags: ["Brand Identity", "Web Design", "Copy Direction"],
      url: "https://www.nvrmndstudio.com/work/clearing-the-fog-therapy"
    },
    intellete: {
      title: "Intellete",
      meta: "Case Study · EdTech Platform",
      date: "August 25, 2024",
      image: "assets/images/work-intellete.avif",
      desc: "Intellete helps students navigate their journey to higher education in Europe — from program discovery and applications to settling into a new country. The site turns a complicated service into a clear, confident path.",
      tags: ["EdTech", "UX Strategy", "Webflow Build", "CMS"],
      url: "https://www.nvrmndstudio.com/work/intellete"
    },
    "words-hurt": {
      title: "Words-Hurt",
      meta: "Case Study · Copywriting Studio",
      date: "October 10, 2025",
      image: "assets/images/work-words-hurt.avif",
      desc: "An ex-theatre director turned copywriter built a brand for the underdogs — the underestimated rebels who refuse to fit into pretty little boxes. The website bottles that fire and turns it into qualified enquiries.",
      tags: ["Rebrand", "Art Direction", "Web Design", "Development"],
      url: "https://www.nvrmndstudio.com/work/words-hurt"
    },
    "alfi-creative": {
      title: "Alfi Creative Studio",
      meta: "Case Study · Creative Studio",
      date: "August 20, 2024",
      image: "assets/images/work-alfi.avif",
      desc: "Alannah's work is elevated and editorial. Her old website was simply “there” — it didn't tell the full story of what Alfi Creative Studio had become. The rebuild gives the portfolio the stage it deserves.",
      tags: ["Editorial Design", "Portfolio", "Webflow", "Motion"],
      url: "https://www.nvrmndstudio.com/work/alfi-creative-studio"
    }
  };

  /* ---------------- modal ---------------- */

  var modal = document.getElementById("projectModal");
  var modalImage = document.getElementById("modalImage");
  var modalMeta = document.getElementById("modalMeta");
  var modalTitle = document.getElementById("modalTitle");
  var modalDesc = document.getElementById("modalDesc");
  var modalTags = document.getElementById("modalTags");
  var modalLink = document.getElementById("modalLink");
  var lastFocused = null;

  function openModal(id) {
    var p = PROJECTS[id];
    if (!p || !modal) return;

    lastFocused = document.activeElement;

    modalImage.src = p.image;
    modalImage.alt = p.title + " — project preview";
    modalMeta.textContent = p.meta + " · " + p.date;
    modalTitle.textContent = p.title;
    modalDesc.textContent = p.desc;
    modalLink.href = p.url;

    modalTags.innerHTML = "";
    p.tags.forEach(function (tag) {
      var span = document.createElement("span");
      span.textContent = tag;
      modalTags.appendChild(span);
    });

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    if (NV.lenis) NV.lenis.stop();

    var closeBtn = modal.querySelector(".modal__close");
    window.setTimeout(function () {
      closeBtn.focus();
    }, 60);
  }

  function closeModal() {
    if (!modal || !modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    if (NV.lenis) NV.lenis.start();
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  document.addEventListener("click", function (e) {
    var opener = e.target.closest("[data-project-open]");
    if (opener) {
      e.preventDefault();
      openModal(opener.getAttribute("data-id"));
      return;
    }
    if (e.target.closest("[data-modal-close]")) closeModal();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeModal();

    // simple focus trap inside the modal
    if (e.key === "Tab" && modal && modal.classList.contains("is-open")) {
      var focusables = modal.querySelectorAll(
        'a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  document.addEventListener("nv:close-overlays", closeModal);

  /* ---------------- scroll animations ---------------- */

  var items = document.querySelectorAll(".work-item");

  if (!NV.reduced && typeof gsap !== "undefined") {
    items.forEach(function (item) {
      var media = item.querySelector(".work-item__media");
      var image = item.querySelector(".parallax-media");
      var title = item.querySelector(".work-item__title");
      var desc = item.querySelector(".work-item__desc");
      var brand = item.querySelector(".work-item__brand");

      // masked-line starting state
      gsap.set([title, desc], {
        clipPath: "inset(0% 0% 100% 0%)",
        y: 26
      });

      var tl = gsap.timeline({
        scrollTrigger: {
          trigger: item,
          start: "top 74%",
          once: true
        }
      });

      tl.from(media, { y: 70, opacity: 0, duration: 1, ease: "power3.out" })
        .to(
          title,
          { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 0.8, ease: "power3.out" },
          "-=0.55"
        )
        .to(
          desc,
          { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 0.7, ease: "power3.out" },
          "-=0.5"
        )
        .from(brand, { y: 24, opacity: 0, duration: 0.6, ease: "power3.out" }, "-=0.45");

      // gentle image parallax while the block travels through the viewport
      if (image && media) {
        gsap.fromTo(
          image,
          { yPercent: -7 },
          {
            yPercent: 7,
            ease: "none",
            scrollTrigger: {
              trigger: media,
              start: "top bottom",
              end: "bottom top",
              scrub: true
            }
          }
        );
      }
    });

    // safety: never leave project text clipped if a trigger misfires
    window.setTimeout(function () {
      items.forEach(function (item) {
        var targets = [item.querySelector(".work-item__title"), item.querySelector(".work-item__desc")];
        gsap.set(targets, { clipPath: "inset(0% 0% 0% 0%)", y: 0 });
      });
    }, 4500);
  }
})();
