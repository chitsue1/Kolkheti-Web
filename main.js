/* ═══════════════════════════════════════════════════════════
   KOLKHETI NATIONAL PARK — main.js
   ═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ─────────────────────────────────────────
     CUSTOM CURSOR
  ───────────────────────────────────────── */
  const cursor    = document.getElementById('cursor');
  const cursorRing = document.getElementById('cursorRing');
  let mx = 0, my = 0, rx = 0, ry = 0;

  document.addEventListener('mousemove', function (e) {
    mx = e.clientX;
    my = e.clientY;
    cursor.style.left = mx + 'px';
    cursor.style.top  = my + 'px';
  });

  function animateCursorRing() {
    rx += (mx - rx) * 0.13;
    ry += (my - ry) * 0.13;
    cursorRing.style.left = rx + 'px';
    cursorRing.style.top  = ry + 'px';
    requestAnimationFrame(animateCursorRing);
  }
  animateCursorRing();

  document.querySelectorAll('a, button, .wcard, .exp-card, .season-card').forEach(function (el) {
    el.addEventListener('mouseenter', function () { cursorRing.classList.add('hovered'); });
    el.addEventListener('mouseleave', function () { cursorRing.classList.remove('hovered'); });
  });

  /* ─────────────────────────────────────────
     NAV — scroll behaviour + hamburger
  ───────────────────────────────────────── */
  var nav          = document.getElementById('mainNav');
  var hamburger    = document.getElementById('navHamburger');
  var mobileMenu   = document.getElementById('mobileMenu');
  var menuOpen     = false;

  window.addEventListener('scroll', function () {
    if (window.scrollY > 60) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  });

  hamburger.addEventListener('click', function () {
    menuOpen = !menuOpen;
    mobileMenu.classList.toggle('open', menuOpen);
  });

  window.closeMobileMenu = function () {
    menuOpen = false;
    mobileMenu.classList.remove('open');
  };

  /* ─────────────────────────────────────────
     HERO SCROLL-EXPAND
     ─────────────────────────────────────────
     Behaviour:
       • While hero is in viewport → capture scroll and
         expand the video from a small card to full-screen
       • Title words slide apart horizontally
       • When fully expanded, page scrolls normally
       • Scroll back to top → collapses back
  ───────────────────────────────────────── */
  var mediaWrap       = document.getElementById('heroMediaWrap');
  var heroTitleLeft   = document.getElementById('heroTitleLeft');
  var heroTitleRight  = document.getElementById('heroTitleRight');
  var heroTitleWrap   = document.getElementById('heroTitleWrap');
  var heroSubWrap     = document.getElementById('heroSubWrap');
  var heroCta         = document.getElementById('heroCta');
  var heroOuterBg     = document.getElementById('heroOuterBg');
  var heroScrollHint  = document.getElementById('heroScrollHint');
  var heroMediaOverlay = document.getElementById('heroMediaOverlay');

  var progress        = 0;   // 0 → 1
  var fullyExpanded   = false;
  var touchStartY     = 0;

  // Starting and ending sizes
  var isMobile = window.innerWidth < 768;

  function getStartW()  { return isMobile ? 280 : 340; }
  function getStartH()  { return isMobile ? 340 : 420; }
  function getEndW()    { return window.innerWidth; }
  function getEndH()    { return window.innerHeight; }

  function lerp(a, b, t) { return a + (b - a) * t; }

  function applyHeroState(p) {
    /* Media size */
    var w = lerp(getStartW(), getEndW(), p);
    var h = lerp(getStartH(), getEndH(), p);

    mediaWrap.style.width        = w + 'px';
    mediaWrap.style.height       = h + 'px';
    mediaWrap.style.borderRadius = lerp(12, 0, p) + 'px';

    /* Video overlay fades out as it expands */
    heroMediaOverlay.style.opacity = lerp(0.32, 0, p);

    /* Outer bg fades away */
    heroOuterBg.style.opacity = lerp(1, 0, p);

    /* Title words slide apart */
    var slideX = p * (isMobile ? 40 : 28);
    heroTitleLeft.style.transform  = 'translateX(-' + slideX + 'vw)';
    heroTitleRight.style.transform = 'translateX('  + slideX + 'vw)';
    heroTitleWrap.style.opacity    = lerp(1, 0, Math.min(p * 1.8, 1));

    /* Scroll hint fades */
    heroSubWrap.style.opacity = lerp(1, 0, Math.min(p * 2, 1));

    /* CTA appears when fully expanded */
    if (p >= 1) {
      heroCta.classList.add('visible');
    } else {
      heroCta.classList.remove('visible');
    }
  }

  function onScroll(delta) {
    if (fullyExpanded) {
      /* Already expanded — allow normal scroll */
      /* But if user scrolls back to very top, collapse */
      if (window.scrollY <= 0 && delta < 0) {
        fullyExpanded = false;
      }
      return;
    }

    /* Intercept scroll */
    var step    = delta * 0.0009;
    progress    = Math.max(0, Math.min(1, progress + step));
    applyHeroState(progress);

    if (progress >= 1) {
      fullyExpanded = true;
      /* Unlock normal page scroll */
    }
  }

  /* Wheel */
  window.addEventListener('wheel', function (e) {
    if (!fullyExpanded) {
      e.preventDefault();
      onScroll(e.deltaY);
    } else if (window.scrollY <= 0 && e.deltaY < 0) {
      e.preventDefault();
      fullyExpanded = false;
      progress = 0.98;
    }
  }, { passive: false });

  /* Touch */
  window.addEventListener('touchstart', function (e) {
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  window.addEventListener('touchmove', function (e) {
    if (!fullyExpanded) {
      e.preventDefault();
      var delta = touchStartY - e.touches[0].clientY;
      touchStartY = e.touches[0].clientY;
      onScroll(delta * 1.8);
    } else if (window.scrollY <= 0) {
      var delta2 = touchStartY - e.touches[0].clientY;
      if (delta2 < -20) {
        fullyExpanded = false;
        progress = 0.98;
      }
    }
  }, { passive: false });

  /* Keyboard support */
  window.addEventListener('keydown', function (e) {
    if (!fullyExpanded) {
      if (e.key === 'ArrowDown' || e.key === ' ') {
        e.preventDefault();
        onScroll(120);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        onScroll(-120);
      }
    }
  });

  /* Prevent body scroll when hero is intercepting */
  window.addEventListener('scroll', function () {
    if (!fullyExpanded) {
      window.scrollTo(0, 0);
    }
  });

  /* Resize handler */
  window.addEventListener('resize', function () {
    isMobile = window.innerWidth < 768;
    if (!fullyExpanded) applyHeroState(progress);
  });

  /* Initial state */
  applyHeroState(0);

  /* ─────────────────────────────────────────
     SCROLL REVEAL (IntersectionObserver)
  ───────────────────────────────────────── */
  var revealEls = document.querySelectorAll('.reveal');

  var revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -30px 0px'
  });

  revealEls.forEach(function (el) {
    revealObserver.observe(el);
  });

  /* ─────────────────────────────────────────
     PARALLAX ON HERO OUTER BG
     (only runs when hero is visible)
  ───────────────────────────────────────── */
  window.addEventListener('scroll', function () {
    if (fullyExpanded) {
      var scrollY = window.scrollY;
      heroOuterBg.style.transform = 'scale(1.04) translateY(' + scrollY * 0.18 + 'px)';
    }
  });

  /* ─────────────────────────────────────────
     WILDLIFE CARD — prevent default cursor
     on touch devices
  ───────────────────────────────────────── */
  if ('ontouchstart' in window) {
    document.body.style.cursor = 'auto';
    cursor.style.display       = 'none';
    cursorRing.style.display   = 'none';
  }

})();