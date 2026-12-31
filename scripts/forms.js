/* ============================================================
   forms.js — contact drawer + all forms.
   Forms are front-end only for the assessment: validation,
   a short fake "sending" state and an inline success message.
   ============================================================ */

(function () {
  "use strict";

  /* ---------------- contact drawer ---------------- */

  var drawer = document.getElementById("contactDrawer");
  var packageSelect = document.getElementById("packageSelect");
  var lastFocused = null;

  function openDrawer(pkg) {
    if (!drawer) return;
    lastFocused = document.activeElement;

    if (pkg && packageSelect) packageSelect.value = pkg;

    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    if (NV.lenis) NV.lenis.stop();

    window.setTimeout(function () {
      var first = drawer.querySelector("input, textarea, select, button");
      if (first) first.focus();
    }, 350);
  }

  function closeDrawer() {
    if (!drawer || !drawer.classList.contains("is-open")) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    if (NV.lenis) NV.lenis.start();
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  document.addEventListener("click", function (e) {
    var opener = e.target.closest("[data-drawer-open]");
    if (opener) {
      e.preventDefault();
      openDrawer(opener.getAttribute("data-package"));
      return;
    }
    if (e.target.closest("[data-drawer-close]")) closeDrawer();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeDrawer();
  });

  document.addEventListener("nv:close-overlays", closeDrawer);

  /* ---------------- form handling ---------------- */

  var SUCCESS = {
    newsletter: "You're in! Check your inbox for the next edition.",
    contact: "Thanks! Your inquiry is in — we'll reply within two business days."
  };

  document.querySelectorAll("form[data-form]").forEach(function (form) {
    var note = form.querySelector("[data-form-message]");
    var submitBtn = form.querySelector('button[type="submit"]');
    var defaultLabel = submitBtn
      ? (submitBtn.querySelector(".btn__label") || submitBtn).textContent.trim()
      : "Submit";

    function setNote(text, type) {
      if (!note) return;
      note.textContent = text;
      note.className = "form-note" + (type ? " is-" + type : "");
    }

    // clear an error as the user fixes the field
    form.addEventListener("input", function (e) {
      if (e.target.matches("input, textarea, select") && e.target.checkValidity()) {
        e.target.removeAttribute("aria-invalid");
        if (note && note.classList.contains("is-error")) setNote("", "");
      }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var fields = Array.from(form.querySelectorAll("input, textarea, select")).filter(
        function (f) {
          return f.required;
        }
      );

      var firstBad = null;
      fields.forEach(function (field) {
        if (!field.checkValidity()) {
          field.setAttribute("aria-invalid", "true");
          if (!firstBad) firstBad = field;
        } else {
          field.removeAttribute("aria-invalid");
        }
      });

      if (firstBad) {
        setNote("Please add a valid name and email first.", "error");
        firstBad.focus();
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        var label = submitBtn.querySelector(".btn__label");
        if (label) label.textContent = "Sending…";
      }
      setNote("Sending your message…", "");

      // no backend in this assessment — simulate the round trip
      window.setTimeout(function () {
        form.reset();
        if (submitBtn) {
          submitBtn.disabled = false;
          var label = submitBtn.querySelector(".btn__label");
          if (label) label.textContent = defaultLabel;
        }
        setNote(SUCCESS[form.getAttribute("data-form")] || "Thank you!", "success");
      }, 900);
    });
  });
})();
