import * as THREE from 'three';

/* ============================================================
   THREE.JS — 3D Scene
   ============================================================ */
const threeContainer = document.getElementById('threeContainer');
let scene, camera, renderer;
let particles, torusKnot, icosahedron, rings = [];
let mouseX = 0, mouseY = 0, targetMouseX = 0, targetMouseY = 0;

function initThree() {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 14;

  renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  threeContainer.appendChild(renderer.domElement);

  /* --- Particles --- */
  const count = 2000;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const radius = 6 + Math.random() * 18;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.cos(phi);
    positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
    const hue = Math.random();
    const c = new THREE.Color().setHSL(hue, 0.6 + Math.random() * 0.3, 0.4 + Math.random() * 0.4);
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const pMat = new THREE.PointsMaterial({
    size: 0.07,
    vertexColors: true,
    transparent: true,
    opacity: 0.5,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  /* --- Torus Knot --- */
  const tkGeo = new THREE.TorusKnotGeometry(1.1, 0.35, 128, 32);
  const tkMat = new THREE.MeshPhysicalMaterial({
    color: 0x22d3ee,
    wireframe: true,
    transparent: true,
    opacity: 0.15,
    emissive: 0x22d3ee,
    emissiveIntensity: 0.12,
  });
  torusKnot = new THREE.Mesh(tkGeo, tkMat);
  torusKnot.position.set(-3.5, -0.5, -3);
  scene.add(torusKnot);

  /* --- Icosahedron --- */
  const icoGeo = new THREE.IcosahedronGeometry(0.9, 0);
  const icoMat = new THREE.MeshPhysicalMaterial({
    color: 0xec4899,
    wireframe: true,
    transparent: true,
    opacity: 0.1,
    emissive: 0xec4899,
    emissiveIntensity: 0.08,
  });
  icosahedron = new THREE.Mesh(icoGeo, icoMat);
  icosahedron.position.set(4, 0.5, -4);
  scene.add(icosahedron);

  /* --- Rings --- */
  const ringColors = [0x3b82f6, 0xec4899, 0xf59e0b, 0x22d3ee];
  for (let i = 0; i < 4; i++) {
    const ringMat = new THREE.MeshPhysicalMaterial({
      color: ringColors[i],
      wireframe: true,
      transparent: true,
      opacity: 0.07 + i * 0.01,
      emissive: ringColors[i],
      emissiveIntensity: 0.05 + i * 0.01,
    });
    const r = 2 + i * 0.7;
    const ringGeo = new THREE.TorusGeometry(r, 0.025, 20, 64);
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(3.5, 0.3 - i * 0.6, -1.5 - i * 0.5);
    ring.rotation.x = Math.PI / 3 + i * 0.25;
    ring.rotation.y = i * 0.4;
    scene.add(ring);
    rings.push(ring);
  }
  /* Extra small ring near hero */
  const smallRingMat = new THREE.MeshPhysicalMaterial({
    color: 0x22d3ee,
    wireframe: true,
    transparent: true,
    opacity: 0.04,
    emissive: 0x22d3ee,
    emissiveIntensity: 0.03,
  });
  const srGeo = new THREE.TorusGeometry(1.6, 0.02, 16, 48);
  const sr = new THREE.Mesh(srGeo, smallRingMat);
  sr.position.set(-2, 2, -1);
  sr.rotation.x = Math.PI / 2.5;
  scene.add(sr);
  rings.push(sr);

  /* --- Lights --- */
  const ambient = new THREE.AmbientLight(0x222244, 0.5);
  scene.add(ambient);
  const pl = new THREE.PointLight(0x22d3ee, 0.8, 20);
  pl.position.set(2, 3, 4);
  scene.add(pl);
  const pl2 = new THREE.PointLight(0x8b5cf6, 0.5, 20);
  pl2.position.set(-3, -1, 5);
  scene.add(pl2);
}

function animateThree() {
  requestAnimationFrame(animateThree);

  targetMouseX += (mouseX - targetMouseX) * 0.04;
  targetMouseY += (mouseY - targetMouseY) * 0.04;

  if (particles) {
    particles.rotation.x = targetMouseY * 0.25;
    particles.rotation.y = targetMouseX * 0.25;
    particles.rotation.z += 0.0003;
  }
  if (torusKnot) {
    torusKnot.rotation.x += 0.004;
    torusKnot.rotation.y += 0.007;
    torusKnot.position.x = -3.5 + targetMouseX * 0.4;
    torusKnot.position.y = -0.5 - targetMouseY * 0.25;
  }
  if (icosahedron) {
    icosahedron.rotation.x += 0.003;
    icosahedron.rotation.y += 0.005;
    icosahedron.position.x = 4 + targetMouseX * 0.3;
    icosahedron.position.y = 0.5 - targetMouseY * 0.2;
  }
  rings.forEach((ring, i) => {
    ring.rotation.x += 0.002 + i * 0.0008;
    ring.rotation.y += 0.004 + i * 0.0015;
    ring.position.x += targetMouseX * 0.002;
    ring.position.y -= targetMouseY * 0.0015;
  });

  renderer.render(scene, camera);
}

/* ============================================================
   SCROLL-DRIVEN VIDEOS
   ============================================================ */
function initScrollVideos() {
  const sections = document.querySelectorAll('[data-video]');
  if (!sections.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const video = entry.target.querySelector('.section-video');
      if (!video) return;
      if (entry.isIntersecting) {
        video.play().catch(() => {});
        video.style.opacity = '0.12';
      } else {
        video.pause();
        video.style.opacity = '0.04';
      }
    });
  }, { threshold: 0.3, rootMargin: '0px 0px -50px 0px' });
  sections.forEach((s) => observer.observe(s));
}

