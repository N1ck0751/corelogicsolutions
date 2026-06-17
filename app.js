/* Core Logic Solutions — lightweight reactive layer (no framework) */
(() => {
  'use strict';

  // ---------- tiny helpers ----------
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const on = (el, ev, fn, opts) => el && el.addEventListener(ev, fn, opts);

  // ---------- year ----------
  const y = $('[data-year]'); if (y) y.textContent = new Date().getFullYear();

  // ---------- sticky nav shadow ----------
  const nav = $('[data-nav]');
  const onScroll = () => {
    if (!nav) return;
    nav.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  on(window, 'scroll', onScroll, { passive: true });
  onScroll();

  // ---------- reference-style mouse interactions ----------
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (canHover) {
    const root = document.documentElement;
    let cursorFrame = false;
    on(window, 'pointermove', (event) => {
      if (cursorFrame) return;
      cursorFrame = true;
      requestAnimationFrame(() => {
        root.style.setProperty('--cursor-x', `${event.clientX}px`);
        root.style.setProperty('--cursor-y', `${event.clientY}px`);
        root.style.setProperty('--cursor-opacity', '1');
        cursorFrame = false;
      });
    }, { passive: true });
    on(document, 'mouseleave', () => root.style.setProperty('--cursor-opacity', '0'));

    $$('.svc, .why, .steps li, .project-card, .cta__inner').forEach((card) => {
      card.classList.add('mouse-card');
      on(card, 'pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const rotateY = ((x / rect.width) - 0.5) * 4;
        const rotateX = ((y / rect.height) - 0.5) * -4;
        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
        card.style.setProperty('--tilt-x', `${rotateX}deg`);
        card.style.setProperty('--tilt-y', `${rotateY}deg`);
      });
      on(card, 'pointerleave', () => {
        card.style.setProperty('--tilt-x', '0deg');
        card.style.setProperty('--tilt-y', '0deg');
      });
    });

    $$('.btn').forEach((button) => {
      on(button, 'pointermove', (event) => {
        const rect = button.getBoundingClientRect();
        button.style.setProperty('--mag-x', `${(event.clientX - rect.left - rect.width / 2) * 0.1}px`);
        button.style.setProperty('--mag-y', `${(event.clientY - rect.top - rect.height / 2) * 0.14}px`);
      });
      on(button, 'pointerleave', () => {
        button.style.setProperty('--mag-x', '0px');
        button.style.setProperty('--mag-y', '0px');
      });
    });
  }

  // ---------- reveal on scroll (IntersectionObserver) ----------
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e, i) => {
        if (e.isIntersecting) {
          // stagger siblings slightly
          const delay = Math.min(i * 60, 240);
          e.target.style.transitionDelay = delay + 'ms';
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('is-in'));
  }

  // ---------- subtle hero parallax (rAF throttled) ----------
  const glow = $('.hero__glow');
  const stack = $('.card-stack');
  let ticking = false;
  on(window, 'mousemove', (e) => {
    if (!stack && !glow) return;
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const x = (e.clientX / window.innerWidth - 0.5);
      const y = (e.clientY / window.innerHeight - 0.5);
      if (glow)  glow.style.transform  = `translate(calc(-50% + ${x * 30}px), ${y * 20}px)`;
      if (stack) stack.style.transform = `translate3d(${x * -14}px, ${y * -10}px, 0)`;
      ticking = false;
    });
  });

  // ---------- contact form (WhatsApp, no backend) ----------
  const form = $('[data-form]');
  const hint = $('[data-form-hint]');
  on(form, 'submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name    = (data.get('name')    || '').toString().trim();
    const email   = (data.get('email')   || '').toString().trim();
    const company = (data.get('company') || '').toString().trim();
    const message = (data.get('message') || '').toString().trim();
    if (!name || !email || !message) {
      hint.textContent = 'Bitte Name, E-Mail und Nachricht ausfüllen.';
      hint.style.color = '#fca5a5';
      return;
    }
    const body = encodeURIComponent(
`Hallo CoreLogic,

ich möchte eine kostenlose Beratung anfragen.

Name: ${name}
E-Mail: ${email}
Unternehmen: ${company || '-'}

Nachricht:
${message}`);
    window.open(`https://wa.me/4915758291646?text=${body}`, '_blank', 'noopener,noreferrer');
    hint.style.color = '';
    hint.textContent = 'WhatsApp wird mit deiner Nachricht geöffnet…';
    setTimeout(() => form.reset(), 400);
  });
})();
