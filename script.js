(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile navigation
  const menuButton = $('.menu-toggle');
  const nav = $('#primary-nav');
  if (menuButton && nav) {
    menuButton.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    });
    $$('a', nav).forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Open navigation');
    }));
  }

  // Scroll progress and header state
  const progress = $('#scroll-progress-bar');
  const header = $('.site-header');
  let scrollTicking = false;
  const updateScroll = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const percent = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    if (progress) progress.style.width = `${Math.min(100, Math.max(0, percent))}%`;
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 14);
    scrollTicking = false;
  };
  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(updateScroll);
      scrollTicking = true;
    }
  }, { passive: true });
  updateScroll();

  // Reveal content once as it enters the viewport
  const revealItems = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('is-visible'));
  }

  // Current section in navigation
  const sectionLinks = $$('.nav-links a[href^="#"]');
  const sections = sectionLinks.map(link => $(link.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const activeObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        sectionLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
      });
    }, { rootMargin: '-25% 0px -65% 0px', threshold: 0 });
    sections.forEach(section => activeObserver.observe(section));
  }

  // Small pointer-following light on the hero; no cursor trail.
  const hero = $('.hero');
  const heroStage = $('#hero-stage');
  if (hero && heroStage && window.matchMedia('(pointer:fine)').matches && !reduceMotion) {
    let pointerFrame = false;
    hero.addEventListener('pointermove', event => {
      if (pointerFrame) return;
      pointerFrame = true;
      window.requestAnimationFrame(() => {
        const rect = hero.getBoundingClientRect();
        const px = ((event.clientX - rect.left) / rect.width - .5) * 100;
        const py = ((event.clientY - rect.top) / rect.height - .5) * 100;
        hero.style.setProperty('--pointer-x', `${event.clientX - rect.left}px`);
        hero.style.setProperty('--pointer-y', `${event.clientY - rect.top}px`);
        heroStage.style.setProperty('--tilt-x', `${Math.max(-1.8, Math.min(1.8, -py * .035))}deg`);
        heroStage.style.setProperty('--tilt-y', `${Math.max(-2.2, Math.min(2.2, px * .04))}deg`);
        pointerFrame = false;
      });
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
      heroStage.style.setProperty('--tilt-x', '0deg');
      heroStage.style.setProperty('--tilt-y', '0deg');
    });
  }

  // Subtle spotlight follows the pointer within product cards.
  if (window.matchMedia('(pointer:fine)').matches && !reduceMotion) {
    $$('.showcase-card').forEach(card => {
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
        card.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
      }, { passive: true });
    });
  }

  // Interactive, four-stage workflow
  const stages = [
    {
      kicker: 'ADDRESS UNDERSTANDING',
      title: 'Start with what the customer actually entered.',
      description: 'Wapsi reads the address as provided and looks for missing details, unclear landmarks or conflicting information.',
      tag: 'Customer-provided information stays identifiable',
      label: 'CUSTOMER-ENTERED LANDMARK · EXAMPLE',
      image: 'assets/address-query-example.webp',
      alt: 'Wapsi address input example showing the customer-entered landmark Faisal Masjid',
      caption: 'Address input example — the customer-entered landmark is “Faisal Masjid”.'
    },
    {
      kicker: 'ADDRESS COMPLETENESS',
      title: 'Check whether the address is usable.',
      description: 'A broad area may still be missing the house, street or block detail a rider needs. Wapsi keeps that gap visible instead of treating the place name as a doorstep.',
      tag: 'A familiar area name is not a complete address',
      label: 'ADDRESS COMPLETENESS · TEST CASE',
      image: 'assets/carousel-ai-reply.webp',
      alt: 'Wapsi WhatsApp test message identifying missing house, street or block details in a DHA Phase 6 address',
      caption: 'Address-completeness request from a Wapsi test order; sample data shown.'
    },
    {
      kicker: 'CUSTOMER CLARIFICATION',
      title: 'Ask for the missing piece — only when needed.',
      description: 'When an address stops at a broad area or tehsil, Wapsi asks for the village, goth, mohalla or doorstep detail needed to make the location actionable. A pin can be requested where useful.',
      tag: 'Clarification is targeted, not sent to every customer',
      label: 'RURAL ADDRESS · TEST CASE',
      image: 'assets/location-pin-flow.webp',
      alt: 'Wapsi WhatsApp message asking for a village, goth or mohalla after receiving only a Tehsil-level address',
      caption: 'Rural-address clarification from a Wapsi test conversation; sample data shown.'
    },
    {
      kicker: 'RULE-BASED DECISION',
      title: 'Give the merchant a status and a reason.',
      description: 'A deterministic decision engine assigns the next state. When the evidence is not enough, the order can be flagged or sent for manual review.',
      tag: 'Rules decide. AI does not make the final call.',
      label: 'MERCHANT OVERVIEW · TEST DATA',
      image: 'assets/dashboard-review-redacted.webp',
      alt: 'Wapsi order overview dashboard showing test counts, order statuses, risk score and illustrative financial-impact cards',
      caption: 'Wapsi dashboard overview from test and historical records. Financial-impact figures are illustrative, not measured merchant savings.'
    }
  ];
  const tabs = $$('.workflow-tab');
  const panel = $('#workflow-panel');
  const visual = $('#workflow-visual');
  const image = $('#workflow-image');
  let activeStep = 0;
  let switching = false;
  const paintStage = (index, focusTab = false) => {
    if (switching || index < 0 || index >= stages.length) return;
    switching = true;
    activeStep = index;
    const stage = stages[index];
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active && focusTab) tab.focus();
    });
    if (panel) panel.setAttribute('aria-labelledby', tabs[index].id);
    if (visual) visual.classList.add('is-switching');
    window.setTimeout(() => {
      $('#workflow-count').textContent = String(index + 1).padStart(2, '0');
      $('#workflow-kicker').textContent = stage.kicker;
      $('#workflow-title').textContent = stage.title;
      $('#workflow-description').textContent = stage.description;
      $('#workflow-tag').lastElementChild.textContent = stage.tag;
      $('#visual-label').textContent = stage.label;
      $('#workflow-image-caption').textContent = stage.caption;
      image.alt = stage.alt;
      image.src = stage.image;
      image.onload = () => image.classList.add('is-zooming');
      if (image.complete) image.classList.add('is-zooming');
      $('#workflow-progress-bar').style.width = `${((index + 1) / stages.length) * 100}%`;
      $('#workflow-prev').disabled = index === 0;
      $('#workflow-next').disabled = index === stages.length - 1;
      if (visual) visual.classList.remove('is-switching');
      switching = false;
    }, reduceMotion ? 0 : 180);
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => paintStage(index));
    tab.addEventListener('keydown', event => {
      if (!['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      if (event.key === 'Home') paintStage(0, true);
      else if (event.key === 'End') paintStage(stages.length - 1, true);
      else if (event.key === 'ArrowDown' || event.key === 'ArrowRight') paintStage((activeStep + 1) % stages.length, true);
      else paintStage((activeStep - 1 + stages.length) % stages.length, true);
    });
  });
  $('#workflow-prev')?.addEventListener('click', () => paintStage(activeStep - 1));
  $('#workflow-next')?.addEventListener('click', () => paintStage(activeStep + 1));
  paintStage(0);

  // Interactive WebX scenario model (not a forecast or Wapsi saving claim).
  const slider = $('#orders-slider');
  const ordersOutput = $('#orders-output');
  const costOutput = $('#cost-output');
  const returnsOutput = $('#returns-output');
  const money = value => `Rs ${Math.round(value).toLocaleString('en-PK')}`;
  const updateScenario = () => {
    if (!slider) return;
    const orders = Number(slider.value);
    const assumedReturnRate = .25;
    const assumedCostPerReturn = 650;
    const returns = Math.round(orders * assumedReturnRate);
    const expense = returns * assumedCostPerReturn;
    ordersOutput.textContent = orders.toLocaleString('en-PK');
    returnsOutput.textContent = `${returns.toLocaleString('en-PK')} assumed returns`;
    costOutput.textContent = money(expense);
  };
  slider?.addEventListener('input', updateScenario);
  updateScenario();

  // Screenshot lightbox, supports Escape and click-outside close.
  const lightbox = $('#image-lightbox');
  const lightboxImage = $('#lightbox-image');
  const lightboxCaption = $('#lightbox-caption');
  const closeLightbox = () => {
    if (lightbox?.open) lightbox.close();
    document.body.classList.remove('lightbox-open');
  };
  $$('[data-lightbox]').forEach(button => button.addEventListener('click', () => {
    if (!lightbox || !lightboxImage) return;
    lightboxImage.src = `assets/${button.dataset.lightbox}`;
    lightboxImage.alt = button.querySelector('img')?.alt || 'Wapsi product screenshot';
    lightboxCaption.textContent = button.dataset.caption || '';
    lightbox.showModal();
    document.body.classList.add('lightbox-open');
  }));
  $('.lightbox-close')?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', event => {
    if (event.target === lightbox) closeLightbox();
  });
  lightbox?.addEventListener('close', () => document.body.classList.remove('lightbox-open'));

  // Current year
  const year = $('#current-year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