/* ============================================================
   REVEAL ANIMATIONS
   ============================================================ */
function initRevealAnimations() {
  const reveals = document.querySelectorAll('[data-reveal]');
  if (!reveals.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  reveals.forEach((el) => observer.observe(el));
}

/* ============================================================
   COUNTERS
   ============================================================ */
function initCounters() {
  const counters = document.querySelectorAll('.counter');
  if (!counters.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = Number(el.dataset.target) || 0;
      const suffix = el.dataset.suffix || '';
      const duration = 1200;
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = `${Math.round(target * eased)}${suffix}`;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach((c) => observer.observe(c));
}

/* ============================================================
   SKILL BARS
   ============================================================ */
function initSkillBars() {
  const bars = document.querySelectorAll('.skill-bar span');
  if (!bars.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const val = Number(entry.target.dataset.progress) || 0;
      setTimeout(() => { entry.target.style.width = `${val}%`; }, 200);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.3 });
  bars.forEach((b) => observer.observe(b));
}

/* ============================================================
   SCROLL PROGRESS
   ============================================================ */
function initScrollProgress() {
  const bar = document.querySelector('.scroll-progress');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const t = document.documentElement.scrollTop || document.body.scrollTop;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = `${h > 0 ? Math.min(100, (t / h) * 100) : 0}%`;
  }, { passive: true });
}

/* ============================================================
   HEADER
   ============================================================ */
function initHeaderScroll() {
  const header = document.getElementById('siteHeader');
  if (!header) return;
  let last = 0;
  window.addEventListener('scroll', () => {
    const cur = window.scrollY;
    header.classList.toggle('scrolled', cur > 30);
    header.classList.toggle('hidden', cur > last && cur > 120);
    last = cur <= 0 ? 0 : cur;
  }, { passive: true });
}

/* ============================================================
   ACTIVE NAV
   ============================================================ */
