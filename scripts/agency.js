'use strict';
/* Progressive enhancement: all links and content work without JavaScript. */
document.documentElement.classList.add('js');
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-current-year]').forEach(el => {el.textContent = String(new Date().getFullYear());});
  const menu = document.querySelector('.menu-button');
  const nav = document.querySelector('#site-nav');
  if (menu && nav) {
    function setMenu(open) {
      nav.classList.toggle('is-open', open);
      menu.setAttribute('aria-expanded', String(open));
      menu.textContent = open ? 'Close' : 'Menu';
    }
    setMenu(false);
    menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click', event => {
      if (event.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
        setMenu(false); menu.focus();
      }
    });
    document.addEventListener('click', event => {
      if (!event.target.closest('.site-header')) setMenu(false);
    });
    const desktop = window.matchMedia('(min-width: 961px)');
    const closeOnDesktop = event => {if (event.matches) setMenu(false);};
    if (desktop.addEventListener) desktop.addEventListener('change', closeOnDesktop);
    else if (desktop.addListener) desktop.addListener(closeOnDesktop);
  }
  // Keep the supplied original logo artwork throughout the site.
  document.querySelectorAll('.site-header .brand, .footer .brand').forEach(brand => {
    let mark = brand.querySelector('.brand-mark');
    if (!mark) {
      mark = document.createElement('img');
      mark.className = 'brand-mark';
      mark.alt = '';
      mark.dataset.fallbackImage = 'has-logo';
      brand.prepend(mark);
    }
    mark.width = 2048;
    mark.height = 2048;
    if (!mark.getAttribute('src')?.endsWith('/codess-brand-2026.webp')) {
      mark.src = './images/codess-brand-2026.webp';
    }
  });
  document.querySelectorAll('[data-fallback-image]').forEach(img => {
    const wrapper = img.parentElement;
    const loadedClass = img.dataset.fallbackImage || 'has-image';
    const reveal = () => wrapper.classList.add(loadedClass);
    const hide = () => wrapper.classList.remove(loadedClass);
    img.addEventListener('load', reveal);
    img.addEventListener('error', hide);
    if (img.complete && img.naturalWidth > 0) reveal();
  });
  const serviceField = document.querySelector('#service-interest');
  const serviceNote = document.querySelector('#service-note');
  const emailLink = document.querySelector('#interest-email');
  if (serviceField && serviceNote && emailLink) {
    const initial = new URLSearchParams(location.search).get('service');
    if (initial && [...serviceField.options].some(option => option.value === initial)) {
      serviceField.value = initial;
    }
    const update = () => {
      const choice = serviceField.selectedOptions[0];
      const guidance = choice?.dataset.guidance || 'We will help define the right scope.';
      serviceNote.textContent = guidance;
      const service = choice?.textContent.trim() || 'New project';
      emailLink.href = 'mailto:codess@codess.dev?subject=' + encodeURIComponent('Codess inquiry: ' + service) +
        '&body=' + encodeURIComponent('Hi Codess,\n\nI am interested in: ' + service + '\n\nBusiness name:\nWebsite (if any):\nGoal:\nBudget range:\nTimeline:\n\nThank you!');
    };
    serviceField.addEventListener('change', update);
    update();
  }

});

