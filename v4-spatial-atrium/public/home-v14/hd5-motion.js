/* HD5 V15 Progressive Motion Runtime (Lenis + GSAP ScrollTrigger + Safe Fallback) */
(function () {
  'use strict';

  var rm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* 1. Click telemetry signals */
  function trackSignal(sig) {
    if (!sig) return;
    try {
      var k = 'hd5_beta_signals_v1';
      var d = JSON.parse(localStorage.getItem(k) || '{}');
      d[sig] = (d[sig] || 0) + 1;
      d.last_ts = Date.now();
      localStorage.setItem(k, JSON.stringify(d));
    } catch (e) {}
  }
  document.querySelectorAll('[data-hd5-signal]').forEach(function (el) {
    el.addEventListener('click', function () {
      trackSignal(el.getAttribute('data-hd5-signal'));
    });
  });

  /* Load the private video embed only after an explicit click. */
  document.querySelectorAll('.yt-lite').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var vid = btn.getAttribute('data-yt-id');
      if (!vid) return;
      var wrap = btn.parentElement;
      if (!wrap) return;
      var ifr = document.createElement('iframe');
      ifr.className = 'yt-frame';
      ifr.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(vid) + '?autoplay=1&rel=0';
      ifr.title = btn.getAttribute('data-yt-title') || 'Video hướng dẫn HD5 Studio';
      ifr.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
      ifr.setAttribute('allowfullscreen', '');
      wrap.innerHTML = '';
      wrap.appendChild(ifr);
    });
  });

  /* 2. Image fallback helper */
  document.querySelectorAll('img[data-fb]').forEach(function (img) {
    function useFallback() {
      var fb = img.getAttribute('data-fb');
      if (fb && img.getAttribute('src') !== fb) {
        img.setAttribute('src', fb);
      }
    }
    img.addEventListener('error', useFallback, { once: true });
    if (img.complete && !img.naturalWidth) useFallback();
  });

  /* 3. Mobile Drawer */
  var nav = document.getElementById('hdNav');
  var burger = document.getElementById('hdBurger');
  var drawer = document.getElementById('hdDrawer');
  if (burger && drawer && burger.getAttribute('data-drawer-bound') !== '1') {
    burger.setAttribute('data-drawer-bound', '1');
    burger.addEventListener('click', function () {
      var isOpen = drawer.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
    drawer.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        drawer.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        drawer.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* 4. Nav Light/Dark Theme Switch via [data-nav-theme] */
  var themeBands = document.querySelectorAll('[data-nav-theme]');
  function updateNavTheme() {
    if (!nav || !themeBands.length) return;
    var probeY = 30;
    var activeTheme = null;
    for (var i = 0; i < themeBands.length; i += 1) {
      var r = themeBands[i].getBoundingClientRect();
      if (r.top <= probeY && r.bottom > probeY) {
        activeTheme = themeBands[i].getAttribute('data-nav-theme');
      }
    }
    if (!activeTheme) {
      activeTheme = themeBands[0].getAttribute('data-nav-theme') || 'light';
    }
    nav.classList.toggle('nav--on-dark', activeTheme === 'dark');
    nav.classList.toggle('nav--on-light', activeTheme !== 'dark');
  }
  if (nav && themeBands.length) {
    window.addEventListener('scroll', updateNavTheme, { passive: true });
    window.addEventListener('resize', updateNavTheme, { passive: true });
    updateNavTheme();
  }

  /* 5. Inline Auto-Cycling Mini-Photo Pill ([data-pill]) */
  document.querySelectorAll('[data-pill]').forEach(function (pill) {
    var imgs = pill.querySelectorAll('img');
    if (imgs.length < 2) return;
    var cur = 0;
    imgs[0].classList.add('is-active');
    if (rm) return;
    var visible = false;
    var timer = 0;
    function tick() {
      if (!visible) return;
      imgs[cur].classList.remove('is-active');
      cur = (cur + 1) % imgs.length;
      imgs[cur].classList.add('is-active');
    }
    function syncTimer(on) {
      visible = on;
      if (on && !timer) {
        timer = setInterval(tick, 1450);
      } else if (!on && timer) {
        clearInterval(timer);
        timer = 0;
      }
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        syncTimer(!!(entries[0] && entries[0].isIntersecting));
      }, { threshold: 0.1 });
      io.observe(pill);
    } else {
      syncTimer(true);
    }
  });

  /* 6. Word Splitter helper for [data-reveal="words"] */
  function splitWords(el) {
    if (el.getAttribute('data-split-done') === '1') return;
    var txt = (el.textContent || '').trim();
    if (!txt) return;
    var parts = txt.split(/\s+/);
    var frag = document.createDocumentFragment();
    parts.forEach(function (w, idx) {
      var mask = document.createElement('span');
      mask.className = 'word-mask';
      var inner = document.createElement('span');
      inner.className = 'word-in';
      inner.textContent = w;
      mask.appendChild(inner);
      frag.appendChild(mask);
      if (idx < parts.length - 1) {
        frag.appendChild(document.createTextNode(' '));
      }
    });
    el.innerHTML = '';
    el.appendChild(frag);
    el.setAttribute('data-split-done', '1');
  }

  /* 7. Progressive GSAP + ScrollTrigger + Lenis */
  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  if (rm || !gsap || !ScrollTrigger) {
    return;
  }

  try {
    gsap.registerPlugin(ScrollTrigger);
    document.documentElement.classList.add('js-motion');

    var lenis = null;
    if (typeof window.Lenis === 'function') {
      lenis = new window.Lenis({ duration: 1.05, smoothWheel: true });
      document.addEventListener('hd5:cinema', function (ev) {
        if (ev.detail) lenis.stop(); else lenis.start();
      });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) {
        lenis.raf(t * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    }

    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      var href = a.getAttribute('href');
      if (!href || href.length < 2) return;
      a.addEventListener('click', function (ev) {
        var target = document.getElementById(href.slice(1));
        if (!target) return;
        if (lenis) {
          ev.preventDefault();
          lenis.scrollTo(target, { offset: -56 });
        }
      });
    });

    /* Hero entrance + below-fold Line Reveals */
    document.querySelectorAll('[data-reveal="lines"]').forEach(function (el) {
      var targets = el.querySelectorAll('.line-in');
      if (!targets.length) return;
      var inHero = !!el.closest('.hero');
      if (inHero) {
        gsap.from(targets, {
          yPercent: 112,
          duration: 0.72,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform'
        });
      } else {
        gsap.from(targets, {
          yPercent: 112,
          duration: 0.68,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        });
      }
    });

    /* Word Reveals */
    document.querySelectorAll('[data-reveal="words"]').forEach(function (el) {
      splitWords(el);
      var words = el.querySelectorAll('.word-in');
      if (!words.length) return;
      gsap.from(words, {
        yPercent: 112,
        duration: 0.62,
        stagger: 0.032,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: el, start: 'top 86%', once: true }
      });
    });

    /* Scale Reveals */
    document.querySelectorAll('[data-reveal="scale"]').forEach(function (el) {
      gsap.from(el, {
        scale: 0.94,
        opacity: 0,
        duration: 0.64,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });

    /* Mist Parallax Wipe over Hero */
    var mistWrap = document.getElementById('mistWrap');
    var heroBand = document.getElementById('heroBand');
    if (mistWrap && heroBand) {
      var m1 = mistWrap.querySelector('[data-mist="1"]');
      var m2 = mistWrap.querySelector('[data-mist="2"]');
      if (m1) {
        gsap.fromTo(m1, { yPercent: 10 }, {
          yPercent: -14,
          ease: 'none',
          scrollTrigger: { trigger: mistWrap, start: 'top bottom', end: 'bottom top', scrub: 0.5 }
        });
      }
      if (m2) {
        gsap.fromTo(m2, { yPercent: 4 }, {
          yPercent: -6,
          ease: 'none',
          scrollTrigger: { trigger: mistWrap, start: 'top bottom', end: 'bottom top', scrub: 0.5 }
        });
      }
    }

    /* Subtle Parallax inside [data-parallax] frames on desktop */
    var mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', function () {
      document.querySelectorAll('[data-parallax]').forEach(function (img) {
        gsap.fromTo(img, { yPercent: -6 }, {
          yPercent: 6,
          ease: 'none',
          scrollTrigger: { trigger: img.parentElement || img, start: 'top bottom', end: 'bottom top', scrub: 0.4 }
        });
      });

      /* Single Editorial Pin: 3-Stage 1:1 Geometry Proof (180-200vh desktop only) */
      var proofPin = document.getElementById('proofPinWrap');
      var proofAiClip = document.getElementById('proofAiClip');
      var proofDivider = document.getElementById('proofDivider');
      var proofCounter = document.getElementById('proofStepCounter');
      var proofSteps = document.querySelectorAll('#proofSteps .proof-step');
      if (proofPin && proofAiClip && proofSteps.length) {
        function applyProofProgress(p) {
          var sweepPct = 100;
          var activeIdx = 0;
          if (p < 0.24) {
            sweepPct = 100;
            activeIdx = 0;
          } else if (p < 0.72) {
            var local = (p - 0.24) / 0.48;
            sweepPct = Math.max(0, Math.min(100, (1 - local) * 100));
            activeIdx = 1;
          } else {
            sweepPct = 0;
            activeIdx = 2;
          }
          proofAiClip.style.clipPath = 'inset(0 0 0 ' + sweepPct.toFixed(2) + '%)';
          if (proofDivider) {
            proofDivider.style.left = sweepPct.toFixed(2) + '%';
            proofDivider.style.opacity = (sweepPct > 1 && sweepPct < 99) ? '1' : '0';
          }
          if (proofCounter) {
            proofCounter.textContent = '0' + (activeIdx + 1) + ' / 03';
          }
          proofSteps.forEach(function (st, idx) {
            st.classList.toggle('is-active', idx === activeIdx);
          });
        }
        applyProofProgress(0);
        ScrollTrigger.create({
          trigger: proofPin,
          pin: true,
          anticipatePin: 1,
          scrub: 0.35,
          start: 'top top',
          end: function () { return '+=' + Math.round(window.innerHeight * 0.92); },
          onUpdate: function (self) {
            applyProofProgress(self.progress);
          }
        });
      }
    });

    window.addEventListener('load', function () {
      ScrollTrigger.refresh();
    }, { once: true });
  } catch (err) {
    document.documentElement.classList.remove('js-motion');
  }
})();
