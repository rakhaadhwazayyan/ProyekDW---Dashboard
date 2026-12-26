import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fmt = (n) => Math.round(n).toLocaleString('id-ID');
export const pct = (n, d = 2) => n.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d }) + '%';

let lenis;
export const goTo = (id) => (lenis ? lenis.scrollTo('#' + id, { offset: -64 }) : document.getElementById(id).scrollIntoView());

export function useMotion(root) {
  useEffect(() => {
    if (reduced()) return;
    lenis = new Lenis();
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (t) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    const ctx = gsap.context(() => {
      const at = (trigger) => ({ trigger, start: 'top 82%', once: true });
      gsap.from('.word > span', { yPercent: 110, opacity: 0, duration: 0.9, stagger: 0.09, ease: 'power3.out', scrollTrigger: at('h1') });
      gsap.from('.intro', { y: 20, opacity: 0, delay: 0.8, stagger: 0.15 });
      gsap.utils.toArray('.reveal').forEach((el) => gsap.from(el, { y: 28, opacity: 0, duration: 0.8, scrollTrigger: at(el) }));
      gsap.utils.toArray('[data-count]').forEach((el) => {
        const o = { v: 0 };
        const d = +el.dataset.digits;
        const show = () => (el.textContent = d ? pct(o.v, d) : fmt(o.v));
        gsap.to(o, { v: +el.dataset.count, duration: 1.6, ease: 'power2.out', onUpdate: show, scrollTrigger: at(el) });
      });
      gsap.from('.tile', { opacity: 0, duration: 0.5, stagger: 0.06, scrollTrigger: at('.treemap') });
    }, root);
    return () => { ctx.revert(); gsap.ticker.remove(tick); lenis.destroy(); lenis = null; };
  }, []);
}
