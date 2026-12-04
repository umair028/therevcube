// The RevCube site behaviour: [data-mailto] blocks open email, the nav dot follows the current item,
// and each footer clock runs on its office's time zone (data-tz on the clock block).
// Elements are looked up on every use because Barba page transitions swap the page content.
(function () {
  // Opened straight from disk, browsers block Barba's history updates, so links do normal page loads.
  if (location.protocol === 'file:') {
    document.querySelectorAll('a[href]').forEach(function (a) { a.setAttribute('data-barba-prevent', 'self'); });
  }
  // Barba changes the URL without reloading <head>; pin icon links to absolute URLs so they keep resolving.
  document.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"]').forEach(function (l) { l.setAttribute('href', l.href); });

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-mailto]');
    if (!el) return;
    // A real link inside the block (e.g. a secondary button) handles its own click.
    var link = e.target.closest('a');
    if (link && el.contains(link)) return;
    e.preventDefault();
    window.location.href = el.getAttribute('data-mailto');
  });

  // Nav dot: the page's own item (Home, About Us, Our Work, or Services on a service page) unless a section with its own
  // nav link is on screen: on the home page About -> About Us and Featured Work -> Our Work;
  // the footer contact details -> Contact.
  function updateNavDot() {
    var mains = document.querySelectorAll('main[data-barba-namespace]');
    if (!mains.length) return;
    var main = mains[mains.length - 1];
    var ns = main.getAttribute('data-barba-namespace');
    var key = ns === 'home' || ns === 'about-us' || ns === 'our-work' ? ns : ns === 'contact-us' ? 'contact' : 'services';
    var line = window.innerHeight * 0.4;
    var contact = main.querySelector('#contact');
    if (key === 'home') {
      [['about', 'about-us'], ['work', 'our-work']].forEach(function (pair) {
        var el = main.querySelector('#' + pair[0]);
        if (!el) return;
        var r = el.getBoundingClientRect();
        if (r.top <= line && r.bottom > line) key = pair[1];
      });
    }
    if (contact && contact.getBoundingClientRect().top < window.innerHeight * 0.85) key = 'contact';
    document.querySelectorAll('[data-nav]').forEach(function (el) {
      el.classList.toggle('is-current', el.getAttribute('data-nav') === key);
    });
  }
  // About page values: the value name whose block is on screen is shown in black (others grey) and its number goes in the badge.
  function updateValues() {
    var names = document.querySelectorAll('.revcube-values-name');
    var rows = document.querySelectorAll('.revcube-values-row');
    if (!names.length || names.length !== rows.length) return;
    var line = window.innerHeight * 0.6, active = 0;
    rows.forEach(function (r, i) { if (r.getBoundingClientRect().top < line) active = i; });
    names.forEach(function (n, i) { n.classList.toggle('is-active', i === active); });
    var badge = document.querySelector('[values-badge]');
    if (badge) badge.textContent = (active < 9 ? '0' : '') + (active + 1);
  }

  // About page story: words light up in reading order while the block scrolls from the lower part of the
  // screen up to the middle; scrolling back up un-lights them.
  function updateScrollHighlight() {
    document.querySelectorAll('[scroll-highlight]').forEach(function (block) {
      var words = block.querySelectorAll('.revcube-word');
      if (!words.length) return;
      // Each word lights once it passes a reading line (65% down the screen), so the highlight follows
      // the words on screen however long the text is; scrolling back up un-lights them.
      var line = window.innerHeight * 0.65;
      var tops = Array.prototype.map.call(words, function (w) { return w.getBoundingClientRect().top; });
      words.forEach(function (w, i) { w.classList.toggle('is-lit', tops[i] < line); });
    });
  }

  // About page "How We Work": open one step (its image fades in and its bar starts filling).
  function openStep(tabs, index) {
    var items = tabs.querySelectorAll('.revcube-process-item');
    var imgs = tabs.querySelectorAll('.revcube-process-img');
    index = (index + items.length) % items.length;
    items.forEach(function (it, i) {
      var on = i === index;
      if (on && it.classList.contains('is-active')) { it.classList.remove('is-active'); void it.offsetWidth; } // restart the bar
      it.classList.toggle('is-active', on);
      it.querySelector('.revcube-process-btn').setAttribute('aria-expanded', on);
    });
    imgs.forEach(function (im, i) { im.classList.toggle('is-active', i === index); });
  }
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.revcube-process-btn');
    if (btn) {
      var tabs = btn.closest('[process-tabs]');
      openStep(tabs, Array.prototype.indexOf.call(tabs.querySelectorAll('.revcube-process-btn'), btn));
      return;
    }
    var offerBtn = e.target.closest('[data-offer-tab]');
    if (!offerBtn) return;
    selectOffer(offerBtn.closest('[offer-tabs]'), offerBtn.getAttribute('data-offer-tab'));
  });
  // Service tabs: show one tab's image and panel. With [offer-autoplay] the active tab's bar fills and then
  // the next tab opens (see the animationend handler below).
  function selectOffer(wrap, idx) {
    idx = String(idx);
    wrap.querySelectorAll('[data-offer-tab]').forEach(function (t) {
      var on = t.getAttribute('data-offer-tab') === idx;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on);
    });
    wrap.querySelectorAll('[data-offer-img]').forEach(function (im) {
      im.classList.toggle('is-active', im.getAttribute('data-offer-img') === idx);
    });
    wrap.querySelectorAll('[data-offer-panel]').forEach(function (p) {
      p.classList.toggle('is-active', p.getAttribute('data-offer-panel') === idx);
    });
  }
  // A full bar opens the next step (after the last, back to the first).
  document.addEventListener('animationend', function (e) {
    if (e.target.classList && e.target.classList.contains('rc-tab-bar')) {
      var ow = e.target.closest('[offer-tabs]');
      var n = ow.querySelectorAll('[data-offer-tab]').length;
      selectOffer(ow, (+e.target.closest('[data-offer-tab]').getAttribute('data-offer-tab') + 1) % n);
      return;
    }
    if (!e.target.classList || !e.target.classList.contains('revcube-process-fill')) return;
    var tabs = e.target.closest('[process-tabs]');
    var items = Array.prototype.slice.call(tabs.querySelectorAll('.revcube-process-item'));
    openStep(tabs, items.indexOf(e.target.closest('.revcube-process-item')) + 1);
  });
  // The bars only run while the section is on screen.
  function updateProcessPause() {
    document.querySelectorAll('[process-tabs]').forEach(function (tabs) {
      var r = tabs.getBoundingClientRect();
      tabs.classList.toggle('is-paused', r.bottom < window.innerHeight * 0.2 || r.top > window.innerHeight * 0.8);
    });
  }

  // Contact form: with no `action` set, sending opens the visitor's email app with the message filled in.
  document.addEventListener('submit', function (e) {
    var form = e.target.closest('[contact-form]');
    if (!form || form.getAttribute('action')) return;
    e.preventDefault();
    var data = new FormData(form), lines = [];
    ['Name', 'Email', 'Company', 'Phone'].forEach(function (k) { var v = String(data.get(k) || '').trim(); if (v) lines.push(k + ': ' + v); });
    var services = data.getAll('Service');
    if (services.length) lines.push('Services: ' + services.join(', '));
    var subject = (data.get('Enquiry type') || 'Enquiry') + ' from ' + data.get('Name') + (data.get('Company') ? ' (' + data.get('Company') + ')' : '');
    var body = lines.join('\n') + '\n\n' + data.get('Message');
    var email = form.getAttribute('data-email');
    window.location.href = 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    var status = form.querySelector('.revcube-form-status');
    if (status) status.textContent = 'Your email app should open with your message ready to send. If it doesn’t, email us at ' + email + '.';
  });


  // ---------------------------------------------------------------------------
  // Page motion (main[data-motion], hero.decor = 'brand', brandBuilder sections)
  // ---------------------------------------------------------------------------
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var REVEAL = ['.revcube-ed-kicker', '.revcube-ed-split-h2', '.revcube-ed-split-body', '.revcube-ed-link', '.revcube-ed-why-title',
    '.revcube-ed-feat', '.revcube-ed-offer-head > *', '.revcube-offer-tabs', '.revcube-offer-media', '.revcube-offer-panels',
    '.rc-build-head > *', '.intro-details', '.intro-text',
    '.revcube-alt-body > *', '.revcube-pack-head > div > *', '.revcube-pack-head > p', '.revcube-pack-spec', '.revcube-chan-left > *', '.revcube-chan-row'];
  var REVEAL_IMG = ['.revcube-ed-img-sm', '.revcube-ed-img-tall', '.revcube-alt-media', '.revcube-pack-wide', '.revcube-pack-tall'];
  // Tags the page's blocks for scroll reveals once per page (also after a Barba page swap).
  function setupMotion() {
    var main = document.querySelector('main[data-motion]');
    if (!main || main.__rcMotion) return;
    main.__rcMotion = true;
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    function tag(sel, cls) {
      main.querySelectorAll(sel).forEach(function (el) {
        if (el.closest('[brand-hero]')) return;
        var sibs = Array.prototype.filter.call(el.parentNode.children, function (c) { return c.matches(sel); });
        el.style.setProperty('--rd', Math.max(0, sibs.indexOf(el)));
        el.classList.add(cls);
        io.observe(el);
      });
    }
    // The intro block only gets its highlight sweep; its lines are already animated by the theme.
    REVEAL.forEach(function (sel) { tag(sel, sel.indexOf('intro') > -1 ? 'rc-reveal-none' : 'rc-reveal'); });
    REVEAL_IMG.forEach(function (sel) { tag(sel, 'rc-reveal-img'); });
  }

  // Builder: the step past the middle of the screen sets the drawing's stage; the meter shows progress.
  function updateMotion() {
    var vh = window.innerHeight;
    document.querySelectorAll('[brand-builder]').forEach(function (sec) {
      var steps = sec.querySelectorAll('[data-build-step]');
      var stage = 1;
      steps.forEach(function (st, i) { if (st.getBoundingClientRect().top < vh * 0.55) stage = i + 1; });
      if (sec.getAttribute('data-stage') !== String(stage)) sec.setAttribute('data-stage', stage);
      steps.forEach(function (st, i) { st.classList.toggle('is-active', i + 1 === stage); });
      // Layered drawings (src/motion-art.js): a layer shows from its step (data-l) until data-until, if set.
      if (sec.classList.contains('is-started') || sec.getBoundingClientRect().top < vh * 0.7) {
        sec.querySelectorAll('[data-l]').forEach(function (l) {
          var from = +l.getAttribute('data-l'), until = l.hasAttribute('data-until') ? +l.getAttribute('data-until') : 99;
          l.classList.toggle('rc-on', stage >= from && stage <= until);
        });
      }
      var list = sec.querySelector('.rc-build-steps').getBoundingClientRect();
      var prog = Math.min(1, Math.max(0, (vh * 0.55 - list.top) / list.height));
      sec.style.setProperty('--progress', prog.toFixed(3));
      var meter = sec.querySelector('.rc-build-meter span');
      if (meter) meter.style.setProperty('--progress', prog.toFixed(3));
      if (sec.getBoundingClientRect().top < vh * 0.7) sec.classList.add('is-started');
    });
    if (reduceMotion) return;
    document.querySelectorAll('[hero-zoom]').forEach(function (m) {
      var r = m.getBoundingClientRect();
      var z = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      m.style.setProperty('--zoom', z.toFixed(3));
    });
    // Autoplaying tabs pause while off screen.
    document.querySelectorAll('[offer-autoplay]').forEach(function (w) {
      var r = w.getBoundingClientRect();
      w.classList.toggle('is-off', r.bottom < vh * 0.15 || r.top > vh * 0.85);
      w.classList.toggle('is-paused', w.classList.contains('is-off') || w.classList.contains('is-hover'));
    });
  }
  document.addEventListener('mouseover', function (e) {
    var w = e.target.closest && e.target.closest('[offer-autoplay]');
    document.querySelectorAll('[offer-autoplay]').forEach(function (x) {
      x.classList.toggle('is-hover', x === w);
      x.classList.toggle('is-paused', x.classList.contains('is-off') || x === w);
    });
  });

  // Mouse: hero spotlight and drawing parallax, magnetic hero buttons, tilting service image.
  var mouseQueued = false, lastMouse = null;
  document.addEventListener('mousemove', function (e) {
    if (reduceMotion) return;
    lastMouse = e;
    if (mouseQueued) return;
    mouseQueued = true;
    requestAnimationFrame(function () {
      mouseQueued = false;
      var ev = lastMouse;
      var hero = document.querySelector('[brand-hero] .revcube-ed-hero-top');
      if (hero) {
        var r = hero.getBoundingClientRect();
        if (ev.clientY >= r.top && ev.clientY <= r.bottom) {
          hero.style.setProperty('--mx', (ev.clientX - r.left) + 'px');
          hero.style.setProperty('--my', (ev.clientY - r.top) + 'px');
          var c = hero.querySelector('.rc-construct');
          if (c) {
            c.style.setProperty('--px', ((ev.clientX / r.width - 0.5) * -30).toFixed(1) + 'px');
            c.style.setProperty('--py', (((ev.clientY - r.top) / r.height - 0.5) * -30).toFixed(1) + 'px');
          }
        }
      }
      document.querySelectorAll('main[data-motion] .revcube-ed-pill').forEach(function (b) {
        var br = b.getBoundingClientRect();
        var dx = ev.clientX - (br.left + br.width / 2), dy = ev.clientY - (br.top + br.height / 2);
        var near = Math.abs(dx) < br.width && Math.abs(dy) < br.height * 1.6;
        b.style.setProperty('--tx', near ? (dx * 0.3).toFixed(1) + 'px' : '0px');
        b.style.setProperty('--ty', near ? (dy * 0.35).toFixed(1) + 'px' : '0px');
      });
      document.querySelectorAll('main[data-motion] .revcube-offer-media').forEach(function (m) {
        var mr = m.getBoundingClientRect();
        var inside = ev.clientX >= mr.left && ev.clientX <= mr.right && ev.clientY >= mr.top && ev.clientY <= mr.bottom;
        m.style.setProperty('--ry', inside ? (((ev.clientX - mr.left) / mr.width - 0.5) * 10).toFixed(2) + 'deg' : '0deg');
        m.style.setProperty('--rx', inside ? (((ev.clientY - mr.top) / mr.height - 0.5) * -10).toFixed(2) + 'deg' : '0deg');
      });
    });
  }, { passive: true });

  var navDotQueued = false;
  window.addEventListener('scroll', function () {
    if (navDotQueued) return;
    navDotQueued = true;
    requestAnimationFrame(function () { navDotQueued = false; updateNavDot(); updateValues(); updateScrollHighlight(); updateProcessPause(); updateMotion(); });
  }, { passive: true });

  // Industries slider: the remote script starts Swiper with the default 3s pause between slides;
  // shorten it once the slider exists (checked each second, so it also catches Barba page swaps).
  var SLIDER_DELAY_MS = 2000;
  function tuneSlider() {
    var el = document.querySelector('.panorama-slider .swiper');
    var sw = el && el.swiper;
    if (!sw || !sw.autoplay || sw.__revcubeTuned) return;
    sw.__revcubeTuned = true;
    sw.params.autoplay.delay = SLIDER_DELAY_MS;
    sw.autoplay.stop();
    sw.autoplay.start();
  }

  // Photography page watch: the hands show the visitor's own local time (their device clock and time zone),
  // and the label names their time zone's city and UTC offset, watch-catalogue style, e.g. "NEW YORK · GMT−5".
  function updateWatches() {
    var watches = document.querySelectorAll('.rc-watch');
    if (!watches.length) return;
    var now = new Date();
    var s = now.getSeconds(), m = now.getMinutes() + s / 60, h = (now.getHours() % 12) + m / 60;
    var angles = { h: h * 30, m: m * 6, s: s * 6 };
    var city = '';
    try { city = (Intl.DateTimeFormat().resolvedOptions().timeZone || '').split('/').pop().replace(/_/g, ' '); } catch (e) { /* older browsers */ }
    watches.forEach(function (w) {
      w.querySelectorAll('[data-hand]').forEach(function (g) {
        g.setAttribute('transform', 'rotate(' + angles[g.getAttribute('data-hand')].toFixed(2) + ' 206 215)');
      });
      var zone = w.querySelector('[data-watch-zone]');
      if (zone && city && !zone.__set) {
        var off = -now.getTimezoneOffset(), abs = Math.abs(off);
        var gmt = 'GMT' + (off < 0 ? '−' : '+') + Math.floor(abs / 60) + (abs % 60 ? ':' + String(abs % 60).padStart(2, '0') : '');
        zone.textContent = city.toUpperCase() + ' · ' + gmt;
        zone.__set = true;
      }
    });
  }

  var DEFAULT_TZ = 'America/New_York';
  var OPEN_HOUR = 9, CLOSE_HOUR = 18;

  function tick() {
    var now = new Date();
    document.querySelectorAll('[la-availability]').forEach(function (s) {
      var TZ = s.getAttribute('data-tz') || DEFAULT_TZ;
      var time = now.toLocaleTimeString('en-US', { timeZone: TZ, hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
      s.querySelectorAll('[la-time]').forEach(function (c) { c.textContent = time; });
      // Hours are read in data-open-tz when set (else the clock's own zone); open > close means the shift runs past midnight.
      var HTZ = s.getAttribute('data-open-tz') || TZ;
      var open = s.hasAttribute('data-open') ? +s.getAttribute('data-open') : OPEN_HOUR;
      var close = s.hasAttribute('data-close') ? +s.getAttribute('data-close') : CLOSE_HOUR;
      var hour = parseInt(now.toLocaleString('en-US', { timeZone: HTZ, hour12: false, hour: '2-digit' }), 10) % 24;
      s.classList.toggle('online', open < close ? (hour >= open && hour < close) : (hour >= open || hour < close));
    });
    // Also catches Barba page swaps, which don't fire a scroll event.
    updateNavDot();
    updateValues();
    updateScrollHighlight();
    updateProcessPause();
    setupMotion();
    updateMotion();
    updateWatches();
    tuneSlider();
  }
  tick();
  setInterval(tick, 1000);
})();
