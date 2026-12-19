/* =========================================================================
   js/experience/fx-engine.js — Fireworks, Confetti, Petals, Stars & Marquee
   GPU-friendly high-DPI canvas effects with reduced-motion & tab pause.
   ========================================================================= */
(function (global) {
  'use strict';

  var TWO_PI = Math.PI * 2;
  var PALETTE = ['#ffd08a', '#ffb25b', '#f25f86', '#ff9ab5', '#fff4e0', '#8ecbff', '#c6b8ff'];
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isMobile = window.innerWidth < 720;

  var starCv, starCtx, fxCv, fxCtx;
  var W = 1, H = 1, dpr = 1;
  var stars = [], petals = [], parts = [], rockets = [], trails = [];
  var hidden = false;
  var rafId = 0, lastT = 0;

  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function resize() {
    W = window.innerWidth || 1;
    H = window.innerHeight || 1;
    isMobile = W < 720;
    dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

    if (starCv) {
      starCv.width = Math.round(W * dpr);
      starCv.height = Math.round(H * dpr);
      starCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedStars();
    }
    if (fxCv) {
      fxCv.width = Math.round(W * dpr);
      fxCv.height = Math.round(H * dpr);
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function seedStars() {
    var count = isMobile ? 55 : 105;
    stars = [];
    for (var i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: rand(0.6, 2.1),
        ph: Math.random() * TWO_PI,
        sp: rand(0.6, 1.8),
        vx: rand(-5, 5),
        vy: rand(-7, -1.5),
        col: Math.random() > 0.72 ? '#ffd08a' : (Math.random() > 0.65 ? '#ff9ab5' : '#fff4e0')
      });
    }
    if (!reduced) {
      var pCount = isMobile ? 10 : 18;
      petals = [];
      for (var j = 0; j < pCount; j++) {
        petals.push(makePetal(true));
      }
    }
  }

  function makePetal(randomY) {
    return {
      x: Math.random() * W,
      y: randomY ? Math.random() * H : -20,
      rx: rand(4, 7.5),
      ry: rand(2.5, 4.5),
      vy: rand(18, 36),
      vx: rand(-14, 14),
      rot: Math.random() * TWO_PI,
      vr: rand(-1.2, 1.2),
      ph: Math.random() * TWO_PI,
      op: rand(0.22, 0.52),
      col: pick(['#ff9ab5', '#f25f86', '#ffd9a8', '#fff0e0'])
    };
  }

  function drawStars(dt, now) {
    if (!starCtx) return;
    starCtx.clearRect(0, 0, W, H);

    // Twinkling stars
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      if (!reduced) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.y < -10) { s.y = H + 10; s.x = Math.random() * W; }
        if (s.x < -10) s.x = W + 10;
        if (s.x > W + 10) s.x = -10;
      }
      var tw = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(now * 0.0018 * s.sp + s.ph));
      starCtx.globalAlpha = tw;
      starCtx.fillStyle = s.col;
      starCtx.beginPath();
      starCtx.arc(s.x, s.y, s.r, 0, TWO_PI);
      starCtx.fill();
    }

    // Falling flower petals
    if (!reduced) {
      for (var j = 0; j < petals.length; j++) {
        var p = petals[j];
        p.ph += dt * 1.4;
        p.x += (p.vx + Math.sin(p.ph) * 18) * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        if (p.y > H + 24) petals[j] = makePetal(false);
        starCtx.save();
        starCtx.translate(p.x, p.y);
        starCtx.rotate(p.rot);
        starCtx.globalAlpha = p.op;
        starCtx.fillStyle = p.col;
        starCtx.beginPath();
        starCtx.ellipse(0, 0, p.rx, p.ry, 0, 0, TWO_PI);
        starCtx.fill();
        starCtx.restore();
      }
    }
    starCtx.globalAlpha = 1;
  }

  function burstConfetti(opts) {
    if (reduced || !fxCtx) return;
    opts = opts || {};
    var count = Math.min(opts.count || (isMobile ? 65 : 110), 160);
    var ox = opts.x != null ? opts.x : W / 2;
    var oy = opts.y != null ? opts.y : H * 0.62;
    var power = opts.power || 1;
    var spread = opts.spread || 1.25;

    for (var i = 0; i < count; i++) {
      var ang = -Math.PI / 2 + rand(-spread, spread);
      var sp = rand(240, 680) * power;
      parts.push({
        kind: 'confetti',
        x: ox + rand(-20, 20),
        y: oy + rand(-10, 10),
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp,
        w: rand(5, 10),
        h: rand(8, 15),
        rot: rand(0, TWO_PI),
        vr: rand(-9, 9),
        phi: rand(0, TWO_PI),
        vphi: rand(4, 9),
        vt: rand(65, 130),
        life: rand(2.4, 4.2),
        age: 0,
        col: pick(PALETTE)
      });
    }
    trimParts();
  }

  function confettiCannons() {
    if (reduced) return;
    var n = isMobile ? 48 : 80;
    burstConfetti({ x: W * 0.08, y: H * 0.88, count: n, power: 1.15, spread: 0.52 });
    burstConfetti({ x: W * 0.92, y: H * 0.88, count: n, power: 1.15, spread: 0.52 });
  }

  function sparkles(x, y, count) {
    if (reduced || !fxCtx) return;
    var n = Math.min(count || 28, 60);
    for (var i = 0; i < n; i++) {
      var a = rand(0, TWO_PI);
      var sp = rand(60, 260);
      parts.push({
        kind: 'spark',
        x: x, y: y,
        px: x, py: y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 40,
        r: rand(1.4, 3.2),
        life: rand(0.45, 0.95),
        age: 0,
        col: pick(['#fff8e0', '#ffd08a', '#ff9ab5', '#ffffff'])
      });
    }
    trimParts();
  }

  function launchFirework(targetX, targetY) {
    if (reduced || !fxCtx) return;
    var tx = targetX != null ? targetX : rand(W * 0.16, W * 0.84);
    var ty = targetY != null ? targetY : rand(H * 0.14, H * 0.42);
    rockets.push({
      x: tx + rand(-80, 80),
      y: H + 12,
      tx: tx,
      ty: ty,
      speed: rand(560, 760),
      col: pick(PALETTE),
      trail: []
    });
  }

  function fireworkShow(count) {
    if (reduced) return;
    var total = count || (isMobile ? 4 : 6);
    for (var i = 0; i < total; i++) {
      (function (idx) {
        setTimeout(function () {
          launchFirework(rand(W * 0.15, W * 0.85), rand(H * 0.14, H * 0.44));
        }, idx * 420);
      })(i);
    }
  }

  function explodeFirework(x, y, baseCol) {
    var count = isMobile ? 42 : 68;
    var accent = pick(PALETTE);
    for (var i = 0; i < count; i++) {
      var a = (i / count) * TWO_PI + rand(-0.08, 0.08);
      var sp = rand(85, 290);
      parts.push({
        kind: 'fw',
        x: x, y: y,
        px: x, py: y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: rand(1.6, 2.8),
        life: rand(0.9, 1.55),
        age: 0,
        col: i % 3 === 0 ? accent : baseCol
      });
    }
    trimParts();
  }

  function trimParts() {
    if (parts.length > 420) parts.splice(0, parts.length - 420);
  }

  function drawFX(dt) {
    if (!fxCtx) return;
    fxCtx.clearRect(0, 0, W, H);

    // Rockets
    for (var r = rockets.length - 1; r >= 0; r--) {
      var rk = rockets[r];
      var dx = rk.tx - rk.x, dy = rk.ty - rk.y;
      var dist = Math.hypot(dx, dy);
      rk.trail.push({ x: rk.x, y: rk.y });
      if (rk.trail.length > 8) rk.trail.shift();

      if (dist < 18) {
        explodeFirework(rk.tx, rk.ty, rk.col);
        rockets.splice(r, 1);
        continue;
      }
      var step = rk.speed * dt;
      rk.x += (dx / dist) * step;
      rk.y += (dy / dist) * step;

      fxCtx.strokeStyle = rk.col;
      fxCtx.lineWidth = 2.2;
      fxCtx.globalAlpha = 0.85;
      fxCtx.beginPath();
      for (var t = 0; t < rk.trail.length; t++) {
        if (t === 0) fxCtx.moveTo(rk.trail[t].x, rk.trail[t].y);
        else fxCtx.lineTo(rk.trail[t].x, rk.trail[t].y);
      }
      fxCtx.stroke();

      fxCtx.fillStyle = '#fff8df';
      fxCtx.beginPath();
      fxCtx.arc(rk.x, rk.y, 2.8, 0, TWO_PI);
      fxCtx.fill();
    }

    // Particles
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.age += dt;
      if (p.age >= p.life || p.y > H + 60) {
        parts.splice(i, 1);
        continue;
      }
      var k = 1 - p.age / p.life;

      if (p.kind === 'confetti') {
        if (p.vy < 0) {
          p.vy += 880 * dt;
          p.vx *= (1 - 0.85 * dt);
        } else {
          p.vy += (p.vt - p.vy) * Math.min(1, 3 * dt);
          p.vx *= (1 - 1.5 * dt);
          p.x += Math.sin(p.phi * 0.65) * 32 * dt;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        p.phi += p.vphi * dt;

        fxCtx.save();
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot);
        fxCtx.scale(1, Math.max(0.12, Math.abs(Math.cos(p.phi))));
        fxCtx.globalAlpha = Math.min(1, k * 1.6);
        fxCtx.fillStyle = p.col;
        fxCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        fxCtx.restore();
      } else if (p.kind === 'fw' || p.kind === 'spark') {
        p.px = p.x; p.py = p.y;
        p.vx *= (1 - 2.2 * dt);
        p.vy *= (1 - 1.8 * dt);
        p.vy += (p.kind === 'fw' ? 210 : 320) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        fxCtx.save();
        fxCtx.globalCompositeOperation = 'lighter';
        fxCtx.globalAlpha = k;
        fxCtx.strokeStyle = p.col;
        fxCtx.lineWidth = p.r;
        fxCtx.lineCap = 'round';
        fxCtx.beginPath();
        fxCtx.moveTo(p.px, p.py);
        fxCtx.lineTo(p.x, p.y);
        fxCtx.stroke();
        fxCtx.restore();
      }
    }

    // Subtle cursor stardust trail
    for (var j = trails.length - 1; j >= 0; j--) {
      var tr = trails[j];
      tr.age += dt;
      if (tr.age >= tr.life) { trails.splice(j, 1); continue; }
      var tk = 1 - tr.age / tr.life;
      tr.y -= 18 * dt;
      fxCtx.save();
      fxCtx.globalCompositeOperation = 'lighter';
      fxCtx.globalAlpha = tk * 0.72;
      fxCtx.fillStyle = tr.col;
      fxCtx.beginPath();
      fxCtx.arc(tr.x, tr.y, tr.r * tk, 0, TWO_PI);
      fxCtx.fill();
      fxCtx.restore();
    }
    fxCtx.globalAlpha = 1;
  }

  function loop(now) {
    if (!lastT) lastT = now;
    var dt = Math.min((now - lastT) / 1000, 0.05);
    lastT = now;
    if (!hidden) {
      drawStars(dt, now);
      drawFX(dt);
    }
    rafId = requestAnimationFrame(loop);
  }

  /* Illuminated Broadway Marquee Name Sign Renderer (Finale Tribute) */
  function startMarquee(canvas, text) {
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var label = String(text || 'BIRTHDAY').toUpperCase().trim();
    if (label.length > 16) label = label.slice(0, 16);

    var cw = 820, ch = 190;
    canvas.width = cw;
    canvas.height = ch;

    var fontSize = label.length > 10 ? 78 : label.length > 7 ? 98 : 116;

    // Sample bulb coordinates along the glyph strokes using an offscreen canvas
    var off = document.createElement('canvas');
    off.width = cw;
    off.height = ch;
    var octx = off.getContext('2d');
    octx.fillStyle = '#fff';
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';
    octx.font = '700 ' + fontSize + 'px "Shrikhand", "Playfair Display", Georgia, serif';
    octx.fillText(label, cw / 2, ch / 2 + 4);

    var data = octx.getImageData(0, 0, cw, ch).data;
    var bulbs = [];
    var step = label.length > 9 ? 11 : 13;
    for (var y = step; y < ch - step; y += step) {
      for (var x = step; x < cw - step; x += step) {
        var alpha = data[(y * cw + x) * 4 + 3];
        if (alpha > 150) {
          bulbs.push({ x: x, y: y, ph: (x * 0.04) + (y * 0.03) });
        }
      }
    }

    function paint(now) {
      if (!hidden) {
        ctx.clearRect(0, 0, cw, ch);

        // Soft glowing rose marquee face backing
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '700 ' + fontSize + 'px "Shrikhand", "Playfair Display", Georgia, serif';
        ctx.shadowColor = 'rgba(242, 95, 134, 0.72)';
        ctx.shadowBlur = 32;
        ctx.fillStyle = '#b9315b';
        ctx.fillText(label, cw / 2, ch / 2 + 4);
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#ff8fab';
        ctx.strokeText(label, cw / 2, ch / 2 + 4);
        ctx.restore();

        // Warm twinkling bulbs inside the letters
        var t = (now || 0) * 0.004;
        for (var i = 0; i < bulbs.length; i++) {
          var b = bulbs[i];
          var glow = reduced ? 0.92 : (0.58 + 0.42 * Math.sin(t + b.ph));
          ctx.fillStyle = 'rgba(255, 224, 150, ' + (glow * 0.34).toFixed(2) + ')';
          ctx.beginPath();
          ctx.arc(b.x, b.y, 5.8, 0, TWO_PI);
          ctx.fill();

          ctx.fillStyle = glow > 0.72 ? '#fffaf0' : '#ffd08a';
          ctx.beginPath();
          ctx.arc(b.x, b.y, 2.7, 0, TWO_PI);
          ctx.fill();
        }
      }
      if (!reduced) requestAnimationFrame(paint);
    }

    // Re-sample once web fonts finish loading
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        octx.clearRect(0, 0, cw, ch);
        octx.font = '700 ' + fontSize + 'px "Shrikhand", "Playfair Display", Georgia, serif';
        octx.fillText(label, cw / 2, ch / 2 + 4);
        var d2 = octx.getImageData(0, 0, cw, ch).data;
        bulbs = [];
        for (var y = step; y < ch - step; y += step) {
          for (var x = step; x < cw - step; x += step) {
            if (d2[(y * cw + x) * 4 + 3] > 150) {
              bulbs.push({ x: x, y: y, ph: (x * 0.04) + (y * 0.03) });
            }
          }
        }
        if (reduced) paint(0);
      });
    }
    paint(0);
  }

  function initCursorTrail() {
    if (reduced || !window.matchMedia || !window.matchMedia('(pointer: fine)').matches) return;
    var lastAt = 0;
    window.addEventListener('pointermove', function (e) {
      var now = performance.now();
      if (now - lastAt < 42) return;
      lastAt = now;
      trails.push({
        x: e.clientX,
        y: e.clientY,
        r: rand(1.6, 3.4),
        age: 0,
        life: rand(0.45, 0.75),
        col: pick(['#ffd08a', '#ff9ab5', '#fff4e0'])
      });
      if (trails.length > 36) trails.shift();
    }, { passive: true });
  }

  function init() {
    starCv = document.getElementById('star-canvas');
    fxCv = document.getElementById('fx-canvas');
    starCtx = starCv && starCv.getContext ? starCv.getContext('2d') : null;
    fxCtx = fxCv && fxCv.getContext ? fxCv.getContext('2d') : null;

    resize();
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', function () {
      hidden = document.hidden;
      document.body.classList.toggle('is-hidden', hidden);
    });

    initCursorTrail();
    if (!rafId) rafId = requestAnimationFrame(loop);
  }

  global.BDAY_FX = {
    init: init,
    confetti: burstConfetti,
    cannons: confettiCannons,
    sparkles: sparkles,
    firework: launchFirework,
    fireworkShow: fireworkShow,
    startMarquee: startMarquee
  };
})(window);