// Codess cinematic motion, native Web Animations + IntersectionObserver.
// No dependencies. No scroll lock. No content gated by animations.
document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const mobile = window.matchMedia('(max-width: 680px)');
  const root = document.documentElement;
  const hero = document.querySelector('.hero-home');
  const visual = document.querySelector('.hero-visual');
  const cards = Array.from(document.querySelectorAll('main .card'));
  const steps = Array.from(document.querySelectorAll('.process-step'));
  const projects = Array.from(document.querySelectorAll('.project-card .project-media'));
  const headings = Array.from(document.querySelectorAll('.section-heading'));
  const clamp = (value, low = 0, high = 1) => Math.max(low, Math.min(high, value));
  const animate = (element, frames, timing) => {
    if (!reduced.matches && typeof element.animate === 'function') {
      return element.animate(frames, timing);
    }
  };
  let raf = 0;
  let observer = null;
  let visibilityObserver = null;
  let active = false;
  const observed = new Set();
  const entranceAnimations = new Set();
  const inViewport = new Set();
  const track = (element, frames, timing) => {
    const anim = animate(element, frames, timing);
    if (anim) {
      entranceAnimations.add(anim);
      anim.onfinish = anim.oncancel = () => entranceAnimations.delete(anim);
    }
  };

  function renderScroll() {
    raf = 0;
    if (!active || reduced.matches) return;
    const vh = window.innerHeight;
    const pageHeight = Math.max(1, root.scrollHeight - vh);
    root.style.setProperty('--page-progress', clamp(window.scrollY / pageHeight).toFixed(4));
    if (hero) {
      const rect = hero.getBoundingClientRect();
      const progress = clamp(-rect.top / Math.max(1, rect.height));
      hero.style.setProperty('--sky-shift', (progress * (mobile.matches ? 20 : 104)).toFixed(1) + 'px');
      hero.style.setProperty('--ship-scroll', (progress * (mobile.matches ? 18 : 80)).toFixed(1) + 'px');
      hero.style.setProperty('--orbit-turn', (progress * 100).toFixed(1) + 'deg');
      hero.classList.toggle('motion-offscreen', rect.bottom <= 0 || rect.top >= vh);
    }
    for (const element of inViewport) {
      const r = element.getBoundingClientRect();
      if (element.matches('.process-step')) {
        const p = clamp((vh * .88 - r.top) / Math.max(130, vh * .44));
        element.style.setProperty('--step-fill', p.toFixed(3));
      } else if (element.matches('.project-media')) {
        const p = clamp((vh - r.top) / (vh + r.height));
        element.style.setProperty('--project-zoom', (1 + p * (mobile.matches ? .025 : .065)).toFixed(3));
      } else if (element.matches('.section-heading')) {
        const p = clamp((vh * .93 - r.top) / Math.max(50, vh * .25));
        element.style.setProperty('--heading-line', p.toFixed(3));
      }
    }
  }
  function schedule() {
    if (active && !raf) raf = requestAnimationFrame(renderScroll);
  }
  function setPointer(event) {
    if (!active || !finePointer.matches) return;
    const element = event.currentTarget;
    const r = element.getBoundingClientRect();
    if (element === visual) {
      hero.style.setProperty('--ship-x', ((event.clientX - r.left - r.width / 2) / r.width * 14).toFixed(2) + 'px');
      hero.style.setProperty('--ship-y', ((event.clientY - r.top - r.height / 2) / r.height * 9).toFixed(2) + 'px');
    } else {
      element.style.setProperty('--card-x', (event.clientX - r.left).toFixed(1) + 'px');
      element.style.setProperty('--card-y', (event.clientY - r.top).toFixed(1) + 'px');
    }
  }
  function resetPointer(event) {
    if (event.currentTarget === visual && hero) {
      hero.style.removeProperty('--ship-x'); hero.style.removeProperty('--ship-y');
    } else {
      event.currentTarget.style.removeProperty('--card-x');
      event.currentTarget.style.removeProperty('--card-y');
    }
  }
  const pointerTargets = visual ? [...cards, visual] : cards;
  for (const element of pointerTargets) {
    // A single inexpensive pointer update; no global pointer listener.
    element.addEventListener('pointermove', setPointer, {passive:true});
    element.addEventListener('pointerleave', resetPointer);
  }

  function enable() {
    if (active || reduced.matches) return;
    active = true;
    root.classList.add('motion-active');
    window.addEventListener('scroll', schedule, {passive:true});
    window.addEventListener('resize', schedule, {passive:true});
    const initial = hero
      ? Array.from(hero.querySelectorAll('.eyebrow, h1, .lead, .btn-row, .hero-note, .experience-launch'))
      : Array.from(document.querySelectorAll('.hero-sub .breadcrumb, .hero-sub .eyebrow, .hero-sub h1, .hero-sub .lead, .hero-sub .btn-row'));
    if (window.scrollY < 100) {
      initial.forEach((element, i) => track(element, [
        {transform:'translateY(15px)', opacity:.35},
        {transform:'translateY(0)', opacity:1}
      ], {duration:630, delay:i * 75, easing:'cubic-bezier(.2,.75,.22,1)', fill:'backwards'}));
    }
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting || observed.has(entry.target)) continue;
          const element = entry.target;
          observed.add(element);
          observer.unobserve(element);
          const siblingIndex = Array.from(element.parentElement.children).indexOf(element);
          track(element, [
            {transform:'translateY(24px)', opacity:.4},
            {transform:'translateY(0)', opacity:1}
          ], {duration:730, delay:mobile.matches ? 0 : Math.min(siblingIndex, 5) * 85, easing:'cubic-bezier(.2,.75,.22,1)', fill:'backwards'});
        }
      }, {rootMargin:'0px 0px 36px 0px', threshold:.03});
      const reveals = document.querySelectorAll('main .section-heading, main .card, main .process-step, main .case-layout, main .cta-band, main .portrait');
      for (const element of reveals) if (!observed.has(element)) observer.observe(element);
      visibilityObserver = new IntersectionObserver(entries => {
        for (const entry of entries) {
          const element = entry.target;
          if (entry.isIntersecting) {
            inViewport.add(element);
            element.classList.remove('motion-complete');
          }
          else {
            inViewport.delete(element);
            if (element.matches('.process-step')) {
              element.classList.toggle('motion-complete', entry.boundingClientRect.bottom < 0);
              element.style.removeProperty('--step-fill');
            }
          }
        }
        schedule();
      }, {rootMargin:'100px 0px 100px 0px'});
      for (const element of [...steps, ...projects, ...headings]) visibilityObserver.observe(element);
    } else {
      for (const step of steps) step.classList.add('motion-complete');
    }
    schedule();
  }
  function disable() {
    active = false;
    root.classList.remove('motion-active');
    root.style.removeProperty('--page-progress');
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    if (observer) observer.disconnect();
    if (visibilityObserver) visibilityObserver.disconnect();
    inViewport.clear();
    for (const anim of entranceAnimations) anim.cancel();
    entranceAnimations.clear();
    if (hero) {
      hero.classList.remove('motion-offscreen');
      for (const prop of ['--sky-shift','--ship-scroll','--orbit-turn','--ship-x','--ship-y']) hero.style.removeProperty(prop);
    }
    for (const step of steps) {
      step.classList.remove('motion-complete');
      step.style.removeProperty('--step-fill');
    }
    for (const project of projects) project.style.removeProperty('--project-zoom');
    for (const heading of headings) heading.style.removeProperty('--heading-line');
    for (const card of cards) {
      card.style.removeProperty('--card-x');
      card.style.removeProperty('--card-y');
    }
  }
  const onPreferenceChange = () => reduced.matches ? disable() : enable();
  if (reduced.addEventListener) reduced.addEventListener('change',onPreferenceChange);
  else if (reduced.addListener) reduced.addListener(onPreferenceChange);
  onPreferenceChange();
});

