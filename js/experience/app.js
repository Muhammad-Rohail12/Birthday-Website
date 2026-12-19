/* =========================================================================
   js/experience/app.js — Interactive Birthday Celebration Controller
   Reads everything from window.BDAY_CONFIG (100% backward-compatible).
   ========================================================================= */
(function () {
  'use strict';

  var CFG = window.BDAY_CONFIG || {};
  var CEL = CFG.celebration || {};
  var NAME = (CFG.name || 'Friend').trim();
  var NICK = (CFG.nickname || NAME).trim();
  var FROM = (CFG.from || '').trim();
  var LIGHTS = (CFG.lights || NAME).trim();
  var LOCALE = CFG.locale || 'en-US';
  var CLOCK = CFG.clock || '12h';

  var ICON_MAP = {
    sparkle: '✦',
    heart: '♥',
    star: '★',
    crown: '♛',
    gift: '🎁',
    cake: '🎂',
    music: '♪'
  };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function fmt(str, vars) {
    return String(str || '').replace(/\{(\w+)\}/g, function (_, k) {
      return vars && vars[k] != null ? vars[k] : '';
    });
  }

  function formatTime(d) {
    try {
      return d.toLocaleTimeString(LOCALE, { hour: 'numeric', minute: '2-digit', hour12: CLOCK !== '24h' });
    } catch (e) {
      return d.toLocaleTimeString();
    }
  }

  function formatDate(d) {
    try {
      return d.toLocaleDateString(LOCALE, { month: 'long', day: 'numeric', year: 'numeric' });
    } catch (e) {
      return d.toDateString();
    }
  }

  function parseMessageCards(raw) {
    var text = String(raw || '').replace(/\r/g, '').trim();
    if (!text) return [['Wishing you the very happiest birthday!']];
    var blocks = text.split(/\n\s*\n+/).map(function (b) {
      return b.split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
    }).filter(function (b) { return b.length; });
    return blocks.length ? blocks : [['Wishing you the very happiest birthday!']];
  }

  var toastTimer = 0;
  function showToast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-show'); }, 3200);
  }

  function initVars() {
    return { name: NAME, nickname: NICK, from: FROM, lights: LIGHTS };
  }

  /* =========================================================================
     1. POPULATE DYNAMIC TEXT & PERSONALIZED CONTENT FROM config.js
     ========================================================================= */
  function hydrateContent() {
    var v = initVars();
    document.title = 'Happy Birthday, ' + NAME + ' ✨';

    // Nav brand
    var brand = $('#nav-brand-text');
    if (brand) brand.textContent = NAME + "'s Day";

    // Welcome screen
    var w = CEL.welcome || {};
    setText('#welcome-eyebrow', w.eyebrow || 'A PRIVATE CELEBRATION INVITATION');
    var wTitle = $('#welcome-title');
    if (wTitle) {
      wTitle.innerHTML = '';
      var parts = fmt(w.headline || 'Something magical is waiting for you, {name}', v).split(NAME);
      wTitle.appendChild(document.createTextNode(parts[0] || ''));
      var em = document.createElement('em');
      em.textContent = NAME;
      wTitle.appendChild(em);
      if (parts[1]) wTitle.appendChild(document.createTextNode(parts[1]));
    }
    setText('#welcome-sub', w.subtitle);
    setText('#open-surprise-label', w.button || 'Open Your Birthday Surprise');

    // Hero
    var h = CEL.hero || {};
    setText('#hero-badge', h.badge);
    setText('#hero-word-top', h.headlineTop || 'Happy');
    setText('#hero-word-bottom', h.headlineBottom || 'Birthday!');
    setText('#hero-name', NAME + ' ✨');
    setText('#hero-subtitle', h.subtitle);
    setText('#hero-cta-primary-text', h.primaryCta || 'Celebrate With Me');
    setText('#hero-cta-secondary-text', h.secondaryCta || 'Play Classic Stage Show');

    // Hero portrait or monogram fallback
    var orbInner = $('#hero-orb-inner');
    if (orbInner) {
      orbInner.innerHTML = '';
      if (CFG.portrait) {
        var img = document.createElement('img');
        img.src = CFG.portrait;
        img.alt = NAME;
        img.onerror = function () {
          orbInner.innerHTML = '<span class="hero-orb__monogram">' + NAME.charAt(0).toUpperCase() + '</span>';
        };
        orbInner.appendChild(img);
      } else {
        orbInner.innerHTML = '<span class="hero-orb__monogram">' + NAME.charAt(0).toUpperCase() + '</span>';
      }
    }

    // Cake section text
    var ck = CEL.cake || {};
    setText('#cake-eyebrow', ck.eyebrow);
    setText('#cake-title', ck.title);
    setText('#cake-subtitle', ck.subtitle);
    setText('#btn-make-wish-label', ck.wishButton || 'Make a Wish');
    setText('#btn-mic-wish-label', ck.micButton || 'Blow with Mic');
    setText('#btn-relight-label', ck.relightButton || 'Relight Candles');
    setText('#wish-done-title', ck.wishDoneTitle);
    setText('#wish-done-text', ck.wishDoneText);

    // Wishes section text
    var wi = CEL.wishes || {};
    setText('#wishes-eyebrow', wi.eyebrow);
    setText('#wishes-title', wi.title);
    setText('#wishes-subtitle', wi.subtitle);
    setText('#final-wish-badge', wi.finalWishBadge);
    setText('#final-wish-text', fmt(wi.finalWishText || 'Happy Birthday, {name}!', v));

    // Memories
    var mm = CEL.memories || {};
    setText('#memories-eyebrow', mm.eyebrow);
    setText('#memories-title', mm.title);
    setText('#memories-subtitle', mm.subtitle);

    // Timeline
    var tl = CEL.timeline || {};
    setText('#timeline-eyebrow', tl.eyebrow);
    setText('#timeline-title', tl.title);
    setText('#timeline-subtitle', tl.subtitle);

    // Surprises
    var sp = CEL.surprises || {};
    setText('#surprises-eyebrow', sp.eyebrow);
    setText('#surprises-title', sp.title);
    setText('#surprises-subtitle', sp.subtitle);
    setText('#secret-note-title', sp.secretNoteTitle || 'Just Between Us');
    setText('#secret-note-body', sp.secretNote);
    setText('#envelope-title', sp.envelopeTitle || 'Something Beautiful Is Waiting');
    setText('#envelope-message', sp.envelopeMessage);

    // Gift
    var gf = CEL.gift || {};
    setText('#gift-eyebrow', gf.eyebrow);
    setText('#gift-title', gf.title);
    setText('#gift-subtitle', gf.subtitle);
    setText('#gift-tap-label', gf.tapHint || 'Tap to Open Gift');
    setText('#gift-reopen-label', gf.reopenText || 'Wrap It Again');
    setText('#gift-reveal-badge', gf.revealBadge);
    setText('#gift-reveal-title', gf.revealTitle);
    setText('#gift-reveal-message', gf.revealMessage);
    setText('#gift-reveal-foot', fmt(gf.revealFoot || 'Happy Birthday, {name}', v));

    // Finale
    var fn = CEL.finale || {};
    setText('#finale-eyebrow', fn.eyebrow);
    setText('#finale-title', fmt(fn.title || 'Happy Birthday, {name}!', v));
    setText('#finale-sub', fn.subtitle);
    setText('#btn-fireworks-label', fn.fireworksButton || 'Launch Fireworks');
    setText('#btn-replay-label', fn.replayButton || 'Replay Experience');
    setText('#btn-stage-label', fn.stageButton || 'Classic Stage Show');

    // Reply link (only if configured safely)
    var replyBtn = $('#btn-reply');
    if (replyBtn && CFG.replyLink && /^(https?:|mailto:|sms:|tel:)/i.test(CFG.replyLink.trim())) {
      replyBtn.href = CFG.replyLink.trim();
      replyBtn.textContent = FROM ? ('Write Back to ' + FROM + ' 💌') : 'Write Back 💌';
      replyBtn.hidden = false;
    }

    // Track info
    setText('#track-title', CEL.trackTitle || 'Happy Birthday');
    setText('#track-artist', CEL.trackArtist || 'Celebration Soundtrack');

    // Footer
    var foot = $('#site-footer-text');
    if (foot) {
      foot.textContent = (FROM ? ('Crafted with love by ' + FROM + ' for ' + NAME) : ('Made with warmth for ' + NAME)) +
        ' · ' + formatDate(new Date());
    }
  }

  function setText(sel, val) {
    var el = $(sel);
    if (el && val != null) el.textContent = val;
  }

  /* =========================================================================
     2. FLOATING BALLOONS & HEARTS
     ========================================================================= */
  function buildFloatLayer() {
    var layer = $('#float-layer');
    if (!layer) return;
    var mobile = window.innerWidth < 720;
    var colors = ['balloon--rose', 'balloon--gold', 'balloon--lavender', 'balloon--pearl'];
    var bCount = mobile ? 5 : 9;

    for (var i = 0; i < bCount; i++) {
      var b = document.createElement('i');
      b.className = 'balloon ' + colors[i % colors.length];
      b.style.setProperty('--x', (6 + (i * (88 / bCount)) + (Math.random() * 6 - 3)).toFixed(1) + '%');
      b.style.setProperty('--sz', Math.round(42 + Math.random() * 26) + 'px');
      b.style.setProperty('--dur', (24 + Math.random() * 14).toFixed(1) + 's');
      b.style.setProperty('--delay', (-Math.random() * 26).toFixed(1) + 's');
      b.style.setProperty('--op', (0.2 + Math.random() * 0.22).toFixed(2));
      layer.appendChild(b);
    }

    var hCount = mobile ? 6 : 11;
    var glyphs = ['♥', '✦', '♡', '✧'];
    for (var j = 0; j < hCount; j++) {
      var h = document.createElement('span');
      h.className = 'float-heart';
      h.textContent = glyphs[j % glyphs.length];
      h.style.setProperty('--x', (5 + Math.random() * 90).toFixed(1) + '%');
      h.style.setProperty('--sz', Math.round(12 + Math.random() * 14) + 'px');
      h.style.setProperty('--dur', (14 + Math.random() * 12).toFixed(1) + 's');
      h.style.setProperty('--delay', (-Math.random() * 20).toFixed(1) + 's');
      h.style.setProperty('--op', (0.25 + Math.random() * 0.32).toFixed(2));
      layer.appendChild(h);
    }
  }

  /* =========================================================================
     3. WELCOME GATE & REPLAY
     ========================================================================= */
  function initWelcome() {
    var gate = $('#welcome-gate');
    var nav = $('#navbar');
    var btn = $('#open-surprise-btn');
    if (!gate || !btn) return;

    document.body.classList.add('is-locked');
    if (nav) nav.classList.add('is-pre');

    btn.addEventListener('click', function () {
      window.BDAY_AUDIO.sfx('welcome');
      window.BDAY_AUDIO.play();
      gate.classList.add('is-opening');
      document.body.classList.remove('is-locked');
      if (nav) nav.classList.remove('is-pre');
      setTimeout(function () {
        window.BDAY_FX.cannons();
      }, 260);
      setTimeout(function () {
        gate.setAttribute('hidden', '');
      }, 920);
    });
  }

  function replayExperience() {
    var gate = $('#welcome-gate');
    var nav = $('#navbar');
    relightCandles(true);
    closeGift(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(function () {
      if (gate) {
        gate.removeAttribute('hidden');
        requestAnimationFrame(function () {
          gate.classList.remove('is-opening');
          document.body.classList.add('is-locked');
          if (nav) nav.classList.add('is-pre');
        });
      }
    }, 380);
  }

  /* =========================================================================
     4. STICKY NAVIGATION, SCROLL PROGRESS & ACTIVE SCROLLSPY
     ========================================================================= */
  function initNav() {
    var nav = $('#navbar');
    var bar = $('#scroll-progress');
    var burger = $('#nav-burger');
    var menu = $('#mobile-menu');
    var links = $$('.nav-links a, .mobile-menu a[href^="#"]');
    var sections = ['home', 'wishes', 'memories', 'surprises', 'celebration'].map(function (id) {
      return document.getElementById(id);
    }).filter(Boolean);

    function closeMenu() {
      if (burger) burger.classList.remove('is-open');
      if (menu) menu.classList.remove('is-open');
      if (burger) burger.setAttribute('aria-expanded', 'false');
    }

    if (burger && menu) {
      burger.addEventListener('click', function () {
        var open = menu.classList.toggle('is-open');
        burger.classList.toggle('is-open', open);
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
        window.BDAY_AUDIO.sfx('click');
      });
    }

    links.forEach(function (a) {
      a.addEventListener('click', function (e) {
        var href = a.getAttribute('href');
        if (href && href.charAt(0) === '#') {
          var target = $(href);
          if (target) {
            e.preventDefault();
            closeMenu();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            window.BDAY_AUDIO.sfx('click');
          }
        }
      });
    });

    function onScroll() {
      var y = window.scrollY || 0;
      if (nav) nav.classList.toggle('is-scrolled', y > 28);
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (bar) bar.style.width = Math.min(100, (y / max) * 100).toFixed(2) + '%';

      var activeId = 'home';
      var marker = y + window.innerHeight * 0.34;
      for (var i = 0; i < sections.length; i++) {
        if (sections[i].offsetTop <= marker) activeId = sections[i].id;
      }
      links.forEach(function (a) {
        a.classList.toggle('is-active', a.getAttribute('href') === '#' + activeId);
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* =========================================================================
     5. LIVE COUNTDOWN / CELEBRATION TIMER
     ========================================================================= */
  function initHeroTimer() {
    var labelEl = $('#hero-timer-label');
    var gridEl = $('#hero-timer-grid');
    if (!gridEl) return;

    var raw = (CFG.birthdayDate || '').trim();
    var target = null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
      var p = raw.split('-');
      target = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]), 0, 0, 0);
    }

    function pad(n) { return String(Math.max(0, Math.floor(n))).padStart(2, '0'); }

    function render(a, b, c, d, la, lb, lc, ld) {
      gridEl.innerHTML =
        '<div class="timer-box"><b>' + a + '</b><span>' + la + '</span></div>' +
        '<div class="timer-box"><b>' + b + '</b><span>' + lb + '</span></div>' +
        '<div class="timer-box"><b>' + c + '</b><span>' + lc + '</span></div>' +
        '<div class="timer-box"><b>' + d + '</b><span>' + ld + '</span></div>';
    }

    function tick() {
      var now = new Date();
      if (target && target.getTime() > now.getTime()) {
        var diff = target.getTime() - now.getTime();
        var days = Math.floor(diff / 86400000);
        var hrs = Math.floor((diff % 86400000) / 3600000);
        var mins = Math.floor((diff % 3600000) / 60000);
        var secs = Math.floor((diff % 60000) / 1000);
        if (labelEl) labelEl.textContent = (CEL.hero && CEL.hero.countdownUpcoming) || 'Counting Down to Midnight';
        render(pad(days), pad(hrs), pad(mins), pad(secs), 'Days', 'Hours', 'Mins', 'Secs');
      } else {
        // Celebration live clock for today
        if (labelEl) labelEl.textContent = (CEL.hero && CEL.hero.countdownLabel) || 'Celebrating Every Moment';
        var h24 = now.getHours();
        var m = now.getMinutes();
        var s = now.getSeconds();
        var month = now.toLocaleString(LOCALE, { month: 'short' }).toUpperCase();
        render(pad(now.getDate()), month, pad(h24), pad(m) + ':' + pad(s), 'Day', 'Month', 'Hour', 'Now');
      }
    }
    tick();
    setInterval(tick, 1000);
  }

  /* =========================================================================
     6. INTERACTIVE 3D BIRTHDAY CAKE & CANDLES (with optional Mic Blow)
     ========================================================================= */
  var candleEls = [];
  var wishMade = false;
  var micStream = null;
  var micStop = null;

  function buildCake() {
    var row = $('#candles-row');
    if (!row) return;
    row.innerHTML = '';
    candleEls = [];

    var specs = [];
    if (typeof CFG.age === 'number' && isFinite(CFG.age) && CFG.age > 0) {
      String(Math.round(CFG.age)).split('').forEach(function (d) {
        specs.push({ digit: d });
      });
    } else {
      var n = Math.max(1, Math.min(9, Number(CFG.candles) || 5));
      for (var i = 0; i < n; i++) specs.push({ digit: null });
    }

    specs.forEach(function (spec, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = spec.digit ? 'candle candle--digit' : 'candle';
      btn.setAttribute('aria-label', 'Toggle candle ' + (idx + 1));

      var bodyHtml = spec.digit
        ? '<span class="candle__digit-body"><span>' + spec.digit + '</span></span>'
        : '<span class="candle__stick"></span>';

      btn.innerHTML =
        '<span class="candle__flame" aria-hidden="true"></span>' +
        '<span class="candle__smoke" aria-hidden="true"><i></i><i></i><i></i></span>' +
        '<span class="candle__wick" aria-hidden="true"></span>' +
        bodyHtml;

      btn.addEventListener('click', function () {
        if (btn.classList.contains('is-out')) {
          btn.classList.remove('is-out', 'is-smoking');
          window.BDAY_AUDIO.sfx('click');
          updateCakeStatus();
        } else {
          extinguishCandle(btn, true);
        }
      });

      row.appendChild(btn);
      candleEls.push(btn);
    });

    updateCakeStatus();
  }

  function extinguishCandle(el, checkAll) {
    if (!el || el.classList.contains('is-out')) return;
    el.classList.add('is-out', 'is-smoking');
    var rect = el.getBoundingClientRect();
    window.BDAY_FX.sparkles(rect.left + rect.width / 2, rect.top + 8, 12);
    window.BDAY_AUDIO.sfx('blow');
    if (checkAll) updateCakeStatus();
  }

  function updateCakeStatus() {
    var lit = candleEls.filter(function (c) { return !c.classList.contains('is-out'); }).length;
    var status = $('#cake-status');
    var stage = $('#cake-stage');
    var wishBox = $('#wish-reveal');
    var timeEl = $('#wish-reveal-time');
    var relightBtn = $('#btn-relight');
    var wishBtn = $('#btn-make-wish');

    if (lit === 0 && candleEls.length > 0) {
      if (status) status.textContent = 'All candles blown out · Wish sealed!';
      if (stage) stage.classList.add('is-blown');
      if (!wishMade) {
        wishMade = true;
        if (timeEl) timeEl.textContent = 'Wish made at ' + formatTime(new Date()) + ' · Keep it secret ✨';
        if (wishBox) wishBox.hidden = false;
        window.BDAY_AUDIO.sfx('sparkle');
        window.BDAY_FX.cannons();
        showToast('Make a wish! Confetti for your special moment 🎉');
      }
      if (relightBtn) relightBtn.hidden = false;
      if (wishBtn) wishBtn.hidden = true;
      stopMic();
    } else {
      if (status) status.textContent = lit + ' of ' + candleEls.length + ' candles lit · Tap a flame or press Make a Wish';
      if (stage) stage.classList.remove('is-blown');
      if (relightBtn) relightBtn.hidden = lit === candleEls.length;
      if (wishBtn) wishBtn.hidden = false;
    }
  }

  function blowAllCandles() {
    var lit = candleEls.filter(function (c) { return !c.classList.contains('is-out'); });
    if (!lit.length) return;
    lit.forEach(function (c, i) {
      setTimeout(function () {
        extinguishCandle(c, i === lit.length - 1);
      }, i * 110);
    });
  }

  function relightCandles(silent) {
    wishMade = false;
    stopMic();
    candleEls.forEach(function (c) { c.classList.remove('is-out', 'is-smoking'); });
    var wishBox = $('#wish-reveal');
    if (wishBox) wishBox.hidden = true;
    updateCakeStatus();
    if (!silent) {
      window.BDAY_AUDIO.sfx('sparkle');
      showToast('Candles relit! Make another wish ✨');
    }
  }

  function stopMic() {
    if (micStop) { micStop(); micStop = null; }
    if (micStream) {
      micStream.getTracks().forEach(function (t) { t.stop(); });
      micStream = null;
    }
  }

  function startMicBlow() {
    var btn = $('#btn-mic-wish');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast('Mic not supported here — tap "Make a Wish" instead!');
      return;
    }
    if (micStream) {
      stopMic();
      if (btn) btn.querySelector('span').textContent = (CEL.cake && CEL.cake.micButton) || 'Blow with Mic';
      return;
    }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      micStream = stream;
      var AC = window.AudioContext || window.webkitAudioContext;
      var ac = new AC();
      var src = ac.createMediaStreamSource(stream);
      var analyser = ac.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      var data = new Uint8Array(analyser.frequencyBinCount);
      var active = true;
      var loudFrames = 0;

      if (btn) btn.querySelector('span').textContent = 'Listening… Blow!';
      showToast('Blow gently into your microphone 💨');

      micStop = function () {
        active = false;
        ac.close().catch(function () {});
        if (btn) btn.querySelector('span').textContent = (CEL.cake && CEL.cake.micButton) || 'Blow with Mic';
      };

      function check() {
        if (!active) return;
        analyser.getByteFrequencyData(data);
        var sum = 0;
        for (var i = 0; i < data.length; i++) sum += data[i];
        var avg = sum / data.length;
        if (avg > 42) loudFrames++;
        else loudFrames = Math.max(0, loudFrames - 1);

        if (loudFrames >= 5) {
          blowAllCandles();
          stopMic();
          return;
        }
        requestAnimationFrame(check);
      }
      check();
    }).catch(function () {
      showToast('Mic permission denied — tap "Make a Wish" to blow out candles!');
    });
  }

  function initCake() {
    buildCake();
    var wishBtn = $('#btn-make-wish');
    var micBtn = $('#btn-mic-wish');
    var relightBtn = $('#btn-relight');
    if (wishBtn) wishBtn.addEventListener('click', blowAllCandles);
    if (micBtn) micBtn.addEventListener('click', startMicBlow);
    if (relightBtn) relightBtn.addEventListener('click', function () { relightCandles(false); });
  }

  /* =========================================================================
     7. TYPEWRITER + INTERACTIVE CUE CARD DECK + FULL LETTER + PNG SAVE
     ========================================================================= */
  var cards = [];
  var cardIdx = 0;

  function initTyping() {
    var el = $('#typed-message');
    if (!el) return;
    var lines = (CEL.wishes && Array.isArray(CEL.wishes.typingLines) && CEL.wishes.typingLines.length)
      ? CEL.wishes.typingLines
      : ['Today is more than just a date on the calendar...', 'Happy Birthday, ' + NAME + '!'];
    var li = 0, ci = 0, deleting = false;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) { el.textContent = lines[0]; return; }

    function step() {
      var word = lines[li];
      if (!deleting) {
        ci++;
        el.innerHTML = escapeHtml(word.slice(0, ci)) + '<span class="typing-cursor" aria-hidden="true"></span>';
        if (ci === word.length) {
          deleting = true;
          setTimeout(step, 2400);
          return;
        }
        setTimeout(step, 46);
      } else {
        ci--;
        el.innerHTML = escapeHtml(word.slice(0, ci)) + '<span class="typing-cursor" aria-hidden="true"></span>';
        if (ci === 0) {
          deleting = false;
          li = (li + 1) % lines.length;
          setTimeout(step, 380);
          return;
        }
        setTimeout(step, 24);
      }
    }
    step();
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function initCueDeck() {
    var deck = $('#cue-deck');
    var counter = $('#deck-counter');
    var prevBtn = $('#deck-prev');
    var nextBtn = $('#deck-next');
    if (!deck) return;

    cards = parseMessageCards(CFG.message);
    deck.innerHTML = '';

    var sheets = cards.map(function (lines, idx) {
      var d = document.createElement('div');
      d.className = 'cue-sheet';
      d.setAttribute('role', 'button');
      d.setAttribute('tabindex', '0');
      d.setAttribute('aria-label', 'Cue card ' + (idx + 1) + ' of ' + cards.length);
      lines.forEach(function (l) {
        var p = document.createElement('p');
        p.textContent = l;
        d.appendChild(p);
      });
      d.addEventListener('click', function () { moveCard(1); });
      d.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); moveCard(1); }
      });
      deck.appendChild(d);
      return d;
    });

    function paint() {
      sheets.forEach(function (s, i) {
        var diff = i - cardIdx;
        s.className = 'cue-sheet';
        if (diff === 0) s.classList.add('is-active');
        else if (diff === 1) s.classList.add('is-next');
        else if (diff === 2) s.classList.add('is-after');
        else if (diff < 0) s.classList.add('is-prev');
        else s.classList.add('is-hidden');
      });
      if (counter) counter.textContent = (cardIdx + 1) + ' / ' + cards.length;
    }

    function moveCard(dir) {
      var next = cardIdx + dir;
      if (next >= cards.length) next = 0;
      if (next < 0) next = cards.length - 1;
      cardIdx = next;
      window.BDAY_AUDIO.sfx('flip');
      paint();
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { moveCard(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { moveCard(1); });

    // Touch swipe support for mobile cue card reading
    var touchStartX = null;
    deck.addEventListener('pointerdown', function (e) { touchStartX = e.clientX; });
    deck.addEventListener('pointerup', function (e) {
      if (touchStartX === null) return;
      var dx = e.clientX - touchStartX;
      touchStartX = null;
      if (Math.abs(dx) > 48) moveCard(dx < 0 ? 1 : -1);
    });
    paint();
  }

  function openLetterModal() {
    var modal = $('#letter-modal');
    var heading = $('#letter-heading');
    var dateEl = $('#letter-date');
    var body = $('#letter-body');
    var sign = $('#letter-signoff');
    if (!modal || !body) return;

    if (heading) heading.textContent = 'For ' + NICK;
    if (dateEl) dateEl.textContent = formatDate(new Date()) + ' · ' + formatTime(new Date());
    body.innerHTML = '';
    cards.forEach(function (lines) {
      var p = document.createElement('p');
      p.textContent = lines.join('\n');
      body.appendChild(p);
    });
    if (sign) {
      sign.textContent = FROM ? ('— ' + FROM) : ('— Happy Birthday, ' + NAME + ' ♥');
    }
    openModal(modal);
    window.BDAY_AUDIO.sfx('flip');
  }

  function saveLetterAsImage() {
    var cv = document.createElement('canvas');
    var w = 1080;
    var lines = [];
    cards.forEach(function (blk) {
      blk.forEach(function (l) { lines.push(l); });
      lines.push('');
    });
    var h = Math.max(1100, 320 + lines.length * 46 + 160);
    cv.width = w;
    cv.height = h;
    var ctx = cv.getContext('2d');

    var grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#fffaf0');
    grad.addColorStop(1, '#efdcb9');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(180, 128, 60, 0.35)';
    ctx.lineWidth = 4;
    ctx.strokeRect(42, 42, w - 84, h - 84);

    ctx.fillStyle = '#b8325a';
    ctx.textAlign = 'center';
    ctx.font = '700 58px "Shantell Sans", Georgia, serif';
    ctx.fillText('For ' + NICK, w / 2, 145);

    ctx.fillStyle = '#735a43';
    ctx.font = '400 24px "Courier Prime", monospace';
    ctx.fillText(formatDate(new Date()), w / 2, 198);

    ctx.fillStyle = '#241c1a';
    ctx.font = '600 30px "Shantell Sans", Georgia, serif';
    var y = 285;
    lines.forEach(function (line) {
      if (line) ctx.fillText(line, w / 2, y);
      y += line ? 46 : 26;
    });

    ctx.fillStyle = '#b8325a';
    ctx.font = '700 36px "Shantell Sans", Georgia, serif';
    ctx.fillText(FROM ? ('— ' + FROM) : ('Happy Birthday, ' + NAME + ' ♥'), w / 2, h - 96);

    try {
      var a = document.createElement('a');
      a.download = 'birthday-letter-for-' + NAME.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.png';
      a.href = cv.toDataURL('image/png');
      a.click();
      showToast('Letter saved to your downloads 💌');
    } catch (e) {
      showToast('Could not export image in this browser.');
    }
  }

  /* =========================================================================
     8. MEMORIES GALLERY & LIGHTBOX
     ========================================================================= */
  var galleryPhotos = [];
  var lightboxIdx = 0;

  function initGallery() {
    var grid = $('#gallery-grid');
    if (!grid) return;
    grid.innerHTML = '';

    var list = Array.isArray(CFG.photos) ? CFG.photos : [];
    galleryPhotos = list.map(function (p, idx) {
      if (typeof p === 'string') return { src: p, caption: 'Memory ' + (idx + 1) };
      return { src: p.src, caption: (p.caption || '').trim() || ('Captured Moment ' + (idx + 1)) };
    }).filter(function (p) { return p && p.src; });

    galleryPhotos.forEach(function (photo, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'memory-card reveal';
      btn.style.setProperty('--d', (idx * 0.08).toFixed(2) + 's');
      btn.innerHTML =
        '<img src="' + escapeHtml(photo.src) + '" alt="' + escapeHtml(photo.caption) + '" loading="lazy">' +
        '<div class="memory-card__overlay">' +
          '<div class="memory-card__meta">' +
            '<span class="memory-card__caption">' + escapeHtml(photo.caption) + '</span>' +
            '<span class="memory-card__zoom" aria-hidden="true">⤢</span>' +
          '</div>' +
        '</div>';
      btn.addEventListener('click', function () { openLightbox(idx); });
      grid.appendChild(btn);
    });

    // Customizable empty slots so the user can easily add more photos without inventing fake memories
    var mm = CEL.memories || {};
    if (mm.showPlaceholders !== false) {
      var slots = Number(mm.placeholderCount != null ? mm.placeholderCount : 2);
      for (var s = 0; s < slots; s++) {
        var ph = document.createElement('div');
        ph.className = 'memory-card memory-card--placeholder reveal';
        ph.style.setProperty('--d', ((galleryPhotos.length + s) * 0.08).toFixed(2) + 's');
        ph.innerHTML =
          '<div class="placeholder-inner">' +
            '<div class="placeholder-inner__icon">＋</div>' +
            '<h3>' + escapeHtml(mm.placeholderTitle || 'Future Memory Slot') + '</h3>' +
            '<p>' + escapeHtml(mm.placeholderHint || 'Add your photo in config.js') + '</p>' +
          '</div>';
        grid.appendChild(ph);
      }
    }

    initLightbox();
  }

  function initLightbox() {
    var modal = $('#lightbox-modal');
    var img = $('#lightbox-img');
    var prev = $('#lightbox-prev');
    var next = $('#lightbox-next');
    var zoomBtn = $('#lightbox-zoom');

    if (img) {
      img.addEventListener('click', function () { img.classList.toggle('is-zoomed'); });
    }
    if (zoomBtn && img) {
      zoomBtn.addEventListener('click', function () { img.classList.toggle('is-zoomed'); });
    }
    if (prev) prev.addEventListener('click', function () { stepLightbox(-1); });
    if (next) next.addEventListener('click', function () { stepLightbox(1); });

    var stage = $('.lightbox__stage');
    if (stage) {
      var lx = null;
      stage.addEventListener('pointerdown', function (e) { lx = e.clientX; });
      stage.addEventListener('pointerup', function (e) {
        if (lx === null) return;
        var dx = e.clientX - lx;
        lx = null;
        if (Math.abs(dx) > 54 && img && !img.classList.contains('is-zoomed')) stepLightbox(dx < 0 ? 1 : -1);
      });
    }

    window.addEventListener('keydown', function (e) {
      if (!modal || !modal.classList.contains('is-open')) return;
      if (e.key === 'ArrowRight') stepLightbox(1);
      if (e.key === 'ArrowLeft') stepLightbox(-1);
    });
  }

  function openLightbox(idx) {
    if (!galleryPhotos.length) return;
    lightboxIdx = idx;
    paintLightbox();
    openModal($('#lightbox-modal'));
    window.BDAY_AUDIO.sfx('click');
  }

  function stepLightbox(dir) {
    if (!galleryPhotos.length) return;
    lightboxIdx = (lightboxIdx + dir + galleryPhotos.length) % galleryPhotos.length;
    paintLightbox();
    window.BDAY_AUDIO.sfx('flip');
  }

  function paintLightbox() {
    var item = galleryPhotos[lightboxIdx];
    var img = $('#lightbox-img');
    var cap = $('#lightbox-caption');
    var cnt = $('#lightbox-counter');
    if (img) {
      img.classList.remove('is-zoomed');
      img.src = item.src;
      img.alt = item.caption;
    }
    if (cap) cap.textContent = item.caption;
    if (cnt) cnt.textContent = (lightboxIdx + 1) + ' / ' + galleryPhotos.length;
  }

  /* =========================================================================
     9. BIRTHDAY TIMELINE
     ========================================================================= */
  function initTimeline() {
    var listEl = $('#timeline-list');
    if (!listEl) return;
    var entries = (CEL.timeline && Array.isArray(CEL.timeline.entries)) ? CEL.timeline.entries : [];
    listEl.innerHTML = '';

    entries.forEach(function (item, idx) {
      var art = document.createElement('article');
      art.className = 'timeline-item reveal';
      art.style.setProperty('--d', (idx * 0.1).toFixed(2) + 's');
      art.innerHTML =
        '<div class="timeline-dot" aria-hidden="true">' + (ICON_MAP[item.icon] || '✦') + '</div>' +
        '<div class="timeline-card">' +
          '<div class="timeline-card__meta">' + escapeHtml(item.tag || '') + ' · <span>' + escapeHtml(item.date || '') + '</span></div>' +
          '<h3>' + escapeHtml(item.title || '') + '</h3>' +
          '<p>' + escapeHtml(item.description || '') + '</p>' +
        '</div>';
      listEl.appendChild(art);
    });
  }

  /* =========================================================================
     10. "A LITTLE SURPRISE FOR YOU" — 5 DISTINCT INTERACTIONS
     ========================================================================= */
  function initSurprises() {
    // 1. Open Your Gift -> scrolls to & pops open 3D gift box
    var sGift = $('#surprise-gift');
    if (sGift) {
      sGift.addEventListener('click', function () {
        var sec = $('#gift');
        if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(function () { openGift(); }, 620);
      });
    }

    // 2. A Special Message -> 3D Card Flip
    var sFlip = $('#surprise-flip');
    if (sFlip) {
      var toggleFlip = function () {
        var flipped = sFlip.classList.toggle('is-flipped');
        window.BDAY_AUDIO.sfx('flip');
        if (flipped) {
          var r = sFlip.getBoundingClientRect();
          window.BDAY_FX.sparkles(r.left + r.width / 2, r.top + r.height / 2, 22);
        }
      };
      sFlip.addEventListener('click', toggleFlip);
      sFlip.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleFlip(); }
      });
    }

    // 3. Make a Wish -> Wish Lantern Modal
    var sWish = $('#surprise-wish');
    if (sWish) {
      sWish.addEventListener('click', function () {
        var lantern = $('#lantern-obj');
        if (lantern) lantern.classList.remove('is-released');
        var status = $('#lantern-status');
        if (status) status.textContent = '';
        openModal($('#lantern-modal'));
        window.BDAY_AUDIO.sfx('click');
      });
    }

    var releaseBtn = $('#btn-release-lantern');
    if (releaseBtn) {
      releaseBtn.addEventListener('click', function () {
        var lantern = $('#lantern-obj');
        var input = $('#wish-input');
        var status = $('#lantern-status');
        if (lantern) {
          lantern.classList.remove('is-released');
          void lantern.offsetWidth;
          lantern.classList.add('is-released');
        }
        window.BDAY_AUDIO.sfx('welcome');
        var r = lantern ? lantern.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
        window.BDAY_FX.sparkles(r.left + r.width / 2, r.top + r.height / 2, 34);
        if (status) {
          status.textContent = input && input.value.trim()
            ? 'Your wish has been sent floating to the stars ✨'
            : 'A glowing golden lantern just rose for you ✨';
        }
        if (input) input.value = '';
      });
    }

    // 4. Birthday Memories -> Polaroid Stack Modal
    var sMem = $('#surprise-memories');
    if (sMem) {
      sMem.addEventListener('click', function () {
        var grid = $('#polaroid-grid');
        if (grid) {
          grid.innerHTML = '';
          if (galleryPhotos.length) {
            galleryPhotos.forEach(function (ph, i) {
              var fig = document.createElement('figure');
              fig.className = 'polaroid';
              fig.style.setProperty('--r', (i % 2 === 0 ? -2.6 : 2.6) + 'deg');
              fig.innerHTML = '<img src="' + escapeHtml(ph.src) + '" alt="' + escapeHtml(ph.caption) + '"><figcaption>' + escapeHtml(ph.caption) + '</figcaption>';
              grid.appendChild(fig);
            });
          } else {
            grid.innerHTML = '<p style="color:var(--smoke);text-align:center;">Add photos in config.js to fill your Polaroid album.</p>';
          }
        }
        openModal($('#polaroid-modal'));
        window.BDAY_AUDIO.sfx('flip');
      });
    }

    // 5. Something Beautiful Is Waiting -> Interactive Golden Envelope
    var env = $('#surprise-envelope');
    if (env) {
      var toggleEnv = function () {
        var open = env.classList.toggle('is-open');
        var rev = $('#envelope-revealed');
        if (rev) rev.hidden = !open;
        window.BDAY_AUDIO.sfx(open ? 'sparkle' : 'flip');
        if (open) {
          var r = env.getBoundingClientRect();
          window.BDAY_FX.sparkles(r.left + r.width * 0.25, r.top + r.height * 0.45, 24);
        }
      };
      env.addEventListener('click', toggleEnv);
      env.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleEnv(); }
      });
    }
  }

  /* =========================================================================
     11. INTERACTIVE 3D GIFT BOX
     ========================================================================= */
  var giftOpened = false;

  function openGift() {
    var stage = $('#gift-stage');
    var btn = $('#gift-box-btn');
    var reveal = $('#gift-card-reveal');
    var reopen = $('#btn-gift-reopen');
    var hint = $('#gift-tap-label');
    if (!stage || giftOpened) return;

    giftOpened = true;
    stage.classList.add('is-opened');
    if (btn) btn.classList.add('is-open');
    if (reveal) reveal.hidden = false;
    if (reopen) reopen.hidden = false;
    if (hint) hint.hidden = true;

    window.BDAY_AUDIO.sfx('giftOpen');
    var r = btn ? btn.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
    window.BDAY_FX.confetti({ x: r.left + r.width / 2, y: r.top + r.height / 3, count: 95, power: 1.08 });
    window.BDAY_FX.sparkles(r.left + r.width / 2, r.top + r.height / 3, 36);
    showToast('Surprise unwrapped! ✨');
  }

  function closeGift(silent) {
    var stage = $('#gift-stage');
    var btn = $('#gift-box-btn');
    var reveal = $('#gift-card-reveal');
    var reopen = $('#btn-gift-reopen');
    var hint = $('#gift-tap-label');
    giftOpened = false;
    if (stage) stage.classList.remove('is-opened');
    if (btn) btn.classList.remove('is-open');
    if (reveal) reveal.hidden = true;
    if (reopen) reopen.hidden = true;
    if (hint) hint.hidden = false;
    if (!silent) window.BDAY_AUDIO.sfx('click');
  }

  function initGift() {
    var btn = $('#gift-box-btn');
    var reopen = $('#btn-gift-reopen');
    if (btn) btn.addEventListener('click', openGift);
    if (reopen) reopen.addEventListener('click', function () { closeGift(false); });
  }

  /* =========================================================================
     12. GRAND FINALE MARQUEE, FIREWORKS & SCROLL REVEAL
     ========================================================================= */
  function initFinale() {
    var cv = $('#marquee-canvas');
    if (cv) window.BDAY_FX.startMarquee(cv, LIGHTS);

    var fwBtn = $('#btn-fireworks');
    if (fwBtn) {
      fwBtn.addEventListener('click', function () {
        window.BDAY_AUDIO.sfx('firework');
        window.BDAY_FX.fireworkShow(6);
        window.BDAY_FX.cannons();
      });
    }

    var replayBtn = $('#btn-replay');
    if (replayBtn) replayBtn.addEventListener('click', replayExperience);

    var heroCelebrate = $('#hero-cta-primary');
    if (heroCelebrate) {
      heroCelebrate.addEventListener('click', function () {
        window.BDAY_AUDIO.sfx('sparkle');
        window.BDAY_FX.cannons();
        var cake = $('#cake');
        if (cake) cake.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    // Trigger grand finale fireworks once when scrolled into view
    var finaleSec = $('#celebration');
    var fired = false;
    if (finaleSec && 'IntersectionObserver' in window) {
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !fired) {
            fired = true;
            window.BDAY_FX.fireworkShow(5);
            window.BDAY_FX.cannons();
            window.BDAY_AUDIO.sfx('firework');
          }
        });
      }, { threshold: 0.35 });
      obs.observe(finaleSec);
    }
  }

  function initScrollReveal() {
    var items = $$('.reveal, .reveal-scale');
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { obs.observe(el); });
  }

  /* =========================================================================
     13. FLOATING MUSIC PLAYER UI
     ========================================================================= */
  function initMusicUI() {
    var dock = $('#music-dock');
    var pill = $('#music-pill');
    var playBtn = $('#music-play-btn');
    var muteBtn = $('#music-mute-btn');
    var slider = $('#music-volume');
    var sfxBtn = $('#sfx-switch');
    var note = $('#music-note-msg');
    var pillLabel = $('#music-pill-label');

    window.BDAY_AUDIO.init(CFG.music || {});

    if (pill && dock) {
      pill.addEventListener('click', function () {
        dock.classList.toggle('is-expanded');
      });
    }
    if (playBtn) playBtn.addEventListener('click', function () { window.BDAY_AUDIO.toggle(); });
    if (muteBtn) muteBtn.addEventListener('click', function () { window.BDAY_AUDIO.toggleMute(); });
    if (slider) {
      slider.addEventListener('input', function () { window.BDAY_AUDIO.setVolume(slider.value); });
    }
    if (sfxBtn) sfxBtn.addEventListener('click', function () { window.BDAY_AUDIO.toggleSfx(); });

    window.BDAY_AUDIO.onChange(function (st) {
      if (dock) dock.classList.toggle('is-playing', st.playing);
      if (playBtn) playBtn.textContent = st.playing ? '❚❚' : '▶';
      if (playBtn) playBtn.setAttribute('aria-label', st.playing ? 'Pause music' : 'Play music');
      if (muteBtn) muteBtn.textContent = st.muted || st.volume === 0 ? '🔇' : '🔊';
      if (slider) slider.value = st.muted ? 0 : st.volume;
      if (pillLabel) pillLabel.textContent = st.missing ? 'No Audio' : (st.playing ? 'Playing' : 'Music');
      if (sfxBtn) {
        sfxBtn.classList.toggle('is-on', st.sfxOn);
        sfxBtn.textContent = st.sfxOn ? 'SFX ON' : 'SFX OFF';
      }
      if (note) {
        note.hidden = !st.missing;
        note.textContent = 'Audio file unavailable — add an MP3 in config.js (music.src).';
      }
    });
  }

  /* =========================================================================
     14. MODALS HELPERS
     ========================================================================= */
  function openModal(modal) {
    if (!modal) return;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    var closeBtn = modal.querySelector('.modal__close');
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
  }

  function initModals() {
    $$('.modal').forEach(function (modal) {
      var closeBtn = modal.querySelector('.modal__close');
      if (closeBtn) closeBtn.addEventListener('click', function () { closeModal(modal); });
      modal.addEventListener('click', function (e) {
        if (e.target === modal) closeModal(modal);
      });
    });

    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        $$('.modal.is-open').forEach(closeModal);
      }
    });

    var readAllBtn = $('#btn-read-letter');
    if (readAllBtn) readAllBtn.addEventListener('click', openLetterModal);
    var saveBtn = $('#btn-save-letter');
    if (saveBtn) saveBtn.addEventListener('click', saveLetterAsImage);
    var saveBtnModal = $('#btn-save-letter-modal');
    if (saveBtnModal) saveBtnModal.addEventListener('click', saveLetterAsImage);
  }

  /* =========================================================================
     BOOT
     ========================================================================= */
  document.addEventListener('DOMContentLoaded', function () {
    hydrateContent();
    window.BDAY_FX.init();
    buildFloatLayer();
    initWelcome();
    initNav();
    initHeroTimer();
    initCake();
    initTyping();
    initCueDeck();
    initGallery();
    initTimeline();
    initSurprises();
    initGift();
    initFinale();
    initMusicUI();
    initModals();
    initScrollReveal();
  });
})();
