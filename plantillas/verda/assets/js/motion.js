/* ============================================================
   VERDA: motion engine
   Hand-written. No framework, no animation library, no build step.

   Timing constants:
     spring  cubic-bezier(0.34, 1.56, 0.64, 1)  (entrance easing)
     glide   cubic-bezier(0.16, 1.00, 0.30, 1)  (section transition)
     stagger direction: bottom-to-top
   ============================================================ */
(function () {
  'use strict';

  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var WORD_STAGGER  = 48;   // ms between words in a split headline
  var GROUP_STAGGER = 110;  // ms between items in a reveal group
  var COUNT_MS      = 1800; // count-up duration

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  /* ----------------------------------------------------------
     1. WORD SPLITTER
     Walks text nodes and wraps each word in <span class="word">,
     preserving nested elements (the italic <em> second line).
     ---------------------------------------------------------- */
  function splitWords(root) {
    var words = [];

    (function walk(node) {
      var kids = Array.prototype.slice.call(node.childNodes);

      kids.forEach(function (child) {
        if (child.nodeType === 3) {                     // text node
          var text = child.nodeValue;
          if (!/\S/.test(text)) return;

          var frag  = document.createDocumentFragment();
          var parts = text.split(/(\s+)/);

          parts.forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              var sp = document.createElement('span');
              sp.className = 'word__sp';
              frag.appendChild(sp);
            } else {
              var w = document.createElement('span');
              w.className = 'word';
              w.textContent = part;
              frag.appendChild(w);
              words.push(w);
            }
          });

          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) {              // element
          walk(child);
        }
      });
    })(root);

    return words;
  }

  /* ----------------------------------------------------------
     2. REVEAL: blur-to-sharp entrances on scroll
     ---------------------------------------------------------- */
  function initReveals() {
    if (REDUCED) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        play(e.target);
        io.unobserve(e.target);
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });

    // split headlines
    $$('[data-split]').forEach(function (el) {
      var base  = parseInt(el.getAttribute('data-split-delay') || '0', 10);
      var words = splitWords(el);
      words.forEach(function (w, i) {
        w.style.setProperty('--delay', (base + i * WORD_STAGGER) + 'ms');
      });
      el._words = words;
      io.observe(el);
    });

    // single elements
    $$('[data-reveal]').forEach(function (el) {
      el.style.setProperty('--delay', (el.getAttribute('data-reveal-delay') || 0) + 'ms');
      io.observe(el);
    });

    // groups: stagger runs bottom-to-top
    $$('[data-reveal-group]').forEach(function (group) {
      var base  = parseInt(group.getAttribute('data-reveal-delay') || '0', 10);
      var items = $$('[data-reveal-item]', group);

      items.slice()
        .sort(function (a, b) { return b.offsetTop - a.offsetTop; })
        .forEach(function (el, i) {
          el.style.setProperty('--delay', (base + i * GROUP_STAGGER) + 'ms');
        });

      group._items = items;
      io.observe(group);
    });
  }

  function play(el) {
    if (el._words) {
      el._words.forEach(function (w) { w.classList.add('is-in'); });
    } else if (el._items) {
      el._items.forEach(function (i) { i.classList.add('is-in'); });
    } else {
      el.classList.add('is-in');
    }
    fillIn(el);
  }

  /* ----------------------------------------------------------
     3. DATA ANIMATIONS: counters, meters, bars, line draw
     ---------------------------------------------------------- */
  function easeOutExpo(t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); }

  function countUp(el) {
    if (el._counted) return;
    el._counted = true;

    var target   = parseFloat(el.getAttribute('data-count')) || 0;
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var prefix   = el.getAttribute('data-prefix') || '';
    var suffix   = el.getAttribute('data-suffix') || '';

    if (REDUCED) {
      el.textContent = prefix + target.toFixed(decimals) + suffix;
      return;
    }

    var start = null;
    function frame(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / COUNT_MS, 1);
      el.textContent = prefix + (target * easeOutExpo(p)).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // run every data-driven animation inside a revealed element
  function fillIn(scope) {
    var root = scope.closest('section') || scope;

    $$('[data-count]', root).forEach(countUp);
    $$('[data-grow]', root).forEach(function (b) { b.classList.add('is-grown'); });
    $$('[data-bars]', root).forEach(function (b) { b.classList.add('is-grown'); });

    $$('[data-draw]', root).forEach(function (p) {
      if (p._drawn) return;
      p._drawn = true;
      var len = p.getTotalLength();
      p.style.setProperty('--len', len);
      // force a reflow so the dash offset applies before the transition
      void p.getBoundingClientRect();
      p.classList.add('is-drawn');
    });
  }

  /* ----------------------------------------------------------
     4. PARALLAX + the canyon walls parting on scroll
     ---------------------------------------------------------- */
  function initParallax() {
    if (REDUCED) return;

    var layers = $$('[data-parallax]').map(function (el) {
      return { el: el, f: parseFloat(el.getAttribute('data-parallax')) || 0.2 };
    });

    var about = $('.about');
    var wallL = $('.wall--l');
    var wallR = $('.wall--r');

    var ticking = false;

    function update() {
      ticking = false;
      var vh = window.innerHeight;

      layers.forEach(function (l) {
        var r = l.el.parentElement.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var mid = r.top + r.height / 2 - vh / 2;
        l.el.style.transform = 'translate3d(0,' + (-mid * l.f).toFixed(2) + 'px,0)';
      });

      // canyon: walls slide outward across the section's scroll range
      if (about && wallL && wallR) {
        var ar = about.getBoundingClientRect();
        var span = ar.height - vh;
        if (span > 0 && ar.top < vh && ar.bottom > 0) {
          var p = Math.min(Math.max(-ar.top / span, 0), 1);
          var e = p * p * (3 - 2 * p);          // smoothstep
          var shift = e * 17;                   // % outward
          var zoom  = 1 + e * 0.1;
          wallL.style.transform = 'translate3d(' + (-shift) + '%,0,0) scale(' + zoom + ')';
          wallR.style.transform = 'translate3d(' + ( shift) + '%,0,0) scale(' + zoom + ')';
        }
      }
    }

    function onScroll() {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  /* ----------------------------------------------------------
     5. NAV: sliding pill indicator, stick + hide on scroll
     ---------------------------------------------------------- */
  function initNav() {
    var nav    = $('#nav');
    var pill   = $('.nav__pill');
    var glider = $('.nav__glider');
    if (!nav) return;

    function moveGlider(link) {
      if (!glider || !link) return;
      glider.style.width = link.offsetWidth + 'px';
      glider.style.transform = 'translateX(' + link.offsetLeft + 'px)';
      pill.classList.add('is-ready');
    }

    if (pill) {
      var links = $$('a', pill);

      function setActive(link) {
        links.forEach(function (l) { l.classList.toggle('is-active', l === link); });
        moveGlider(link);
      }

      links.forEach(function (l) {
        l.addEventListener('mouseenter', function () { moveGlider(l); });
        l.addEventListener('click', function () { setActive(l); });
      });

      pill.addEventListener('mouseleave', function () {
        moveGlider($('a.is-active', pill));
      });

      // keep the pill in sync with the section in view
      var secs = links
        .map(function (l) { return document.querySelector(l.getAttribute('href')); })
        .filter(Boolean);

      if (secs.length) {
        var secIO = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) {
            if (!e.isIntersecting) return;
            var i = secs.indexOf(e.target);
            if (i > -1) setActive(links[i]);
          });
        }, { threshold: 0.4 });
        secs.forEach(function (s) { secIO.observe(s); });
      }

      requestAnimationFrame(function () { moveGlider($('a.is-active', pill)); });
      window.addEventListener('resize', function () { moveGlider($('a.is-active', pill)); });
    }

    var last = 0;
    window.addEventListener('scroll', function () {
      var y = window.scrollY;
      nav.classList.toggle('is-stuck', y > 40);
      nav.classList.toggle('is-hidden', y > last && y > 320);
      last = y;
    }, { passive: true });
  }

  /* ----------------------------------------------------------
     6. MAGNETIC BUTTONS
     ---------------------------------------------------------- */
  function initMagnetic() {
    if (REDUCED || window.matchMedia('(hover: none)').matches) return;

    $$('[data-magnetic]').forEach(function (el) {
      var raf = null, tx = 0, ty = 0, cx = 0, cy = 0;

      function loop() {
        cx += (tx - cx) * 0.15;
        cy += (ty - cy) * 0.15;
        el.style.transform = 'translate3d(' + cx.toFixed(2) + 'px,' + cy.toFixed(2) + 'px,0)';
        if (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) {
          raf = requestAnimationFrame(loop);
        } else { raf = null; }
      }
      function kick() { if (!raf) raf = requestAnimationFrame(loop); }

      el.addEventListener('mousemove', function (ev) {
        var r = el.getBoundingClientRect();
        tx = (ev.clientX - (r.left + r.width / 2)) * 0.28;
        ty = (ev.clientY - (r.top + r.height / 2)) * 0.42;
        kick();
      });
      el.addEventListener('mouseleave', function () { tx = 0; ty = 0; kick(); });
    });
  }

  /* ----------------------------------------------------------
     7. ORACLE SPHERE: canvas particle field
     Fibonacci-distributed points on a sphere, rotated and
     projected by hand each frame, plus two orbit rings.
     ---------------------------------------------------------- */
  function initSphere() {
    var cv = document.getElementById('sphere');
    if (!cv) return;
    var ctx = cv.getContext('2d');

    var N      = 1100;
    var pts    = [];
    var stars  = [];
    var nodes  = [];   // a few bright "insight" nodes
    var R      = 1;
    var dpr    = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0, h = 0, cxp = 0, cyp = 0, scale = 1;

    // fibonacci sphere
    var golden = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < N; i++) {
      var y  = 1 - (i / (N - 1)) * 2;
      var rr = Math.sqrt(Math.max(0, 1 - y * y));
      var th = golden * i;
      pts.push({
        x: Math.cos(th) * rr, y: y, z: Math.sin(th) * rr,
        s: 0.4 + Math.random() * 0.9,
        tw: Math.random() * Math.PI * 2
      });
    }

    // bright clustered nodes
    for (var n = 0; n < 26; n++) {
      var a = Math.random() * Math.PI * 2;
      var b = Math.acos(2 * Math.random() - 1);
      nodes.push({
        x: Math.sin(b) * Math.cos(a),
        y: Math.cos(b),
        z: Math.sin(b) * Math.sin(a),
        s: 1.6 + Math.random() * 2.4,
        hue: Math.random() < 0.4 ? '#cfe08a' : (Math.random() < 0.5 ? '#9fd6c0' : '#e8f0c8'),
        tw: Math.random() * Math.PI * 2
      });
    }

    for (var s2 = 0; s2 < 150; s2++) {
      stars.push({ x: Math.random(), y: Math.random(), a: Math.random() * 0.5 + 0.1, s: Math.random() * 1.1 });
    }

    function resize() {
      var r = cv.getBoundingClientRect();
      w = Math.max(1, r.width);  h = Math.max(1, r.height);
      cv.width  = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cxp = w / 2; cyp = h / 2;
      scale = Math.min(w, h) * 0.275;
    }

    var ry = 0, rx = -0.18, mx = 0, my = 0, t = 0, visible = true;

    cv.addEventListener('mousemove', function (e) {
      var r = cv.getBoundingClientRect();
      mx = (e.clientX - (r.left + r.width / 2)) / r.width;
      my = (e.clientY - (r.top + r.height / 2)) / r.height;
    });
    cv.addEventListener('mouseleave', function () { mx = 0; my = 0; });

    function project(p, sy, cy2, sx, cx2) {
      // rotate Y then X
      var x1 =  p.x * cy2 + p.z * sy;
      var z1 = -p.x * sy  + p.z * cy2;
      var y2 =  p.y * cx2 - z1 * sx;
      var z2 =  p.y * sx  + z1 * cx2;
      var persp = 1 / (2.6 - z2);            // perspective divide
      return { x: cxp + x1 * scale * persp * 2.6, y: cyp + y2 * scale * persp * 2.6, z: z2, p: persp };
    }

    function ring(tilt, radius, sy, cy2, sx, cx2, alpha) {
      ctx.beginPath();
      for (var a2 = 0; a2 <= Math.PI * 2 + 0.05; a2 += 0.05) {
        var p = {
          x: Math.cos(a2) * radius,
          y: Math.sin(a2) * radius * Math.sin(tilt),
          z: Math.sin(a2) * radius * Math.cos(tilt)
        };
        var q = project(p, sy, cy2, sx, cx2);
        if (a2 === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
      }
      ctx.strokeStyle = 'rgba(207,224,138,' + alpha + ')';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    function frame() {
      if (!visible) { requestAnimationFrame(frame); return; }

      t += 0.01;
      ry += REDUCED ? 0 : 0.0028;
      var try_ = ry + mx * 0.5;
      var trx  = rx + my * 0.35;

      var sy = Math.sin(try_), cy2 = Math.cos(try_);
      var sx = Math.sin(trx),  cx2 = Math.cos(trx);

      ctx.clearRect(0, 0, w, h);

      // starfield
      stars.forEach(function (st) {
        ctx.globalAlpha = st.a * (0.5 + 0.5 * Math.sin(t + st.x * 10));
        ctx.fillStyle = '#cfe08a';
        ctx.fillRect(st.x * w, st.y * h, st.s, st.s);
      });
      ctx.globalAlpha = 1;

      // core glow
      var g = ctx.createRadialGradient(cxp, cyp, 0, cxp, cyp, scale * 1.9);
      g.addColorStop(0, 'rgba(168,208,104,.34)');
      g.addColorStop(0.45, 'rgba(96,138,62,.12)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // back half of the orbit rings
      ring(0.42, 1.45, sy, cy2, sx, cx2, 0.1);
      ring(-0.75, 1.62, sy, cy2, sx, cx2, 0.07);

      // shell points, painter-sorted back to front
      var drawn = pts.map(function (p) {
        var q = project(p, sy, cy2, sx, cx2);
        q.s = p.s; q.tw = p.tw; return q;
      }).sort(function (a, b) { return a.z - b.z; });

      drawn.forEach(function (q) {
        var depth = (q.z + 1) / 2;                       // 0 back → 1 front
        var alpha = 0.16 + depth * 0.8;
        var tw = 0.75 + 0.25 * Math.sin(t * 2 + q.tw);
        ctx.globalAlpha = alpha * tw;
        ctx.fillStyle = depth > 0.72 ? '#eef5d8' : '#9ab072';
        ctx.beginPath();
        ctx.arc(q.x, q.y, Math.max(0.35, q.s * depth * 1.45), 0, Math.PI * 2);
        ctx.fill();
      });

      // bright nodes with halos
      nodes.map(function (p) {
        var q = project(p, sy, cy2, sx, cx2);
        q.s = p.s; q.hue = p.hue; q.tw = p.tw; return q;
      }).sort(function (a, b) { return a.z - b.z; })
        .forEach(function (q) {
          var depth = (q.z + 1) / 2;
          var tw = 0.6 + 0.4 * Math.sin(t * 1.6 + q.tw);
          var rad = q.s * depth * tw;

          var hg = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, rad * 7);
          hg.addColorStop(0, q.hue);
          hg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = 0.3 * depth * tw;
          ctx.fillStyle = hg;
          ctx.beginPath(); ctx.arc(q.x, q.y, rad * 7, 0, Math.PI * 2); ctx.fill();

          ctx.globalAlpha = 0.35 + depth * 0.65;
          ctx.fillStyle = q.hue;
          ctx.beginPath(); ctx.arc(q.x, q.y, Math.max(0.6, rad), 0, Math.PI * 2); ctx.fill();
        });

      // front half of the rings
      ctx.globalAlpha = 1;
      ring(0.42, 1.45, sy, cy2, sx, cx2, 0.2);
      ring(-0.75, 1.62, sy, cy2, sx, cx2, 0.13);

      requestAnimationFrame(frame);
    }

    new IntersectionObserver(function (e) {
      visible = e[0].isIntersecting;
    }, { threshold: 0 }).observe(cv);

    window.addEventListener('resize', resize);
    resize();
    requestAnimationFrame(frame);
  }

  /* ----------------------------------------------------------
     BOOT
     ---------------------------------------------------------- */
  function boot() {
    initReveals();
    initParallax();
    initNav();
    initMagnetic();
    initSphere();

    if (REDUCED) {
      $$('[data-count]').forEach(countUp);
      $$('[data-grow]').forEach(function (b) { b.classList.add('is-grown'); });
      $$('[data-bars]').forEach(function (b) { b.classList.add('is-grown'); });
      $$('[data-draw]').forEach(function (p) { p.classList.add('is-drawn'); });
    }

    // hero plays on load rather than on scroll
    requestAnimationFrame(function () {
      $$('.hero [data-reveal], .hero [data-split], .hero [data-reveal-group]').forEach(play);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else { boot(); }
})();