// Aliena Grande makes a pair of reversible, scroll-driven flybys on the homepage.
document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const hero = document.querySelector('.hero-home');
  const firstSection = document.querySelector('main .section');
  const processSection = document.querySelector('#process');
  if (!hero || !firstSection) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = window.matchMedia('(max-width: 680px)');
  let layer, imageReady = false, raf = 0, enabled = false;
  const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
  const flybys = [{element:firstSection,direction:1},{element:processSection,direction:-1}].filter(x => x.element);

  function buildLayer() {
    if (layer) return;
    layer = document.createElement('div');
    layer.className = 'aliena-flight';
    layer.setAttribute('aria-hidden','true');
    const actor = document.createElement('div');
    actor.className = 'aliena-flight__actor';
    const mascot = document.createElement('img');
    mascot.alt = '';
    mascot.decoding = 'async';
    mascot.addEventListener('load', () => {imageReady = true; schedule();});
    mascot.addEventListener('error', () => {imageReady = false; layer.classList.remove('is-flying');});
    actor.append(mascot);
    layer.append(actor);
    document.body.append(layer);
    mascot.src = './images/alien.png';
    if (mascot.complete && mascot.naturalWidth > 0) imageReady = true;
  }

  function render() {
    raf = 0;
    if (!layer || !enabled || reduced.matches || !imageReady) return;
    const vh = window.innerHeight;
    const vw = document.documentElement.clientWidth;
    const size = mobile.matches ? clamp(vw * .31, 92, 130) : clamp(vw * .18, 160, 280);
    let state = null;
    for (const flight of flybys) {
      const r = flight.element.getBoundingClientRect();
      // Start as the section approaches the viewport; complete before its heading reaches the header.
      const p = (vh * .99 - r.top) / (vh * .85);
      if (p <= 0 || p >= 1) continue;
      const direction = flight.direction;
      // Smooth travel along a shallow arc, scrubbed in either scroll direction.
      const travel = p * p * (3 - 2 * p);
      const left = -size * .7, right = vw + size * .7;
      state = {
        x: direction === 1 ? left + (right - left) * travel : right - (right - left) * travel,
        y: vh * (mobile.matches ? .87 : .78) - Math.sin(Math.PI * p) * vh * (mobile.matches ? .095 : .24),
        scale: .82 + .26 * Math.sin(Math.PI * p),
        tilt: direction * (-13 + 26 * p),
        opacity: Math.min(1, p * 10, (1 - p) * 10) * (mobile.matches ? .86 : .96),
        direction
      };
      break;
    }
    if (!state) {layer.classList.remove('is-flying');return;}
    layer.style.setProperty('--aliena-x', state.x.toFixed(2) + 'px');
    layer.style.setProperty('--aliena-y', state.y.toFixed(2) + 'px');
    layer.style.setProperty('--aliena-size', size.toFixed(1) + 'px');
    layer.style.setProperty('--aliena-tilt', state.tilt.toFixed(2) + 'deg');
    layer.style.setProperty('--aliena-scale', state.scale.toFixed(3));
    layer.style.setProperty('--aliena-opacity', state.opacity.toFixed(3));
    layer.style.setProperty('--aliena-direction', String(state.direction));
    layer.classList.add('is-flying');
  }
  function schedule() {
    if (enabled && !raf) raf = requestAnimationFrame(render);
  }
  function sync() {
    if (reduced.matches) {
      enabled = false;
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      if (layer) layer.classList.remove('is-flying');
      return;
    }
    if (enabled) return;
    enabled = true;
    buildLayer();
    window.addEventListener('scroll', schedule,{passive:true});
    window.addEventListener('resize', schedule,{passive:true});
    window.addEventListener('load', schedule,{once:true});
    schedule();
  }
  if (reduced.addEventListener) reduced.addEventListener('change',sync);
  else if (reduced.addListener) reduced.addListener(sync);
  sync();
});

