/* ============================================================
   three-scene.js — subtle blueprint 3D field behind the hero.

   A low-opacity wireframe shape, two orbit rings and a cloud of
   brand-coloured points. It reacts gently to the mouse, pauses
   when the hero is off-screen, renders fewer particles on phones
   and draws a single static frame for reduced-motion users.

   Everything here is plain Three.js (r149 global build):
   scene + camera + renderer, a few meshes, one animation loop.
   ============================================================ */

(function () {
  "use strict";

  var canvas = document.getElementById("hero3d");
  if (!canvas || typeof THREE === "undefined") return;

  var reduce = window.NV ? NV.reduced : false;
  var isTouch = window.NV ? NV.isTouch : window.matchMedia("(pointer: coarse)").matches;

  var BLUE = 0x033fed;
  var LIME = 0xbefd66;

  /* ---------- renderer / scene / camera ---------- */

  var renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true, // page background shows through
    antialias: !isTouch
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isTouch ? 1.5 : 2));

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
  // farther back on narrow screens so the shapes don't fill the portrait frame
  camera.position.set(0, 0, isTouch ? 10.5 : 7.5);

  function resize() {
    var w = canvas.clientWidth || window.innerWidth;
    var h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false); // CSS controls the element size
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  /* ---------- shapes ---------- */

  var group = new THREE.Group();
  scene.add(group);

  // main wireframe icosahedron
  var core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.05, 1),
    new THREE.MeshBasicMaterial({ color: BLUE, wireframe: true, transparent: true, opacity: 0.18 })
  );
  group.add(core);

  // two thin orbit rings
  var ringA = new THREE.Mesh(
    new THREE.TorusGeometry(2.85, 0.012, 8, 140),
    new THREE.MeshBasicMaterial({ color: BLUE, transparent: true, opacity: 0.28 })
  );
  ringA.rotation.x = Math.PI / 2.35;
  group.add(ringA);

  var ringB = new THREE.Mesh(
    new THREE.TorusGeometry(3.35, 0.01, 8, 140),
    new THREE.MeshBasicMaterial({ color: LIME, transparent: true, opacity: 0.22 })
  );
  ringB.rotation.x = Math.PI / 1.7;
  ringB.rotation.y = 0.45;
  group.add(ringB);

  /* ---------- particle cloud ---------- */

  var COUNT = isTouch ? 220 : 560;
  var positions = new Float32Array(COUNT * 3);
  var colors = new Float32Array(COUNT * 3);
  var cBlue = new THREE.Color(BLUE);
  var cLime = new THREE.Color(LIME);
  var cWhite = new THREE.Color(0xffffff);

  for (var i = 0; i < COUNT; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 17; // x
    positions[i * 3 + 1] = (Math.random() - 0.5) * 10; // y
    positions[i * 3 + 2] = (Math.random() - 0.5) * 7 - 1; // z

    var roll = Math.random();
    var c = roll < 0.68 ? cBlue : roll < 0.9 ? cLime : cWhite;
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  var particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  particleGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  var particles = new THREE.Points(
    particleGeo,
    new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      sizeAttenuation: true
    })
  );
  scene.add(particles);

  // keep the field quiet behind text on phones
  if (isTouch) {
    core.material.opacity = 0.08;
    ringA.material.opacity = 0.12;
    ringB.material.opacity = 0.1;
    particles.material.opacity = 0.55;
  }

  /* ---------- pointer parallax ---------- */

  var targetX = 0;
  var targetY = 0;
  var currentX = 0;
  var currentY = 0;

  if (!isTouch) {
    window.addEventListener(
      "mousemove",
      function (e) {
        targetX = (e.clientX / window.innerWidth - 0.5) * 2;
        targetY = (e.clientY / window.innerHeight - 0.5) * 2;
      },
      { passive: true }
    );
  }

  /* ---------- pause when the hero is off screen ---------- */

  var onScreen = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      function (entries) {
        onScreen = entries[0].isIntersecting;
      },
      { threshold: 0.02 }
    ).observe(canvas);
  }

  window.addEventListener("resize", resize);
  resize();

  // reduced motion: one static frame, no loop
  if (reduce) {
    renderer.render(scene, camera);
    return;
  }

  /* ---------- animation loop ---------- */

  var clock = new THREE.Clock();

  function frame() {
    requestAnimationFrame(frame);
    if (!onScreen) return; // skip drawing while the hero is away

    var t = clock.getElapsedTime();

    core.rotation.y = t * 0.08;
    core.rotation.x = Math.sin(t * 0.16) * 0.18;
    ringA.rotation.z = t * 0.05;
    ringB.rotation.z = -t * 0.045;
    particles.rotation.y = t * 0.014;

    // smooth follow for pointer parallax
    currentX += (targetX - currentX) * 0.045;
    currentY += (targetY - currentY) * 0.045;

    group.rotation.y = currentX * 0.22;
    group.rotation.x = currentY * 0.16;

    camera.position.x += (currentX * 0.45 - camera.position.x) * 0.05;
    camera.position.y += (-currentY * 0.3 - camera.position.y) * 0.05;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }

  frame();
})();
