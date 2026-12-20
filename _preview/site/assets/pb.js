/* Pixel and Brush: logo intro, scroll reveals, tagline word reveal. */
{
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // logo intro: plays once per visit, any click skips it
  const intro = document.querySelector('.intro');
  if (intro) {
    const done = () => { intro.remove(); try { sessionStorage.setItem('pbIntro', '1'); } catch (e) {} };
    if (root.classList.contains('intro-seen')) intro.remove();
    else {
      intro.addEventListener('animationend', e => { if (e.target === intro) done(); });
      intro.addEventListener('click', done);
    }
  }

  // section reveals: rise 32px and fade in, once
  const rv = [...document.querySelectorAll('.rv')];
  if ('IntersectionObserver' in window && !still) {
    root.classList.add('js');
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -10% 0px' });
    rv.forEach(el => io.observe(el));
  }

  // tagline: each word lights up as it crosses a line 60% down the screen
  const tag = document.querySelector('[data-tag]');
  if (tag) {
    const wrapWords = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(part); return; }
            const s = document.createElement('span');
            s.className = 'w' + (node.classList && node.classList.contains('hl') ? ' hl' : '');
            s.textContent = part; frag.append(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) wrapWords(n);
      });
    };
    wrapWords(tag);
    const words = [...tag.querySelectorAll('.w')];
    if (still) words.forEach(w => w.classList.add('on'));
    else {
      let ticking = false;
      const update = () => {
        ticking = false;
        const line = innerHeight * 0.6;
        words.forEach(w => w.classList.toggle('on', w.getBoundingClientRect().top < line));
      };
      const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
      addEventListener('scroll', onScroll, { passive: true });
      addEventListener('resize', onScroll);
      update();
    }
  }
}
