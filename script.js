(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;

  // Mobile menu
  const menu = $('.menu'), nav = $('#links');
  const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  const closeOutside = e => { if (!e.target.closest(".header")) setMenu(false); };
  document.addEventListener("focusin", closeOutside);
  document.addEventListener("click", closeOutside);
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });

  // Scroll: progress bar, header line, hero depth
  const header = $('.header'), scene = $('#scene');
  const hero = $('.hero'), rig = $('.rig'), slogan = $('.tagline');
  const streets = [[123,334],[233,279],[343,334],[453,279],[343,224],[453,169]];
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const depthCards = $$('[data-tilt]');
  function toggleMotionControl() {
    slogan.disabled = !motion.matches;
    slogan.title = motion.matches ? 'Pause or resume header and map motion' : '';
  }
  toggleMotionControl();
  motion.addEventListener('change', toggleMotionControl);
  slogan.addEventListener('click', () => {
    const paused = document.documentElement.classList.toggle('paused');
    slogan.setAttribute('aria-pressed', String(paused));
  });

  function moveMap() {
    if (!motion.matches || scrollY > hero.offsetHeight + header.offsetHeight) return;
    const grid = $('.hero-grid'), width = rig.offsetWidth;
    const travel = hero.offsetHeight - grid.offsetHeight;
    const start = innerWidth > 860 ? 0 : Math.max(0, hero.offsetHeight - innerHeight * .88);
    const fraction = Math.max(0, Math.min(1, (scrollY - start) / (travel || innerHeight * .55)));
    // Stop one parcel width before the marker, keeping the destination visible.
    const progress = fraction * 4.3;
    const leg = Math.floor(progress);
    const [x,y] = streets[leg], [nextX,nextY] = streets[leg + 1];
    const scale = 1 + fraction * .07;
    const project = (a,b,center) => (center + (a + (b-a)*(progress-leg) - center)*scale) * width/660;
    scene.style.setProperty('--px', project(x,nextX,330) + 'px');
    scene.style.setProperty('--py', project(y,nextY,255) + 'px');
    scene.style.setProperty('--map-scale', scale);
    scene.style.setProperty('--slope', fraction * 15 + 'deg');
    scene.style.setProperty('--bank', fraction * -5 + 'deg');
    scene.style.setProperty('--lift', fraction * 18 + 'px');
    scene.style.setProperty('--spin', 40 + fraction * 360 + 'deg');
  }
  function moveCards() {
    if (!motion.matches) return;
    for (const el of depthCards) {
      const rect = el.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight) continue;
      const position = (rect.top + rect.height/2) / innerHeight;
      const angle = Math.min(1, Math.max(0, (position-.72)*2.5));
      el.style.rotate = 'x ' + (angle * -14).toFixed(1) + 'deg';
    }
  }
  let queued = false;
  const onScroll = () => {
    queued = false;
    syncJourney();
    const max = document.documentElement.scrollHeight - innerHeight;
    $('.progress').style.setProperty('--p', max > 0 ? scrollY / max : 0);
    header.classList.toggle('scrolled', scrollY > 8);
    moveMap();
    moveCards();
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", onScroll);
  motion.addEventListener("change", onScroll);
  requestAnimationFrame(onScroll);

  // Reveal once, and mark the current nav section
  const reveal = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries, o) => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); o.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    reveal.forEach(el => io.observe(el));
    const links = $$('nav a[href^="#"]');
    const spy = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => a.classList.toggle('active', a.hash === `#${e.target.id}`));
    }), { rootMargin: '-40% 0px -55% 0px' });
    $$('main > section').forEach(s => spy.observe(s));
  } else reveal.forEach(el => el.classList.add('in'));

  // Pointer tilt and magnetic buttons (mouse only)
  if (fine && !calm) {
    const offset = (e, el) => { const r = el.getBoundingClientRect(); return [(e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.height - .5]; };
    hero.addEventListener('pointermove', e => {
      const [x, y] = offset(e, $('.hero-grid'));
      scene.style.setProperty('--card-x', (-x * 54).toFixed(1)+'px');
      scene.style.setProperty('--ry', `${(x * 23).toFixed(2)}deg`);
      scene.style.setProperty('--rx', `${(-y * 17).toFixed(2)}deg`);
    });
    hero.addEventListener('pointerleave', () => { scene.style.removeProperty('--card-x'); scene.style.removeProperty('--rx'); scene.style.removeProperty('--ry'); });
    $$('[data-tilt]').forEach(el => {
      const k = el.dataset.tilt === 'soft' || el.classList.contains('g-wide') ? 5 : 10;
      el.addEventListener('pointermove', e => { const [x, y] = offset(e, el); el.style.setProperty('--ty', `${x * k}deg`); el.style.setProperty('--tx', `${-y * k}deg`); });
      el.addEventListener('pointerleave', () => { el.style.removeProperty('--tx'); el.style.removeProperty('--ty'); });
    });
    $$('[data-magnetic]').forEach(el => {
      el.addEventListener('pointermove', e => { const [x, y] = offset(e, el); el.style.setProperty('--mx', `${x * 6}px`); el.style.setProperty('--my', `${y * 5}px`); });
      el.addEventListener('pointerleave', () => { el.style.removeProperty('--mx'); el.style.removeProperty('--my'); });
    });
  }

  // A single stage index drives the rail, panels and controls. Playback is opt-in.
  const tabs = $$('[role=tab]'), stages = $$('.stage');
  const prev = $('#prev'), next = $('#next'), auto = $('#auto');
  const journey = $('.journey'), pin = $('.journey-pin');
  // Use the actual input device, including a mouse on a touchscreen laptop.
  const surface = $('.stages');
  surface.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || !motion.matches) return;
    const r = surface.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5;
    const y = (e.clientY - r.top) / r.height - .5;
    surface.style.setProperty('--yaw', (x * 9).toFixed(2) + 'deg');
    surface.style.setProperty('--pitch', (-y * 7).toFixed(2) + 'deg');
    surface.style.setProperty('--pan', (x * 36).toFixed(1) + 'px');
  });
  surface.addEventListener('pointerleave', () => {
    for (const key of ['--yaw', '--pitch', '--pan']) surface.style.removeProperty(key);
  });
  const last = tabs.length - 1;
  let step = 0, timer, distance = 0, inset = 0;
  const pause = () => {
    clearTimeout(timer);
    timer = null;
    auto.textContent = 'Play';
  };
  const show = i => {
    const target = (i + tabs.length) % tabs.length;
    surface.style.setProperty('--direction', target < step ? -1 : 1);
    step = target;
    tabs.forEach((tab, n) => {
      tab.setAttribute('aria-selected', String(n === step));
      tab.tabIndex = n === step ? 0 : -1;
      tab.classList.toggle('done', n < step);
      stages[n].classList.toggle('on', n === step);
    });
    $('.tabs').style.setProperty('--step', step / last);
    prev.disabled = step === 0;
    next.textContent = step === last ? 'Start again' : 'Next stage';
    if (step === last) pause();
  };
  const origin = () => journey.getBoundingClientRect().top + scrollY - inset;
  const select = i => {
    show(i);
    // Moving between pinned positions leaves the panel visually stationary.
    if (distance) scrollTo({top: origin() + distance * step / last, behavior: 'instant'});
  };
  const manual = i => { pause(); select(i); };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => manual(i));
    tab.addEventListener('keydown', e => {
      const to = {ArrowRight: i+1, ArrowDown: i+1, ArrowLeft: i-1, ArrowUp: i-1, Home: 0, End: last}[e.key];
      if (to === undefined) return;
      e.preventDefault();
      manual(to);
      tabs[step].focus({preventScroll: true});
    });
  });
  prev.addEventListener('click', () => manual(step-1));
  next.addEventListener('click', () => manual(step+1));
  show(0);

  let previousProgress;
  function syncJourney() {
    if (!distance) return;
    const progress = Math.max(0, Math.min(1, (scrollY - origin()) / distance));
    const target = Math.round(progress * last);
    // Follow partial wheel movement between the six stops.
    if (progress !== previousProgress) {
      previousProgress = progress;
      pin.style.setProperty('--progress', progress);
      surface.style.setProperty('--drift', ((target - progress * last) * 32).toFixed(1) + 'px');
    }
    if (target !== step) { pause(); show(target); }
  }
  const desktop = matchMedia('(min-width: 861px) and (prefers-reduced-motion: no-preference)');
  function measure() {
    const height = pin.offsetHeight;
    const fits = desktop.matches && height + header.offsetHeight + 16 <= innerHeight;
    inset = Math.round((innerHeight + header.offsetHeight - height) / 2);
    journey.style.setProperty('--pin-top', inset + 'px');
    journey.classList.toggle('pinned', fits);
    if (!fits) {
      previousProgress = undefined;
      surface.style.removeProperty('--drift');
      pin.style.removeProperty('--progress');
    }
    distance = fits ? journey.offsetHeight - height : 0;
    syncJourney();
  }
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(pin);
  addEventListener('resize', measure);
  desktop.addEventListener('change', measure);
  measure();

  function play() {
    auto.textContent = 'Pause';
    timer = setTimeout(() => {
  'use strict';
  document.documentElement.classList.add('js');
      select(step+1);
      if (step < last) play();
    }, 4500);
  }
  auto.addEventListener('click', () => {
    if (timer) return pause();
    if (step === last) select(0);
    else if (distance) select(step);
    play();
  });
  pin.addEventListener('focusin', e => { if (e.target !== auto) pause(); });
  document.addEventListener('visibilitychange', pause);
  addEventListener('wheel', pause, {passive:true});
  addEventListener('touchmove', pause, {passive:true});
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) pause();
    }).observe(pin);
  }

  // Decision states highlight their rows in the test table
  const states = $$('.d'), rows = $$('.row-hl');
  const pick = btn => {
    const on = btn.dataset.rows.split(',').filter(Boolean);
    const summaries = {
      '0,2': '2 matches · Low risk, scores 13 and 12. Both addresses passed the checks.',
      '3,4': '2 matches · Missing doorstep details (55) and a potential duplicate (60).',
      '1': '1 match · Pindi Sultan Pur, rejected for a city mismatch (92).',
      '': 'No manual review orders in this sample.'
    };
    $('#matches').textContent = summaries[btn.dataset.rows];
    states.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    rows.forEach(r => r.classList.toggle('on', on.includes(r.dataset.row)));
  };
  states.forEach(b => b.addEventListener('click', () => pick(b)));
  pick(states[0]);

  // Example cost calculator (WebX page 8 assumptions)
  const slider = $('#orders');
  const num = n => Math.round(n).toLocaleString('en-US');
  slider.addEventListener('input', () => {
    const returns = slider.value * .25;
    $('#orders-out').textContent = num(slider.value);
    $('#cost').textContent = `Rs ${num(returns * 650)}`;
    $('#cost-note').textContent = `${num(returns)} returns at Rs 650 each`;
  });

  // Screenshot viewer
  const box = $('.box'), view = $('.box-view img'), note = $('.box p'), zoom = $('[data-act=zoom]');
  const unique = [...new Map($$('[data-shot]').map(b => [b.dataset.shot, b])).values()];
  let at = 0;
  const paint = () => {
    const b = unique[at], img = $('img', b);
    view.src = img.getAttribute('src'); view.alt = img.alt;
    note.textContent = b.dataset.caption;
    setZoom(false);
  };
  const setZoom = on => { $('.box-view').scrollTo(0, 0); box.classList.toggle('zoom', on); zoom.setAttribute('aria-pressed', String(on)); zoom.textContent = on ? 'Fit to screen' : 'Actual size'; };
  const go = d => { at = (at + d + unique.length) % unique.length; paint(); };
  $$('[data-shot]').forEach(b => b.addEventListener('click', () => {
    pause();
    at = unique.findIndex(u => u.dataset.shot === b.dataset.shot);
    paint(); box.showModal();
  }));
  box.addEventListener('click', e => {
    const act = e.target.dataset.act;
    if (act === 'close' || e.target === box) box.close();
    if (act === 'prev') go(-1);
    if (act === 'next') go(1);
    if (act === 'zoom') setZoom(!box.classList.contains('zoom'));
  });
  box.addEventListener('keydown', e => {
    if (box.classList.contains('zoom')) return; // arrows scroll the zoomed image
    if (e.key === 'ArrowLeft') go(-1);
    if (e.key === 'ArrowRight') go(1);
  });
})();
