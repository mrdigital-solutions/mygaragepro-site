import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);
gsap.defaults({ ease: 'expo.out', duration: 1.1 });

const html = document.documentElement;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function demarrer() {
  /* Défilement fluide, synchronisé avec ScrollTrigger */
  const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -96 } });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  html.classList.add('lenis');
  window.__lenis = lenis;

  /* États de départ posés par GSAP, puis on retire le masquage CSS */
  const titre = SplitText.create('.heros-titre', { type: 'words', mask: 'words', aria: 'auto' });
  gsap.set(titre.words, { yPercent: 110 });
  gsap.set('.heros .revele', { autoAlpha: 0, y: 28 });
  gsap.set('.ecran-ordi', { autoAlpha: 0, y: 60, rotate: 2 });
  gsap.set('.ecran-tel', { autoAlpha: 0, y: 90, rotate: -6 });
  const autres = $$('.revele').filter((el) => !el.closest('.heros'));
  gsap.set(autres, { autoAlpha: 0, y: 36 });
  html.classList.add('anim-pret');

  /* Entrée du héros */
  gsap.timeline({ delay: 0.1 })
    .to(titre.words, { yPercent: 0, duration: 1.2, stagger: 0.06 })
    .to('.heros .revele', { autoAlpha: 1, y: 0, stagger: 0.08 }, 0.35)
    .to('.ecran-ordi', { autoAlpha: 1, y: 0, rotate: 0, duration: 1.4 }, 0.3)
    .to('.ecran-tel', { autoAlpha: 1, y: 0, rotate: 0, duration: 1.4, ease: 'back.out(1.4)' }, 0.55);

  /* Les écrans du héros glissent légèrement au défilement */
  gsap.to('.ecran-ordi', { yPercent: -10, ease: 'none', scrollTrigger: { trigger: '.heros', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.ecran-tel', { yPercent: -28, ease: 'none', scrollTrigger: { trigger: '.heros', start: 'top top', end: 'bottom top', scrub: true } });

  /* Apparitions au défilement, par groupes */
  ScrollTrigger.batch(autres, {
    start: 'top 88%',
    once: true,
    onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, stagger: 0.09, overwrite: true, onComplete: () => { gsap.set(els, { clearProps: 'transform,opacity,visibility' }); els.forEach((el) => el.classList.add('vu')); } }),
  });

  /* Photos : léger effet de profondeur */
  $$('.parallaxe').forEach((img) => {
    gsap.fromTo(img, { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: img.closest('.photo-cadre'), start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* Synchro : l'ordinateur et le téléphone se rapprochent */
  gsap.fromTo('.sync-ordi', { x: -60 }, { x: 0, ease: 'none', scrollTrigger: { trigger: '.sync-visuel', start: 'top bottom', end: 'center center', scrub: true } });
  gsap.fromTo('.sync-tel', { x: 80, rotate: 6 }, { x: 0, rotate: 0, ease: 'none', scrollTrigger: { trigger: '.sync-visuel', start: 'top bottom', end: 'center center', scrub: true } });

  /* Compteur de la démo */
  $$('.compteur').forEach((el) => {
    const cible = Number(el.dataset.cible), o = { v: 0 };
    el.textContent = '0';
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => gsap.to(o, { v: cible, duration: 1.6, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(o.v); } }) });
  });

  /* Boutons aimantés */
  $$('.aimant').forEach((b) => {
    const x = gsap.quickTo(b, 'x', { duration: 0.6, ease: 'power3.out' });
    const y = gsap.quickTo(b, 'y', { duration: 0.6, ease: 'power3.out' });
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.25); y((e.clientY - r.top - r.height / 2) * 0.35); });
    b.addEventListener('pointerleave', () => { x(0); y(0); });
  });

  /* Grand nom du pied de page : monte jusqu'au bas de la page */
  gsap.fromTo('.mot-geant span', { yPercent: 100 }, {
    yPercent: 0, ease: 'none',
    scrollTrigger: { trigger: '.mot-geant', start: 'top bottom', end: () => Math.min(ScrollTrigger.maxScroll(window), $('.mot-geant').getBoundingClientRect().bottom + scrollY - innerHeight * 0.85), scrub: true, invalidateOnRefresh: true },
  });

  addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}