// Codess GA4: consent-gated analytics. No third-party tag until opt-in.
(() => {
  const script = document.currentScript;
  if (!script) return;
  const stylesheet = new URL('../pages/analytics.css', script.src);
  const ID = 'G-ZT2HG5RCDP';
  const KEY = 'codess_analytics_consent_v1';
  const production = location.protocol === 'https:' &&
    ['www.codess.dev', 'codess.dev'].includes(location.hostname);
  const publicPaths = new Set([
    '/', '/index.html', '/services.html', '/search-growth.html',
    '/web-development.html', '/brand-creative.html', '/website-care.html',
    '/pricing.html', '/portfolio.html', '/about.html', '/contact.html',
    '/seo-services.html', '/aeo-services.html', '/geo-services.html',
    '/ai-overview-optimization.html', '/engineering-marketing.html',
    '/construction-marketing.html', '/home-care-marketing.html',
    '/professional-services-marketing.html', '/seo-aeo-geo-aio-guide.html',
    '/ai-search-readiness-checklist.html', '/ai-search-measurement-guide.html',
    '/knowledge-center.html'
  ]);
  // Also permit WebStorm previews whose paths are prefixed with a project directory.
  const candidate = production ? location.pathname :
    '/' + location.pathname.split('/').pop();
  if (!publicPaths.has(candidate)) return;
  const pagePath = candidate === '/index.html' ? '/' : candidate;
  const services = new Set([
    'general','diagnostic','sprint','signal','orbit','authority','website',
    'logo','brand-kit','branding','creative','care','care-essential','care-plus'
  ]);
  const allowedCTAs = new Set([
    'hero_experience','hero_work','portfolio_external_arya','portfolio_external_ati',
    'portfolio_external_runkle','portfolio_external_structures',
    ...Array.from(services, value => 'inquiry_' + value)
  ]);
  const DENIED = {analytics_storage:'denied',ad_storage:'denied',
    ad_user_data:'denied',ad_personalization:'denied'};
  let choice = null, initialized = false, pageSent = false, scrolled = false;
  let banner, settings, allow, decline;
  function readChoice() {
    try {
      const saved = localStorage.getItem(KEY);
      return ['allowed','declined'].includes(saved) ? saved : null;
    } catch (_) { return null; }
  }
  function writeChoice(value) {
    try { localStorage.setItem(KEY, value); } catch (_) {}
  }
  function cleanReferrer() {
    try {
      const url = new URL(document.referrer);
      if (!['https:','http:'].includes(url.protocol)) return '';
      if (['www.codess.dev','codess.dev'].includes(url.hostname) &&
          publicPaths.has(url.pathname)) return url.origin + url.pathname;
      return url.origin + '/';
    } catch (_) { return ''; }
  }
  const pageLocation = location.origin + pagePath;
  const pageReferrer = cleanReferrer();
  function active() { return production && choice === 'allowed' && initialized; }
  function track(name, parameters = {}) {
    if (!active()) return;
    window.gtag('event', name, {...parameters, page_location:pageLocation,
      page_referrer:pageReferrer, send_to:ID});
  }
  function aiSource() {
    try {
      const host = new URL(pageReferrer).hostname.toLowerCase();
      const hosts = {
        'chatgpt.com':'chatgpt','chat.openai.com':'chatgpt',
        'perplexity.ai':'perplexity','www.perplexity.ai':'perplexity',
        'gemini.google.com':'gemini','copilot.microsoft.com':'copilot',
        'claude.ai':'claude','www.meta.ai':'meta_ai','meta.ai':'meta_ai',
        'grok.com':'grok','www.grok.com':'grok'
      };
      return Object.prototype.hasOwnProperty.call(hosts,host) ? hosts[host] : '';
    } catch (_) { return ''; }
  }
  function start() {
    if (!production || choice !== 'allowed') return;
    window['ga-disable-' + ID] = false;
    if (!initialized) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function(){ window.dataLayer.push(arguments); };
      window.gtag('consent','default',DENIED);
      window.gtag('consent','update',{...DENIED,analytics_storage:'granted'});
      window.gtag('js',new Date());
      window.gtag('config',ID,{send_page_view:false,allow_google_signals:false,
        allow_ad_personalization_signals:false,page_location:pageLocation,
        page_referrer:pageReferrer,page_title:document.title});
      initialized = true;
      const tag = document.createElement('script');
      tag.async = true;
      tag.referrerPolicy = 'no-referrer';
      tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
      document.head.append(tag);
    } else {
      window.gtag('consent','update',{...DENIED,analytics_storage:'granted'});
    }
    if (!pageSent) {
      pageSent = true;
      track('page_view',{page_title:document.title});
      const source = aiSource();
      if (source) track('codess_ai_referral',{ai_source:source});
    }
    checkScroll();
  }
  function clearCookies() {
    // Remove this property's first-party GA cookies on the current host/root domain.
    const names = ['_ga', '_ga_' + ID.slice(2)];
    try {
      for (const name of names) {
        document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax; Secure';
        document.cookie = name + '=; Max-Age=0; Path=/; Domain=codess.dev; SameSite=Lax; Secure';
        document.cookie = name + '=; Max-Age=0; Path=/; Domain=' +
          location.hostname + '; SameSite=Lax; Secure';
      }
    } catch (_) {}
  }
  function stop() {
    if (!production) return;
    window['ga-disable-' + ID] = true;
    if (initialized) window.gtag('consent','update',DENIED);
    clearCookies();
  }
  function choose(value) {
    choice = value;
    writeChoice(value);
    if (value === 'allowed') start(); else stop();
    if (banner) banner.hidden = true;
    if (settings) settings.setAttribute('aria-expanded','false');
    if (settings && document.activeElement &&
        banner?.contains(document.activeElement)) {
      // Don't leave keyboard focus in a hidden panel.
      settings.focus({preventScroll:true});
    }
  }
  function checkScroll() {
    if (!active() || scrolled) return;
    const height = document.documentElement.scrollHeight;
    if (height > window.innerHeight + 50 &&
        (window.scrollY + window.innerHeight) / height >= 0.90) {
      scrolled = true;
      track('codess_scroll_90');
    }
  }
  function listen() {
    document.addEventListener('click', event => {
      if (!active()) return;
      const link = event.target.closest?.('a[href]');
      if (!link) return;
      const label = link.dataset.track || '';
      let url;
      try { url = new URL(link.href,location.href); } catch (_) { return; }
      if (url.protocol === 'mailto:' &&
          url.pathname.toLowerCase() === 'codess@codess.dev') {
        track('codess_email_click');
      } else if (url.origin === 'https://tally.so' && url.pathname === '/r/kd5VPd') {
        track('codess_intake_open');
      } else if (label === 'inquiry_diagnostic') {
        track('codess_diagnostic_click',{cta_name:label,service_interest:'diagnostic'});
      } else if (allowedCTAs.has(label) && label.startsWith('inquiry_')) {
        track('codess_inquiry_click',{cta_name:label,service_interest:label.slice(8)});
      } else if (url.origin === location.origin && url.pathname === '/contact.html') {
        track('codess_inquiry_click',{cta_name:'contact_link'});
      } else if (url.origin === location.origin && url.pathname === '/pricing.html') {
        track('codess_pricing_click');
      } else if (url.origin === location.origin && url.pathname === '/experience.html') {
        track('codess_experience_click');
      } else if (allowedCTAs.has(label)) {
        track('codess_cta_click',{cta_name:label});
      }
    });
    document.querySelector('#service-interest')?.addEventListener('change', event => {
      const value = event.target.value;
      if (services.has(value)) track('codess_service_select',{service_interest:value});
    });
    window.addEventListener('scroll',checkScroll,{passive:true});
    window.addEventListener('resize',checkScroll,{passive:true});
    window.addEventListener('storage',event => {
      if (event.key !== KEY) return;
      choice = readChoice();
      if (choice === 'allowed') start(); else stop();
      if (banner) banner.hidden = choice !== null;
      settings?.setAttribute('aria-expanded',String(choice === null));
    });
  }
  function buildConsent() {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = stylesheet.href;
    document.head.append(css);
    banner = document.createElement('section');
    banner.id = 'codess-analytics-consent';
    banner.className = 'codess-consent';
    banner.setAttribute('aria-labelledby','codess-consent-title');
    banner.hidden = true;
    const title = document.createElement('h2');
    title.id = 'codess-consent-title';
    title.textContent = 'Analytics preferences';
    const copy = document.createElement('p');
    copy.textContent = 'With your permission, Codess uses Google Analytics to understand website usage and improve the client experience. Analytics cookies are optional. The website works either way.';
    const actions = document.createElement('div');
    actions.className = 'codess-consent-actions';
    allow = document.createElement('button');
    allow.type = 'button';
    allow.textContent = 'Allow analytics';
    decline = document.createElement('button');
    decline.type = 'button';
    decline.textContent = 'Decline';
    allow.addEventListener('click',() => choose('allowed'));
    decline.addEventListener('click',() => choose('declined'));
    actions.append(allow,decline);
    const note = document.createElement('p');
    note.className = 'codess-consent-note';
    note.textContent = production ?
      'Change your choice anytime in Analytics preferences at the bottom of the site. ' :
      'Local preview: analytics data is not transmitted. ';
    const privacy = document.createElement('a');
    privacy.href = 'https://policies.google.com/technologies/partner-sites';
    privacy.target = '_blank';
    privacy.rel = 'noopener noreferrer';
    privacy.textContent = 'How Google uses data';
    note.append(privacy);
    banner.append(title,copy,actions,note);
    document.body.append(banner);
    settings = document.createElement('button');
    settings.type = 'button';
    settings.className = 'codess-consent-settings';
    settings.textContent = 'Analytics preferences';
    settings.setAttribute('aria-controls',banner.id);
    settings.setAttribute('aria-expanded','false');
    settings.addEventListener('click',() => {
      banner.hidden = !banner.hidden;
      settings.setAttribute('aria-expanded',String(!banner.hidden));
      if (!banner.hidden) allow.focus({preventScroll:true});
    });
    (document.querySelector('.footer-bottom') || document.body).append(settings);
    banner.addEventListener('keydown',event => {
      if (event.key === 'Escape' && choice !== null) {
        banner.hidden = true;
        settings.setAttribute('aria-expanded','false');
        settings.focus({preventScroll:true});
      }
    });
    choice = readChoice();
    banner.hidden = choice !== null;
    settings.setAttribute('aria-expanded',String(choice === null));
    listen();
    if (choice === 'allowed') start();
    else if (choice === 'declined') stop();
  }
  document.addEventListener('DOMContentLoaded',buildConsent,{once:true});
})();