function initActiveNav() {
  const links = document.querySelectorAll('[data-nav]');
  const dots = document.querySelectorAll('[data-navdot]');
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  if (!sections.length) return;
  const allLinks = [...links, ...dots];
  const update = () => {
    const pos = window.scrollY + 150;
    let id = sections[0]?.id || '';
    sections.forEach((sec) => {
      const top = sec.offsetTop;
      if (pos >= top && pos < top + sec.offsetHeight) id = sec.id;
    });
    allLinks.forEach((link) => {
      const href = link.getAttribute('href') || '';
      link.classList.toggle('active', href === `#${id}`);
    });
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* ============================================================
   MAGNETIC
   ============================================================ */
function initMagnetic() {
  document.querySelectorAll('[data-magnetic]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `translate(${x * 10}px, ${y * 8}px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}

/* ============================================================
   TILT
   ============================================================ */
function initTilt() {
  document.querySelectorAll('[data-tilt]').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(1000px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });
}

/* ============================================================
   CURSOR GLOW
   ============================================================ */
function initCursorGlow() {
  const g = document.querySelector('.cursor-glow');
  if (!g) return;
  window.addEventListener('pointermove', (e) => {
    g.style.left = `${e.clientX}px`;
    g.style.top = `${e.clientY}px`;
  });
}

/* ============================================================
   MOBILE NAV
   ============================================================ */
function initMobileNav() {
  const ham = document.getElementById('hamburger');
  const nav = document.getElementById('siteNav');
  if (!ham || !nav) return;
  ham.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    ham.classList.toggle('active');
    ham.setAttribute('aria-expanded', open);
  });
  nav.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      nav.classList.remove('open');
      ham.classList.remove('active');
      ham.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ============================================================
   YEAR
   ============================================================ */
function setYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = new Date().getFullYear();
}

/* ============================================================
   LOADING SCREEN
   ============================================================ */
function initLoadingScreen() {
  const loader = document.getElementById('loadingScreen');
  if (!loader) return;
  window.addEventListener('load', () => {
    setTimeout(() => loader.classList.add('hidden'), 600);
  });
}

/* ============================================================
   FORM
   ============================================================ */
function initForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const status = form.querySelector('.form-status');
    if (btn) { btn.textContent = 'Sent!'; btn.disabled = true; }
    if (status) status.textContent = 'Thanks — your message is ready to send.';
    setTimeout(() => {
      if (btn) { btn.textContent = 'Send Inquiry'; btn.disabled = false; }
      if (status) status.textContent = '';
      form.reset();
    }, 1800);
  });
}

/* ============================================================
   SMOOTH SCROLL
   ============================================================ */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const t = document.querySelector(a.getAttribute('href'));
      if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
  });
}

/* ============================================================
   TYPING EFFECT (hero name)
   ============================================================ */
function initTypewriter() {
  const el = document.getElementById('typewriterName');
  if (!el) return;
  const text = el.textContent.trim();
  el.textContent = '';
  let i = 0;
  const speed = 60;
  const type = () => {
    if (i < text.length) {
      el.textContent += text.charAt(i);
      i++;
      setTimeout(type, speed);
    }
  };
  setTimeout(type, 400);
}

/* ============================================================
   RESIZE
   ============================================================ */
function initResize() {
  window.addEventListener('resize', () => {
    if (!camera || !renderer) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  });
}

/* ============================================================
   MOUSE TRACKING
   ============================================================ */
function initMouseTracking() {
  document.addEventListener('pointermove', (e) => {
    mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
  });
}

/* ============================================================
   INIT
   ============================================================ */
function init() {
  initThree();
  animateThree();
  initMouseTracking();
  initResize();
  initTypewriter();
  initScrollVideos();
  initRevealAnimations();
  initCounters();
  initSkillBars();
  initScrollProgress();
  initHeaderScroll();
  initActiveNav();
  initMagnetic();
  initTilt();
  initCursorGlow();
  initMobileNav();
  initSmoothScroll();
  initForm();
  setYear();
  initLoadingScreen();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
