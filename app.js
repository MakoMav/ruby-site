/* Ruby site: the room.

   The page opens with the lights off. A mirror ball hangs over a dark red room and the visitor steers its light
   (mouse, or a finger dragged sideways). Where the light falls, the picture shows in full color. Rest the light on
   Micah and the lights come up: the RUBY sign flickers on and the silent reel plays.

   Plain JavaScript, no libraries, nothing loaded from the network. If this file never runs, the page is a normal
   lit page (see the small script in index.html). With "reduce motion" switched on, nothing here animates.

   Preview helpers (add to the address): #lights-up starts with the lights on, #dark never finds Micah by itself,
   #find goes straight to him.

   Since 2026-12-22 the same file also looks after the show's small parts (section 1b): the calendar and map links
   that fit this phone, Share, and the lines that are only true until a day. Since 2026-12-24 also the RubyFest
   part (section 1c): the wall of posters and the film. */
(function () {
  'use strict';

  window.rubyRoom = { running: true };             // tells index.html's safety timer that scripts work

  var TAU = Math.PI * 2;
  var REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var HASH = (location.hash || '').toLowerCase();

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }

  /* ------------------------------------------------------------------------------------------------------------
     1. Further down the page: words rise in, pictures come up from red light, the record turns while it's in view
     ------------------------------------------------------------------------------------------------------------ */
  (function scrollLights() {
    var words = document.querySelectorAll('.reveal');
    var pictures = document.querySelectorAll('.lightup');
    var record = document.querySelector('.record');

    if (REDUCED || !('IntersectionObserver' in window)) {
      each(words, function (el) { el.classList.add('in'); });
      each(pictures, function (el) { el.classList.add('is-lit', 'is-done'); });
      return;
    }

    var wordWatch = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        entry.target.classList.add('in');
        wordWatch.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    each(words, function (el) { wordWatch.observe(el); });

    var pictureWatch = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        var figure = entry.target;
        var image = figure.querySelector('img');
        pictureWatch.unobserve(figure);
        figure.classList.add('is-lit');
        if (image) {
          image.addEventListener('transitionend', function done(ev) {
            if (ev.propertyName !== 'filter') { return; }
            figure.classList.add('is-done');       // drop the filter once the fade is over (cheaper to scroll)
            image.removeEventListener('transitionend', done);
          });
        }
      });
    }, { threshold: 0.28 });
    each(pictures, function (el) { pictureWatch.observe(el); });

    if (record) {
      new IntersectionObserver(function (entries) {
        record.classList.toggle('is-playing', entries[0].isIntersecting);
      }, { threshold: 0.2 }).observe(record);
    }
  })();

  /* ------------------------------------------------------------------------------------------------------------
     1a. Which headline face is this? A Mac or PC has Arial Black. A phone doesn't, and uses its own heaviest face
         (styles.css, the top). The outlined words ("the Club") need to know: see .own-heavy in styles.css.
     ------------------------------------------------------------------------------------------------------------ */
  (function headlineFace() {
    try {
      var real = false;                             // is the real headline font (Notable) on this page?
      if (document.fonts && document.fonts.forEach) {
        document.fonts.forEach(function (face) { if (/notable/i.test(face.family)) { real = true; } });
      }
      if (real) { return; }
      var probe = document.createElement('span');
      probe.textContent = 'RUBY ruby 0129';
      probe.style.cssText = 'position:absolute;left:-9999px;top:0;font-size:40px;white-space:nowrap;font-family:monospace';
      document.body.appendChild(probe);
      var plain = probe.offsetWidth;
      probe.style.fontFamily = '"Arial Black", monospace';
      var heavy = probe.offsetWidth;
      document.body.removeChild(probe);
      if (heavy === plain) { document.documentElement.classList.add('own-heavy'); }
    } catch (err) { /* leave the page as it is */ }
  })();

  /* ------------------------------------------------------------------------------------------------------------
     1b. The show (2026-12-22): the calendar and the map that fit this phone, Share, and the lines that are only
         true until a day. Everything here is extra: with no script the links still work (the calendar file,
         Google's map).
     ------------------------------------------------------------------------------------------------------------ */
  try { (function theShow() {
    var UA = navigator.userAgent || '';
    var APPLE = /iPhone|iPad|iPod|Macintosh/.test(UA);
    // Pages opened inside another app (Instagram, TikTok, Facebook, Threads, X...) can't hand a calendar file to
    // the phone. Named apps first; then any iPhone or iPad page that isn't in a real browser (Safari, Chrome,
    // Firefox and Edge all say "Safari/" there; an app's own page view doesn't).
    var IN_APP = /Instagram|FBAN|FBAV|FB_IAB|Barcelona|TikTok|musical_ly|Bytedance|Snapchat|Twitter|Pinterest|LinkedInApp|Line\/|GSA\//i.test(UA) ||
      (/iPhone|iPad|iPod/.test(UA) && !/Safari\//.test(UA));

    // A line that is only true until a day (the early price, the shop's Christmas hours): shown until then, gone after.
    each(document.querySelectorAll('[data-until]'), function (el) {
      var until = Date.parse(el.getAttribute('data-until'));
      if (until && Date.now() < until) { el.hidden = false; }
    });

    // Add to calendar: an iPhone or a Mac takes the calendar file; everything else gets Google Calendar's page.
    each(document.querySelectorAll('[data-calendar]'), function (link) {
      var google = link.getAttribute('data-google');
      if (google && (!APPLE || IN_APP)) {
        link.href = google;
        link.target = '_blank';
        link.rel = 'noopener';
      }
    });

    // Directions: Apple's map on Apple things, Google's everywhere else.
    if (APPLE) {
      each(document.querySelectorAll('[data-directions]'), function (link) {
        var apple = link.getAttribute('data-apple');
        if (apple) { link.href = apple; }
      });
    }

    // Share: the phone's own share sheet where there is one; otherwise the link is copied.
    // The address it shares is the one this visitor is really on, when that is on the web: right whatever address
    // the site ends up at. In the preview on this Mac it is the public address from site/show.txt instead.
    each(document.querySelectorAll('[data-share]'), function (btn) {
      var canonical = document.querySelector('link[rel="canonical"]');
      var here = location.href.split('#')[0].split('?')[0];
      var onThisMac = !/^https?:$/.test(location.protocol) ||
        /^(localhost|127\.0\.0\.1|\[::1\])$|\.local$/.test(location.hostname);
      var url = (onThisMac && canonical && canonical.href ? canonical.href : here) + '#winter';
      var label = btn.textContent;
      if (navigator.share) {
        btn.hidden = false;
        btn.addEventListener('click', function () {
          var sent = navigator.share({ title: btn.getAttribute('data-share-title') || document.title,
            text: btn.getAttribute('data-share-text') || '', url: url });
          if (sent && sent.catch) { sent.catch(function () { /* closed without sharing: nothing to do */ }); }
        });
      } else if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
        btn.hidden = false;
        btn.textContent = label = 'Copy link';
        btn.addEventListener('click', function () {
          navigator.clipboard.writeText(url).then(function () {
            btn.textContent = 'Link copied';
            setTimeout(function () { btn.textContent = label; }, 2200);
          }, function () { /* not allowed: leave the button as it is */ });
        });
      }
    });
  })(); } catch (err) {
    // The show's extras are extra: every link still works without them. Said in the console so a check sees it.
    if (window.console && console.error) { console.error('Ruby site: the show extras stopped early', err); }
  }

  /* ------------------------------------------------------------------------------------------------------------
     1c. RubyFest (2026-12-24): the wall of posters and the film.
         The wall: the poster in front of you is lit, the others wait in red light. On a phone that is the one
         you have swiped to; with a mouse, the one you point at; and the light moves along the wall as it scrolls
         (the first poster at the start, the last at the end).
         The film plays, silent, while it is on screen and stops when it is not.
         All of it is extra: with no script every poster is lit, the wall still swipes, and the film has the
         browser's own controls.
     ------------------------------------------------------------------------------------------------------------ */
  try { (function theFest() {
    // A mouse and no touch screen: the wall gets two arrows. A finger swipes it.
    var MOUSE = !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) &&
      !(navigator.maxTouchPoints > 0);

    each(document.querySelectorAll('[data-wall]'), function (wall) {
      var row = wall.querySelector('.wall__row');
      var posters = row ? row.querySelectorAll('.poster') : [];
      var marks = wall.querySelector('.wall__dots');
      var steps = wall.querySelectorAll('[data-wall-step]');
      var n = posters.length;
      if (!row || n < 2) { return; }

      var current = 0;
      var lit = false;                              // the light comes on when the wall scrolls into view
      var pointing = false, px = 0, py = 0;         // a mouse is over the wall, and where
      var ticking = false;
      var bars = [];
      if (marks) {
        each(posters, function () {
          var bar = document.createElement('span');
          marks.appendChild(bar);
          bars.push(bar);
        });
      }

      function room() { return Math.max(0, row.scrollWidth - row.clientWidth); }     // how far the wall can scroll

      function light(i) {
        current = i;
        each(posters, function (poster, k) { poster.classList.toggle('is-front', lit && k === i); });
        bars.forEach(function (bar, k) { bar.classList.toggle('is-front', k === i); });
        each(steps, function (btn) {
          var to = i + Number(btn.getAttribute('data-wall-step'));
          btn.disabled = to < 0 || to > n - 1;
        });
      }

      function fromScroll() {
        ticking = false;
        if (pointing) {                             // the posters moved under a mouse that stayed where it was
          var under = document.elementFromPoint(px, py);
          each(posters, function (poster, k) { if (under && poster.contains(under)) { light(k); } });
          return;
        }
        if (row.contains(document.activeElement)) { return; }      // a poster reached with the keyboard stays lit
        var max = room();
        if (max < 4) { return; }
        light(Math.round(clamp01(row.scrollLeft / max) * (n - 1)));
      }
      row.addEventListener('scroll', function () {
        if (ticking) { return; }
        ticking = true;
        window.requestAnimationFrame(fromScroll);
      }, { passive: true });

      each(posters, function (poster, i) {
        var link = poster.querySelector('a');
        poster.addEventListener('pointerenter', function (ev) {
          if (ev.pointerType !== 'mouse') { return; }
          pointing = true;
          light(i);
        });
        if (link) { link.addEventListener('focus', function () { light(i); }); }
      });
      row.addEventListener('pointermove', function (ev) {
        if (ev.pointerType === 'mouse') { px = ev.clientX; py = ev.clientY; }
      }, { passive: true });
      row.addEventListener('pointerleave', function () { pointing = false; });

      // The two arrows (a mouse has no sideways swipe): one poster on. The scroll itself moves the light there.
      function go(by) {
        var to = Math.max(0, Math.min(n - 1, current + by));
        var max = room();
        pointing = false;
        if (max < 4) { light(to); return; }
        var left = max * to / (n - 1);
        if (Math.abs(left - row.scrollLeft) < 2) { light(to); return; }
        if (row.scrollTo) { row.scrollTo({ left: left, behavior: REDUCED ? 'auto' : 'smooth' }); } else { row.scrollLeft = left; }
      }
      each(steps, function (btn) {
        btn.addEventListener('click', function () { go(Number(btn.getAttribute('data-wall-step'))); });
      });
      function fit() {
        var show = MOUSE && room() >= 4;
        each(steps, function (btn) { btn.hidden = !show; });
      }
      fit();
      window.addEventListener('resize', fit);

      wall.classList.add('is-on');
      light(0);
      fromScroll();                                 // a page that comes back already scrolled along the wall
      if (REDUCED || !('IntersectionObserver' in window)) { lit = true; light(current); return; }
      var seen = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) { return; }
        seen.disconnect();
        lit = true;
        light(current);
      }, { threshold: 0.3 });
      seen.observe(row);
    });

    each(document.querySelectorAll('[data-film]'), function (film) {
      var video = film.querySelector('video');
      var btn = film.querySelector('.film__toggle');
      if (!video || !btn || !video.play) { return; }

      var start = parseFloat(film.getAttribute('data-start')) || 0;   // its first run begins on the still it shows
      var begun = false, broken = false, userPaused = false, inView = false;
      var saver = !!(navigator.connection && navigator.connection.saveData);
      var byItself = !REDUCED && !saver && ('IntersectionObserver' in window);

      function show(playing) {
        film.classList.toggle('is-playing', playing);
        btn.setAttribute('aria-label', playing ? 'Pause the film' : 'Play the film');
      }
      function play() {
        if (broken) { return; }
        if (!begun) {
          begun = true;
          if (start) {
            var seek = function () { try { video.currentTime = start; } catch (err) { /* it plays from the top */ } };
            if (video.readyState >= 1) { seek(); } else { video.addEventListener('loadedmetadata', seek, { once: true }); }
          }
        }
        var playing = video.play();
        // A phone in Low Power Mode won't start video by itself: the play mark stays, and a tap on it is allowed.
        if (playing && playing.catch) { playing.catch(function () { show(false); }); }
      }
      function toggle() {
        if (video.paused) { userPaused = false; play(); } else { userPaused = true; video.pause(); }
      }

      video.removeAttribute('controls');            // the round mark takes over from the browser's own controls
      btn.hidden = false;
      video.addEventListener('playing', function () { show(true); });
      video.addEventListener('pause', function () { show(false); });
      each(video.querySelectorAll('source'), function (source) {
        source.addEventListener('error', function () { broken = true; btn.hidden = true; });
      });
      btn.addEventListener('click', toggle);
      video.addEventListener('click', toggle);

      if (!byItself) { return; }                    // less motion or data saver: it waits for a tap
      new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        if (inView) { if (!userPaused) { play(); } } else if (!video.paused) { video.pause(); }
      }, { threshold: 0.5 }).observe(video);
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) { if (!video.paused) { video.pause(); } } else if (inView && !userPaused) { play(); }
      });
    });
  })(); } catch (err) {
    if (window.console && console.error) { console.error('Ruby site: the RubyFest extras stopped early', err); }
  }

  /* ------------------------------------------------------------------------------------------------------------
     2. The room
     ------------------------------------------------------------------------------------------------------------ */
  var room = document.getElementById('room');
  var photo = document.getElementById('room-photo');
  var reel = document.getElementById('room-reel');
  var canvas = document.getElementById('room-light');
  var ballEl = document.getElementById('ball');
  var ballCanvas = document.getElementById('ball-canvas');
  var lightsBtn = document.getElementById('lights');
  var reelBtn = document.getElementById('reel-toggle');
  if (!room || !photo || !reel || !canvas || !lightsBtn || !reelBtn) { return; }

  var ctx = canvas.getContext ? canvas.getContext('2d') : null;
  var bctx = ballCanvas && ballCanvas.getContext ? ballCanvas.getContext('2d') : null;

  var REEL_START = 18.5;        // the reel's first play begins on Micah at the mic in the red room; then it loops
  var AUTO_FIND = 7;            // seconds: if nobody touches the light, it goes and finds Micah by itself
  // Where Micah is in the hero picture, as fractions of its width and height (hero-micah.jpg).
  var FACE = { x: 0.39, y: 0.21 };
  var HOT = { x: 0.385, y: 0.32, rx: 0.105, ry: 0.2 };       // resting the light in here counts as finding him

  var W = 1, H = 1, S = 1, quality = 1;      // room size in CSS px; canvas pixels per CSS px
  var pic = { x: 0, y: 0, w: 1, h: 1 };       // where the picture sits in the room (same "cover" fit as the CSS)
  var ball = { x: 0, y: 0, r: 0, a: 0, w: 0.3, e: 0.3, drag: false, lastX: 0, lastT: 0 };
  var spot = { x: 0, y: 0, tx: 0, ty: 0, r: 150 };
  var bloom = 0, bloomTo = 0;                 // 0 = only the spot is lit, 1 = the whole room
  var photoA = 1, photoTo = 1;                // how much of the lit picture the canvas shows (0 once the reel plays)
  var found = 0;                              // fills from 0 to 1 while the light rests on Micah
  var away = true;                            // after "Lights down" the light has to leave Micah before it counts again
  var lit = false, still = false;
  var touched = false;                        // the visitor has moved the light
  var pointer = { x: 0, y: 0, on: false };
  var specks = [];
  var t0 = 0, lastT = 0, raf = 0, running = false, onScreen = true;
  var reelBroken = false, reelBegun = false, userPaused = false, autoPaused = false;
  var reelTimer = 0, downTimer = 0;
  var slowFrames = 0, countedFrames = 0;

  /* ---------- the reel ---------- */

  function playReel() {
    if (reelBroken) { return; }
    if (!reelBegun) {
      reelBegun = true;
      var seek = function () { try { reel.currentTime = REEL_START; } catch (err) { /* plays from the top */ } };
      if (reel.readyState >= 1) { seek(); } else { reel.addEventListener('loadedmetadata', seek, { once: true }); }
    }
    var playing = reel.play();
    if (playing && playing.catch) {
      playing.catch(function () {
        // The browser won't start video by itself (Low Power Mode on an iPhone, a strict autoplay setting).
        // Stay on the lit picture and offer the button: a tap on it is allowed to play.
        if (reelBroken || !lit) { return; }
        reelBtn.hidden = false;
        reelBtn.textContent = 'Play the reel';
      });
    }
  }

  reel.addEventListener('playing', function () {
    if (!lit) { reel.pause(); return; }
    room.classList.add('is-reel');
    photoTo = 0;                                // let the canvas picture fade away so the reel shows through
    reelBtn.hidden = false;
    reelBtn.textContent = 'Pause the reel';
  });
  reel.addEventListener('pause', function () { reelBtn.textContent = 'Play the reel'; });
  each(reel.querySelectorAll('source'), function (source) {
    source.addEventListener('error', function () { reelBroken = true; reelBtn.hidden = true; });
  });

  reelBtn.addEventListener('click', function () {
    if (reel.paused) {
      userPaused = false;
      playReel();
    } else {
      userPaused = true;
      reel.pause();
    }
  });

  /* ---------- lights up, lights down ---------- */

  function lightsUp() {
    if (lit) { return; }
    lit = true;
    clearTimeout(downTimer);
    bloomTo = 1;
    room.classList.add('is-lit');
    lightsBtn.textContent = 'Lights down';
    lightsBtn.setAttribute('aria-pressed', 'true');
    userPaused = false;
    reelTimer = setTimeout(playReel, 1150);      // once the room has filled with light
  }

  function lightsDown() {
    if (!lit) { return; }
    lit = false;
    touched = true;                             // their room now: no finding Micah for them
    away = false;
    clearTimeout(reelTimer);
    found = 0;
    photoTo = 1;                                // cover the reel with the picture first, then close the light in
    room.classList.remove('is-lit');
    lightsBtn.textContent = 'Lights up';
    lightsBtn.setAttribute('aria-pressed', 'false');
    reelBtn.hidden = true;
    downTimer = setTimeout(function () {
      reel.pause();
      room.classList.remove('is-reel');
      bloomTo = 0;
    }, 380);
  }

  lightsBtn.addEventListener('click', function () { if (lit) { lightsDown(); } else { lightsUp(); } });

  /* ---------- no motion: a lit, still room, and the reel only if asked for ---------- */

  function stillRoom() {
    still = true;
    lit = true;
    room.classList.add('is-lit', 'is-still');
    lightsBtn.hidden = true;
    lightsBtn.style.display = 'none';
    reelBtn.hidden = false;
    reelBtn.textContent = 'Play the reel';
    measure();
    ball.e = 1;
    drawBall();
    // still pause the reel when the page is hidden or the room scrolls away
    document.addEventListener('visibilitychange', function () { if (document.hidden) { stop(); } else { go(); } });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        onScreen = entries[0].isIntersecting;
        if (onScreen) { go(); } else { stop(); }
      }, { threshold: 0.02 }).observe(room);
    }
  }

  /* ---------- measuring ---------- */

  function measure() {
    var box = room.getBoundingClientRect();
    W = Math.max(1, Math.round(box.width));
    H = Math.max(1, Math.round(box.height));
    S = Math.max(0.6, Math.min(Math.min(window.devicePixelRatio || 1, 2), 1600 / W) * quality);
    canvas.width = Math.round(W * S);
    canvas.height = Math.round(H * S);

    var style = window.getComputedStyle(room);
    var fx = parseFloat(style.getPropertyValue('--fx')) / 100;
    var fy = parseFloat(style.getPropertyValue('--fy')) / 100;
    if (isNaN(fx)) { fx = 0.36; }
    if (isNaN(fy)) { fy = 0.3; }
    var iw = photo.naturalWidth || 1600, ih = photo.naturalHeight || 1198;
    var k = Math.max(W / iw, H / ih);
    pic.w = iw * k; pic.h = ih * k;
    pic.x = (W - pic.w) * fx; pic.y = (H - pic.h) * fy;

    var b = ballEl.getBoundingClientRect();
    ball.r = b.width / 2;
    if (ball.r > 0) {
      ball.x = b.left - box.left + ball.r;
      ball.y = b.top - box.top + ball.r;
    } else {                                    // hidden on very short screens: the light comes from above
      ball.x = W / 2; ball.y = -30;
    }
    spot.r = Math.max(92, Math.min(190, Math.min(W, H) * 0.2));
  }

  function inHot(x, y) {
    var hx = (x - (pic.x + HOT.x * pic.w)) / (HOT.rx * pic.w);
    var hy = (y - (pic.y + HOT.y * pic.h)) / (HOT.ry * pic.h);
    return hx * hx + hy * hy < 1;
  }

  /* ---------- soft dots of light, drawn once and reused ---------- */

  function softDisc(size, stops) {
    var c = document.createElement('canvas');
    c.width = c.height = size;
    var g = c.getContext('2d');
    var grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    stops.forEach(function (s) { grad.addColorStop(s[0], s[1]); });
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
    return c;
  }
  var spotMask, speckMask, spotGlow, glows;
  function makeSprites() {
    spotMask = softDisc(256, [[0, 'rgba(255,255,255,1)'], [0.5, 'rgba(255,255,255,1)'], [0.72, 'rgba(255,255,255,0.7)'],
      [0.9, 'rgba(255,255,255,0.18)'], [1, 'rgba(255,255,255,0)']]);
    speckMask = softDisc(64, [[0, 'rgba(255,255,255,1)'], [0.4, 'rgba(255,255,255,0.85)'], [1, 'rgba(255,255,255,0)']]);
    spotGlow = softDisc(128, [[0, 'rgba(255,228,234,0.6)'], [0.55, 'rgba(255,200,214,0.3)'], [1, 'rgba(255,180,200,0)']]);
    glows = [
      softDisc(64, [[0, 'rgba(255,240,244,1)'], [0.16, 'rgba(255,214,224,0.85)'], [0.42, 'rgba(255,150,175,0.22)'], [1, 'rgba(255,90,120,0)']]),
      softDisc(64, [[0, 'rgba(255,190,205,1)'], [0.16, 'rgba(255,110,140,0.85)'], [0.42, 'rgba(255,60,100,0.22)'], [1, 'rgba(255,47,87,0)']]),
      softDisc(64, [[0, 'rgba(236,205,255,1)'], [0.16, 'rgba(190,130,255,0.85)'], [0.42, 'rgba(160,90,255,0.22)'], [1, 'rgba(140,60,255,0)']])
    ];
  }

  /* ---------- the mirror ball's spots of light ---------- */

  function makeSpecks() {
    var seed = 20261122;
    function rand() {                            // small fixed-seed generator: the room looks the same every visit
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    specks = [];
    for (var i = 0; i < 72; i++) {
      specks.push({ lon: rand() * TAU, lat: -0.22 + rand() * 1.34, size: 0.55 + rand() * 0.9, tw: rand() * TAU,
        tint: rand() < 0.6 ? 0 : (rand() < 0.6 ? 1 : 2) });
    }
  }

  // Each speck is a ray leaving the ball; this puts it on the "wall" of the room. Returns false when it's behind.
  var hit = { x: 0, y: 0, rx: 0, ry: 0, a: 0 };
  function place(speck, t) {
    var a = speck.lon + ball.a;
    a = ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;
    var limit = 1.34;
    if (a < -limit || a > limit) { return false; }
    var far = Math.max(W, H) * 0.34;
    var ca = Math.cos(a);
    hit.x = ball.x + far * Math.tan(a);
    hit.y = ball.y + ball.r * 0.5 + far * Math.tan(speck.lat) / ca * 0.92;
    if (hit.x < -70 || hit.x > W + 70 || hit.y < -70 || hit.y > H + 70) { return false; }
    var unit = Math.max(0.8, Math.min(1.45, Math.min(W, H) / 640));
    var base = (3.6 + 5.4 * speck.size) * unit;
    hit.rx = base / Math.pow(ca, 1.15);
    hit.ry = base / Math.sqrt(ca);
    hit.a = (1 - Math.pow(Math.abs(a) / limit, 6)) * (0.78 + 0.22 * Math.sin(t * 2.6 + speck.tw));
    return true;
  }

  /* ---------- one step of time ---------- */

  function step(t, dt) {
    var seeking = false;
    if (!lit && !touched) {
      var age = t - t0;
      seeking = HASH === '#find' || (HASH !== '#dark' && age > AUTO_FIND);
      if (seeking) {
        spot.tx = pic.x + FACE.x * pic.w;          // nobody is steering: go and find him
        spot.ty = pic.y + (FACE.y + 0.07) * pic.h;
      } else {
        spot.tx = W * (0.5 + 0.36 * Math.sin(age * 0.55 + 2.5));     // a slow sweep of the room
        spot.ty = H * (0.45 + 0.2 * Math.sin(age * 0.83 + 0.6));
      }
    }
    var follow = 1 - Math.exp(-dt * (touched ? 9 : 2.4));
    spot.x += (spot.tx - spot.x) * follow;
    spot.y += (spot.ty - spot.y) * follow;

    if (!lit) {
      // The lazy sweep on its own never counts: only the visitor's light, or the light going to fetch him.
      var inside = inHot(spot.x, spot.y);
      if (!inside) { away = true; }
      var onHim = away && (touched || seeking) && inside;
      found = clamp01(found + (onHim ? dt / 0.9 : -dt / 0.5));
      if (found >= 1) { lightsUp(); }
    }

    bloom += (bloomTo - bloom) * (1 - Math.exp(-dt * (bloomTo ? 2.4 : 3.4)));
    if (Math.abs(bloomTo - bloom) < 0.002) { bloom = bloomTo; }
    photoA += (photoTo - photoA) * (1 - Math.exp(-dt * (photoTo ? 12 : 1.6)));
    if (Math.abs(photoTo - photoA) < 0.004) { photoA = photoTo; }

    if (!ball.drag) {
      ball.w += ((lit ? 0.5 : 0.28) - ball.w) * (1 - Math.exp(-dt * 0.8));    // a flick slows back to a lazy turn
      ball.a += ball.w * dt;
    }
    ball.e += ((lit ? 1 : 0.3 + 0.5 * found) - ball.e) * (1 - Math.exp(-dt * 3));
  }

  /* ---------- drawing the light ---------- */

  function draw(t) {
    var i, s, d;
    ctx.setTransform(S, 0, 0, S, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, W, H);

    // which specks are on the wall this frame
    var seen = [];
    for (i = 0; i < specks.length; i++) {
      if (place(specks[i], t)) {
        seen.push({ x: hit.x, y: hit.y, rx: hit.rx, ry: hit.ry, a: hit.a, tint: specks[i].tint });
      }
    }

    // 1. Where light falls, show the picture in full color (the dark red copy sits underneath, in the page).
    var grown = spot.r * (1 + 0.32 * found * found);
    var reach = grown + (Math.sqrt(W * W + H * H) * 1.2 - grown) * bloom * bloom;
    if (photoA > 0.004) {
      ctx.globalAlpha = photoA;
      if (bloom > 0.992) {
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, W, H);
      } else {
        ctx.drawImage(spotMask, spot.x - reach, spot.y - reach, reach * 2, reach * 2);
        for (i = 0; i < seen.length; i++) {
          s = seen[i];
          ctx.globalAlpha = photoA * s.a;
          ctx.drawImage(speckMask, s.x - s.rx * 2.4, s.y - s.ry * 2.4, s.rx * 4.8, s.ry * 4.8);
        }
      }
      ctx.globalCompositeOperation = 'source-in';
      ctx.globalAlpha = 1;
      ctx.drawImage(photo, pic.x, pic.y, pic.w, pic.h);
    }

    // 2. Light you can see in the air: the beam from the ball, and the specks themselves.
    ctx.globalCompositeOperation = 'lighter';
    var dark = 1 - bloom;
    if (dark > 0.02 && ball.r > 0) {
      var fromX = ball.x, fromY = ball.y + ball.r * 0.55;
      var dx = spot.x - fromX, dy = spot.y - fromY;
      d = Math.sqrt(dx * dx + dy * dy) || 1;
      var nx = -dy / d, ny = dx / d;
      var beam = ctx.createLinearGradient(fromX, fromY, spot.x, spot.y);
      beam.addColorStop(0, 'rgba(255,160,180,' + (0.046 * dark).toFixed(3) + ')');
      beam.addColorStop(1, 'rgba(255,130,160,' + (0.008 * dark).toFixed(3) + ')');
      ctx.globalAlpha = 1;
      ctx.fillStyle = beam;
      for (var layer = 0; layer < 7; layer++) {      // nested wedges: bright down the middle, soft at the edges
        var part = 1 - layer * 0.14;
        var wide = grown * 0.9 * part, thin = ball.r * 0.24 * part;
        ctx.beginPath();
        ctx.moveTo(fromX + nx * thin, fromY + ny * thin);
        ctx.lineTo(spot.x + nx * wide, spot.y + ny * wide);
        ctx.lineTo(spot.x - nx * wide, spot.y - ny * wide);
        ctx.lineTo(fromX - nx * thin, fromY - ny * thin);
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalAlpha = 0.5 * dark;                 // the pool itself is a little brighter than the picture
      ctx.drawImage(spotGlow, spot.x - grown, spot.y - grown, grown * 2, grown * 2);
    }
    var shine = 0.55 + 0.2 * bloom;
    for (i = 0; i < seen.length; i++) {
      s = seen[i];
      ctx.globalAlpha = s.a * shine;
      ctx.drawImage(glows[s.tint], s.x - s.rx * 2.2, s.y - s.ry * 2.2, s.rx * 4.4, s.ry * 4.4);
    }
    if (lit && pointer.on) {                        // lights up: the visitor's light stays as a soft glow
      var g = spot.r * 1.5;
      ctx.globalAlpha = 0.2 * bloom;
      ctx.drawImage(glows[1], spot.x - g, spot.y - g, g * 2, g * 2);
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }

  /* ---------- drawing the mirror ball ---------- */

  var RAMP = (function () {                         // dark wine -> ruby -> pink -> white
    var stops = [[0, 26, 6, 12], [0.45, 150, 16, 44], [0.72, 255, 110, 140], [1, 255, 255, 255]];
    var out = [];
    for (var i = 0; i <= 40; i++) {
      var v = i / 40, k = 1;
      while (k < stops.length - 1 && v > stops[k][0]) { k++; }
      var a = stops[k - 1], b = stops[k], f = (v - a[0]) / (b[0] - a[0]);
      out.push('rgb(' + Math.round(a[1] + (b[1] - a[1]) * f) + ',' + Math.round(a[2] + (b[2] - a[2]) * f) + ',' +
        Math.round(a[3] + (b[3] - a[3]) * f) + ')');
    }
    return out;
  })();

  function drawBall() {
    if (!bctx || !ball.r) { return; }
    var N = ballCanvas.width, R = N / 2 - 8, cx = N / 2, cy = N / 2;
    var rings = 12, i, j;
    bctx.clearRect(0, 0, N, N);
    bctx.beginPath();
    bctx.arc(cx, cy, R, 0, TAU);
    bctx.fillStyle = '#10040a';
    bctx.fill();

    for (i = 0; i < rings; i++) {
      var la0 = -Math.PI / 2 + Math.PI * i / rings + 0.012;
      var la1 = -Math.PI / 2 + Math.PI * (i + 1) / rings - 0.012;
      var lam = (la0 + la1) / 2;
      var n = Math.max(5, Math.round(26 * Math.cos(lam)));
      var c0 = Math.cos(la0), c1 = Math.cos(la1), y0 = cy + R * Math.sin(la0), y1 = cy + R * Math.sin(la1);
      for (j = 0; j < n; j++) {
        var lo0 = ball.a + TAU * j / n, lo1 = lo0 + TAU / n * 0.88, lom = (lo0 + lo1) / 2;
        var facing = Math.cos(lam) * Math.cos(lom);
        if (facing <= 0.04) { continue; }                           // round the back
        var seedv = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
        var h = seedv - Math.floor(seedv);                          // fixed 0..1 for this tile
        var rel = ((lom + Math.PI) % TAU + TAU) % TAU - Math.PI;
        var glint = Math.pow(Math.max(0, Math.cos(rel - (h * 1.7 - 0.85))), 70);
        var v = (0.07 + 0.4 * Math.pow(facing, 1.4)) * (0.42 + 0.58 * ball.e) + glint * (0.35 + 0.75 * ball.e);
        bctx.fillStyle = RAMP[Math.round(clamp01(v) * 40)];
        var s0 = Math.sin(lo0), s1 = Math.sin(lo1);
        bctx.beginPath();
        bctx.moveTo(cx + R * c0 * s0, y0);
        bctx.lineTo(cx + R * c0 * s1, y0);
        bctx.lineTo(cx + R * c1 * s1, y1);
        bctx.lineTo(cx + R * c1 * s0, y1);
        bctx.closePath();
        bctx.fill();
      }
    }
    var round = bctx.createRadialGradient(cx - R * 0.36, cy - R * 0.42, R * 0.05, cx, cy, R);
    round.addColorStop(0, 'rgba(255,255,255,' + (0.1 + 0.2 * ball.e).toFixed(3) + ')');
    round.addColorStop(0.5, 'rgba(255,255,255,0)');
    round.addColorStop(1, 'rgba(0,0,0,0.6)');
    bctx.fillStyle = round;
    bctx.beginPath();
    bctx.arc(cx, cy, R, 0, TAU);
    bctx.fill();
    bctx.fillStyle = '#3a1a22';
    bctx.fillRect(cx - R * 0.08, cy - R - 7, R * 0.16, 9);            // the cap it hangs from
  }

  /* ---------- the loop ---------- */

  function frame(now) {
    raf = 0;
    if (!running) { return; }
    var t = now / 1000;
    var dt = Math.min(0.05, Math.max(0.001, t - lastT));
    lastT = t;
    step(t, dt);
    draw(t);
    drawBall();

    // A slow phone gets a lighter canvas instead of a stuttering one.
    if (countedFrames < 90) {
      countedFrames++;
      if (countedFrames > 20 && dt > 0.045) { slowFrames++; }       // a steady 30 frames a second is not slow
      if (countedFrames === 90 && slowFrames > 30 && quality === 1) { quality = 0.6; measure(); }
    }
    raf = window.requestAnimationFrame(frame);
  }

  function go() {
    if (running || !onScreen || document.hidden) { return; }
    if (lit && autoPaused && !userPaused) { autoPaused = false; playReel(); }   // pick the reel back up
    if (still) { return; }                        // "reduce motion": no animation loop at all
    running = true;
    lastT = performance.now() / 1000;
    raf = window.requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
    if (!reel.paused) { autoPaused = true; reel.pause(); }
  }

  /* ---------- steering ---------- */

  function aim(e) {
    var box = room.getBoundingClientRect();
    pointer.x = e.clientX - box.left;
    pointer.y = e.clientY - box.top;
    pointer.on = true;
    spot.tx = pointer.x;
    spot.ty = pointer.y;
    touched = true;
  }
  function onControl(e) { return !!(e.target && e.target.closest && e.target.closest('a, button, .ball')); }

  each(document.querySelectorAll('img'), function (img) {
    var hide = function () { img.style.visibility = 'hidden'; };
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) { hide(); }
    img.addEventListener('error', hide);
  });

  var press = null;
  function wire() {
    room.addEventListener('pointermove', function (e) {
      if (ball.drag) { return; }
      if (e.pointerType === 'mouse' || press) { aim(e); }
    });
    room.addEventListener('pointerdown', function (e) {
      if (onControl(e)) { return; }
      press = { x: e.clientX, y: e.clientY, t: performance.now() };
      aim(e);
    });
    room.addEventListener('pointerup', function (e) {
      if (!press) { return; }
      var moved = Math.abs(e.clientX - press.x) + Math.abs(e.clientY - press.y);
      var quick = performance.now() - press.t < 500;
      press = null;
      if (!lit && moved < 14 && quick && inHot(pointer.x, pointer.y)) { lightsUp(); }   // a tap or click on Micah
    });
    room.addEventListener('pointercancel', function () {       // the page started scrolling: that wasn't steering
      press = null;
      pointer.on = false;
      away = false;                                 // the light has to leave Micah and come back before it counts
      found = 0;
    });
    room.addEventListener('pointerleave', function () { press = null; pointer.on = false; });

    // The ball can be spun: drag or flick it sideways.
    ballEl.addEventListener('pointerdown', function (e) {
      ball.drag = true;
      ball.lastX = e.clientX;
      ball.lastT = performance.now();
      try { ballEl.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
      e.preventDefault();
    });
    ballEl.addEventListener('pointermove', function (e) {
      if (!ball.drag) { return; }
      var now = performance.now();
      var turn = (e.clientX - ball.lastX) / Math.max(30, ball.r);
      var secs = Math.max(0.008, (now - ball.lastT) / 1000);
      ball.a += turn;
      ball.w = Math.max(-14, Math.min(14, ball.w * 0.6 + (turn / secs) * 0.4));
      ball.lastX = e.clientX;
      ball.lastT = now;
    });
    var letGo = function () { ball.drag = false; };
    ballEl.addEventListener('pointerup', letGo);
    ballEl.addEventListener('pointercancel', letGo);

    var resizing = 0;
    window.addEventListener('resize', function () {
      if (resizing) { return; }
      resizing = window.requestAnimationFrame(function () { resizing = 0; measure(); });
    });
    document.addEventListener('visibilitychange', function () { if (document.hidden) { stop(); } else { go(); } });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        onScreen = entries[0].isIntersecting;
        if (onScreen) { go(); } else { stop(); }
      }, { threshold: 0.02 }).observe(room);
    }
  }

  /* ---------- begin ---------- */

  function begin() {
    makeSprites();
    makeSpecks();
    measure();
    spot.x = spot.tx = W * 0.16;
    spot.y = spot.ty = H * 0.42;
    t0 = performance.now() / 1000;
    wire();
    if (HASH === '#lights-up') { bloom = 0.9; lightsUp(); }
    go();
  }

  // No picture (build.py hasn't been run, say): a plain lit room with the sign on, and no broken-image marks.
  function noPicture() {
    each(room.querySelectorAll('.room__stage > img'), function (el) { el.style.visibility = 'hidden'; });
    room.classList.add('no-picture');
    stillRoom();
  }

  if (REDUCED || !ctx) {
    stillRoom();
  } else if (photo.complete) {
    if (photo.naturalWidth) { begin(); } else { noPicture(); }
  } else {
    photo.addEventListener('load', begin, { once: true });
    photo.addEventListener('error', noPicture, { once: true });
  }
})();
