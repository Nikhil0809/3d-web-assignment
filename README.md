# NVRMND Studio — Homepage Recreation

A frontend assessment build: a from-scratch recreation of the
[NVRMND Studio](https://www.nvrmndstudio.com/) homepage, focusing on the
interactions, motion and overall feel of the original.

> This is a learning/assessment project. Branding, copy and visual assets are
> referenced from the original website and remain property of their owners;
> they are used here only to recreate the homepage for evaluation.

## What was built

A single-page studio website with the same section flow as the original:

1. **Preloader** — blue block grid with the logo, dissolving in a random stagger
2. **Hero** — masked line-by-line title reveal, animated selection corners, CTA row and bottom meta bar
3. **About** — statement that highlights word-by-word on scroll, finger pointer and punch line
4. **Selected Work** — five case-study blocks with image parallax, masked title/description reveals and a preview modal
5. **Process** — MAP / MAKE / MOVE rows with the original diagram SVGs
6. **Services** — three pricing rows with hover fill, arrows and package-aware contact form
7. **Testimonials** — feedback slider with arrows, dots, swipe, keyboard and autoplay
8. **Hero Offer** — floating ticket composition
9. **Archives** — nine article rows with a blue sweep hover effect
10. **Newsletter / 404 Archives** — dark magazine section with a working (front-end only) form
11. **Footer** — big wordmark, link columns and legal row

Site-wide interactions:

- **Lenis** smooth scrolling wired into GSAP's ticker and ScrollTrigger
- **Custom lime cursor** with a context-aware label (`data-cursor`)
- **Full-screen blue menu** with clip-path reveal, staggered pixel links and a moving corner frame
- **Contact drawer** with validation, package pre-selection and success state
- **Project modal** with focus trap, ESC close and scroll locking
- **Magnetic buttons**, rolling character hover links, back-to-top button
- `prefers-reduced-motion` support, touch-device fallbacks and responsive layouts

## Tech stack

- Plain **HTML5 + CSS3 + vanilla JavaScript** (no build step, no framework)
- **GSAP 3.15** + **ScrollTrigger** for animation
- **Lenis** for smooth scrolling
- **Three.js r149** for the subtle wireframe + particle field behind the hero
- Fonts: **Inter** (body) and **Silkscreen** (pixel display face)
- GSAP, Lenis and Three.js are vendored locally in `scripts/vendor/`, so the page also works offline once fonts are cached.

## Running it locally

Option A — just open the file:

```
index.html
```

Everything is relative and all scripts are classic scripts (no modules), so
double-clicking `index.html` works.

Option B — local server (recommended, avoids any file:// quirks):

```bash
# from the project folder
npx serve .
# or
python -m http.server 8080
```

Then open the printed local URL.

## Project structure

```
assignment/
├── index.html              # all page markup and content
├── styles/
│   ├── tokens.css          # colors, fonts, spacing, easing variables
│   ├── base.css            # reset, typography, buttons, forms, helpers
│   ├── chrome.css          # preloader, cursor, nav, menu, drawer, modal, footer
│   ├── sections.css        # every homepage section
│   └── responsive.css      # tablet / phone breakpoints
├── scripts/
│   ├── vendor/             # gsap, ScrollTrigger, lenis, three (local copies)
│   ├── main.js             # GSAP/Lenis setup, smooth anchors, back-to-top
│   ├── preloader.js        # intro block grid
│   ├── cursor.js           # custom cursor + labels
│   ├── menu.js             # full-screen menu + moving corners
│   ├── text-effects.js     # rolling hover letters + hero intro
│   ├── reveal.js           # scroll reveals + word scrub
│   ├── work.js             # project data, modal, work animations
│   ├── testimonials.js     # feedback slider
│   ├── forms.js            # contact drawer + form validation
│   └── three-scene.js      # Three.js hero wireframe + particle field
└── assets/
    ├── images/             # project covers, avatars, magazine, tickets
    └── icons/              # logos, process diagrams, service marks
```

## How the motion is organised (quick explanation)

- **Smooth scroll:** `Lenis` drives the scroll position; `ScrollTrigger.update`
  is called on every Lenis scroll event and Lenis itself is advanced from
  GSAP's ticker (`main.js`).
- **Scroll reveals:** elements opt in with `data-reveal="up|left|right|fade|zoom"`;
  `reveal.js` creates one `ScrollTrigger` per element.
- **Word highlight:** the About paragraph is split into `.about-word` spans and
  their opacity is scrubbed against the scroll position.
- **Work blocks:** each `.work-item` has its own timeline (image entrance,
  clipped text reveal, brand row) plus a scrubbed parallax on the image.
- **Menu corners:** one `.menu__corners` frame is measured against the hovered
  link's `getBoundingClientRect()` and tweened with GSAP.
- **Overlays:** menu, drawer and modal each lock Lenis with `lenis.stop()` and
  release it with `lenis.start()`; a shared `nv:close-overlays` event closes
  everything when an anchor link is used.
- **Hero 3D field:** `three-scene.js` creates a transparent Three.js scene on the
  hero `<canvas>` — a wireframe icosahedron, two orbit rings and brand-coloured
  particles — with gentle pointer parallax. It skips frames while the hero is
  off-screen, uses fewer particles on phones and renders a single static frame
  when `prefers-reduced-motion` is set.

## Accessibility & responsiveness

- Semantic landmarks (`header / nav / main / section / footer`), aria labels,
  `aria-expanded`, `aria-hidden`, focus states and a modal focus trap
- Keyboard: ESC closes overlays, arrow keys move testimonials
- Animations are disabled/shortened under `prefers-reduced-motion`
- Cursor and hover-only effects are disabled on touch / coarse pointers
- Layout adapts at 1180px, 960px, 680px and 380px

## Deployment

The site is fully static — deploy the folder to **GitHub Pages**, **Netlify**
(drag-and-drop) or **Vercel**.

For GitHub Pages: push to `main`, then in the repo go to
**Settings → Pages → Deploy from branch → main / root**.
