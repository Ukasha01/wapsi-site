(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;

  // Mobile menu
  const menu = $('.menu'), nav = $('#links');
  const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });

  // Scroll: progress bar, header line, hero depth
  const header = $('.header'), scene = $('#scene');
  let queued = false;
  const onScroll = () => {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    $('.progress').style.setProperty('--p', max > 0 ? scrollY / max : 0);
    header.classList.toggle('scrolled', scrollY > 8);
    if (!calm && fine && scrollY < innerHeight) scene.style.setProperty('--par', `${(scrollY * .06).toFixed(1)}px`);
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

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
    const hero = $('.hero');
    const offset = (e, el) => { const r = el.getBoundingClientRect(); return [(e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.height - .5]; };
    hero.addEventListener('pointermove', e => {
      const [x, y] = offset(e, hero);
      scene.style.setProperty('--ry', `${(x * 9).toFixed(2)}deg`);
      scene.style.setProperty('--rx', `${(-y * 6).toFixed(2)}deg`);
    });
    hero.addEventListener('pointerleave', () => { scene.style.removeProperty('--rx'); scene.style.removeProperty('--ry'); });
    const journeyPanel = $('.journey-pin');
    journeyPanel.addEventListener('pointermove', e => {
      const r=journeyPanel.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
      journeyPanel.style.setProperty('--stage-ry', (x*2.4).toFixed(2)+'deg');
      journeyPanel.style.setProperty('--stage-rx', (-y*1.6).toFixed(2)+'deg');
    });
    journeyPanel.addEventListener('pointerleave',()=>{journeyPanel.style.removeProperty('--stage-rx');journeyPanel.style.removeProperty('--stage-ry');});
    const journeyTilt = $('.journey-pin');
    journeyTilt.addEventListener('pointermove', e => {
      const r = journeyTilt.getBoundingClientRect();
      const x = (e.clientX-r.left)/r.width-.5, y = (e.clientY-r.top)/r.height-.5;
      journeyTilt.style.setProperty('--stage-ry', (x*2.6).toFixed(2)+'deg');
      journeyTilt.style.setProperty('--stage-rx', (-y*1.6).toFixed(2)+'deg');
    });
    journeyTilt.addEventListener('pointerleave', () => {
      journeyTilt.style.removeProperty('--stage-rx');
      journeyTilt.style.removeProperty('--stage-ry');
    });
    $$('[data-tilt]').forEach(el => {
      const k = el.dataset.tilt === 'soft' ? 2 : 4;
      if (el.classList.contains('g-wide') || el.dataset.tilt === 'soft') return; // wide surfaces stay flat
      el.addEventListener('pointermove', e => { const [x, y] = offset(e, el); el.style.setProperty('--ty', `${x * k}deg`); el.style.setProperty('--tx', `${-y * k}deg`); });
      el.addEventListener('pointerleave', () => { el.style.removeProperty('--tx'); el.style.removeProperty('--ty'); });
    });
    $$('[data-magnetic]').forEach(el => {
      el.addEventListener('pointermove', e => { const [x, y] = offset(e, el); el.style.setProperty('--mx', `${x * 6}px`); el.style.setProperty('--my', `${y * 5}px`); });
      el.addEventListener('pointerleave', () => { el.style.removeProperty('--mx'); el.style.removeProperty('--my'); });
    });
  }

  // Order journey tabs
  const tabs = $$('[role=tab]'), stages = $$('.stage'), prev = $('#prev'), next = $('#next');
  const journeySection = $('.journey'), journeyPin = $('.journey-pin');
  let step = 0, journeyJumping = false, jumpTimer;
  const show = (i, focus) => {
    step = (i + tabs.length) % tabs.length;
    tabs.forEach((t, n) => {
      t.setAttribute('aria-selected', String(n === step));
      t.tabIndex = n === step ? 0 : -1;
      t.classList.toggle('done', n < step);
      stages[n].classList.toggle('on', n === step);
    });
    if (focus) tabs[step].focus();
    $('.tabs').style.setProperty('--step', step / (tabs.length - 1));
    prev.disabled = step === 0;
    next.textContent = step === tabs.length - 1 ? 'Start again' : 'Next stage';
  };
  const jumpToStage = i => {
    const distance = journeySection.offsetHeight - journeyPin.offsetHeight;
    if (distance <= 0) return;
    journeyJumping = true;
    window.scrollTo({top: journeySection.offsetTop + distance * (i / (tabs.length - 1)), behavior: calm ? 'auto' : 'smooth'});
    clearTimeout(jumpTimer);
    jumpTimer = setTimeout(() => { journeyJumping = false; }, calm ? 80 : 1000);
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { playing = false; show(i); jumpToStage(i); });
    t.addEventListener('keydown', e => {
      const to = { ArrowRight: step + 1, ArrowDown: step + 1, ArrowLeft: step - 1, ArrowUp: step - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault(); show(to, true); jumpToStage(step);
    });
  });
  prev.addEventListener('click', () => { playing = false; show(step - 1); jumpToStage(step); });
  next.addEventListener('click', () => { playing = false; show(step + 1); jumpToStage(step); });
  show(0);

  // Scroll progress controls the six stages.
  let scrollQueued = false;
  const syncJourneyToScroll = () => {
    scrollQueued = false;
    if (journeyJumping || !journeySection || !journeyPin) return;
    const distance = journeySection.offsetHeight - journeyPin.offsetHeight;
    if (distance <= 0) return;
    const progress = (scrollY - journeySection.offsetTop) / distance;
    if (progress >= 0 && progress <= 1) {
      const target = Math.round(progress * (tabs.length - 1));
      if (target !== step) { playing = false; auto.textContent = 'Auto: off'; show(target); }
    }
  };
  addEventListener('scroll', () => {
    if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(syncJourneyToScroll); }
  }, {passive:true});
  addEventListener('wheel', () => {
    if (playing) { playing = false; auto.textContent = 'Auto: off'; clearTimeout(timer); }
  }, {passive:true});

  // Auto-advance while the journey is on screen; waits while the pointer or keyboard is on it
  const auto = $('#auto'), journey = $('.stages').parentElement;
  let playing = false, seen = false, hover = false, timer;
  const schedule = () => {
    clearTimeout(timer);
    auto.textContent = playing ? 'Pause' : 'Auto: off';
    if (playing && seen && !hover && !box_open()) timer = setTimeout(() => { show(step + 1); schedule(); }, 4000);
  };
  const box_open = () => document.querySelector('.box').open;
  auto.addEventListener('click', () => { playing = !playing; if(playing) manualJourney=false; schedule(); });
  [...tabs, prev, next].forEach(b => b.addEventListener('click', schedule));
  $('.stages').addEventListener('pointerenter', () => { hover = true; schedule(); });
  $('.stages').addEventListener('pointerleave', () => { hover = false; schedule(); });
  document.querySelector('.box').addEventListener('close', schedule);
  $('.stages').addEventListener('click', () => clearTimeout(timer));
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; schedule(); }, { threshold: .4 }).observe($('.stages'));

  // Decision states highlight their rows in the test table
  const states = $$('.d'), rows = $$('.row-hl');
  const pick = btn => {
    const on = btn.dataset.rows.split(',').filter(Boolean);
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
  const setZoom = on => { box.classList.toggle('zoom', on); zoom.setAttribute('aria-pressed', String(on)); zoom.textContent = on ? 'Fit to screen' : 'Actual size'; };
  const go = d => { at = (at + d + unique.length) % unique.length; paint(); };
  $$('[data-shot]').forEach(b => b.addEventListener('click', () => {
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
