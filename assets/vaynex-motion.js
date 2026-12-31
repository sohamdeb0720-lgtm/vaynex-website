(()=>{const media=matchMedia('(prefers-reduced-motion: reduce)');const items=[...document.querySelectorAll('#services .section-top > *,#services .service,#work .section-top > *,#work .work-card,#approach .statement-inner > div:first-child > *,#approach .principle,#approach .step,#faq .section-top > *,#faq .faq-item,#enquiry .contact-grid > div:first-child > *')];const active=new Set();let queued=false;const clamp=n=>Math.max(0,Math.min(1,n));function reset(el){el.classList.remove('in-focus');el.style.removeProperty('--motion-opacity');el.style.removeProperty('--motion-y');el.style.removeProperty('--image-y')}function draw() {
  queued = false;
  if (media.matches) return;
  const h = innerHeight;
  // Measure before writing styles. Exclude the previous frame's reveal offset.
  const frames = Array.from(active, el => {
    const rect = el.getBoundingClientRect();
    const offset = el.matches(':focus-within') ? 0 : parseFloat(el.style.getPropertyValue('--motion-y')) || 0;
    return {el, top:rect.top - offset, height:rect.height};
  });
  for (const {el,top,height} of frames) {
    const gentle = el.matches('.faq-item');
    const range = gentle ? 130 : Math.min(300,h*.36);
    const fraction = clamp((h-top)/range);
    const progress = fraction*fraction*(3-2*fraction);
    const remaining = 1-progress;
    el.style.setProperty('--motion-opacity', (1-remaining*(gentle ? .35 : .85)).toFixed(3));
    el.style.setProperty('--motion-y', (remaining*(gentle ? 15 : 54)).toFixed(2)+'px');
    const center = (h*.5-top-height*.5)/h;
    if (el.matches('.work-card,.service,.step,.principle'))
      el.classList.toggle('in-focus', Math.abs(center)<.23);
    if (el.matches('.work-card')) {
      const distance = Math.min(height*.04,innerWidth<=760 ? 18 : 10);
      el.style.setProperty('--image-y', ((clamp(center+.5)*2-1)*distance).toFixed(2)+'px');
    }
  }
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(draw)}}if(!('IntersectionObserver'in window))return;const observer=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting)active.add(e.target);else{active.delete(e.target);reset(e.target)}}schedule()},{rootMargin:'100px 0px 100px 0px'});function configure(){observer.disconnect();active.clear();items.forEach(reset);document.documentElement.classList.toggle('motion-ready',!media.matches);if(!media.matches)items.forEach(el=>{el.classList.add('motion-item');observer.observe(el)});schedule()}addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});media.addEventListener?.('change',configure);configure()})();

// Keep native scrolling and pinch zoom while following a single finger.
(() => {
  const enabled = matchMedia('(pointer:coarse) and (prefers-reduced-motion:no-preference)');
  const orb = document.querySelector('.hero .orb-stage');
  const hero = orb?.closest('.hero');
  if (!hero) return;
  let tracking = false;
  function release() {
    tracking = false;
    orb.style.removeProperty('--touch-x');
    orb.style.removeProperty('--touch-y');
  }
  function follow(event) {
    if (!enabled.matches || event.touches.length !== 1) return release();
    if (!tracking) return;
    const {clientX,clientY} = event.touches[0];
    orb.style.setProperty('--touch-x', (clientX / innerWidth - .5) * 40 + 'px');
    orb.style.setProperty('--touch-y', (clientY / innerHeight - .4) * 26 + 'px');
  }
  hero.addEventListener('touchstart', event => {
    if (event.target.closest('a,button,input')) return;
    tracking = true;
    follow(event);
  }, {passive:true});
  hero.addEventListener('touchmove', follow, {passive:true});
  for (const type of ['touchend','touchcancel']) hero.addEventListener(type, release, {passive:true});
  enabled.addEventListener?.('change',release);
})();
