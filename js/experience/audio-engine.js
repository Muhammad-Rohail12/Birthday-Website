/* =========================================================================
   js/experience/audio-engine.js — Safe Music Player & Celebration SFX
   Never autoplays before user interaction. Graceful fallback if file fails.
   ========================================================================= */
(function (global) {
  'use strict';

  var audio = null;
  var ctx = null;
  var volume = 0.75;
  var muted = false;
  var sfxOn = true;
  var playing = false;
  var missing = false;
  var listeners = [];

  function emit() {
    var snap = { playing: playing, volume: volume, muted: muted, sfxOn: sfxOn, missing: missing };
    for (var i = 0; i < listeners.length; i++) listeners[i](snap);
  }

  function ensureCtx() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!ctx && AC) ctx = new AC();
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(function () {});
    } catch (e) { /* ignore */ }
    return ctx;
  }

  function init(musicCfg) {
    musicCfg = musicCfg || {};
    volume = typeof musicCfg.volume === 'number' ? Math.max(0, Math.min(1, musicCfg.volume)) : 0.75;
    var src = (musicCfg.src || '').trim();
    if (!src) {
      missing = true;
      emit();
      return;
    }

    audio = new Audio();
    audio.src = src;
    audio.loop = true;
    audio.preload = 'metadata';
    audio.volume = volume;

    audio.addEventListener('play', function () { playing = true; emit(); });
    audio.addEventListener('pause', function () { playing = false; emit(); });
    audio.addEventListener('error', function () {
      missing = true;
      playing = false;
      emit();
    });
    emit();
  }

  function playMusic() {
    ensureCtx();
    if (!audio || missing) return Promise.resolve(false);
    audio.muted = muted;
    audio.volume = 0;
    return audio.play().then(function () {
      playing = true;
      fadeTo(volume, 700);
      emit();
      return true;
    }).catch(function () {
      playing = false;
      emit();
      return false;
    });
  }

  function pauseMusic() {
    if (!audio) return;
    audio.pause();
    playing = false;
    emit();
  }

  function toggleMusic() {
    if (playing) pauseMusic();
    else playMusic();
  }

  function fadeTo(target, ms) {
    if (!audio) return;
    var startVol = audio.volume;
    var startAt = performance.now();
    function tick(now) {
      var k = Math.min(1, (now - startAt) / ms);
      if (audio) audio.volume = Math.max(0, Math.min(1, startVol + (target - startVol) * k));
      if (k < 1 && playing) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function setVolume(v) {
    volume = Math.max(0, Math.min(1, Number(v)));
    muted = volume === 0;
    if (audio) {
      audio.volume = volume;
      audio.muted = muted;
    }
    emit();
  }

  function toggleMute() {
    muted = !muted;
    if (audio) audio.muted = muted;
    emit();
  }

  function toggleSfx() {
    sfxOn = !sfxOn;
    emit();
    if (sfxOn) sfx('click');
  }

  function tone(c, freq, dur, delay, type, gainPeak) {
    var t0 = c.currentTime + (delay || 0);
    var osc = c.createOscillator();
    var g = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gainPeak || 0.09, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.04);
  }

  function noiseBurst(c, dur, delay, freq, q, gainPeak) {
    var sr = c.sampleRate;
    var len = Math.max(1, Math.floor(sr * dur));
    var buf = c.createBuffer(1, len, sr);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    var src = c.createBufferSource();
    src.buffer = buf;
    var filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq || 1200;
    filter.Q.value = q || 1.2;
    var g = c.createGain();
    var t0 = c.currentTime + (delay || 0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gainPeak || 0.12, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(c.destination);
    src.start(t0);
  }

  function sfx(name) {
    if (!sfxOn) return;
    var c = ensureCtx();
    if (!c) return;
    try {
      if (name === 'click') {
        tone(c, 580, 0.08, 0, 'sine', 0.05);
      } else if (name === 'welcome') {
        // Warm ascending major 9th chime
        [523.25, 659.25, 783.99, 987.77, 1174.66].forEach(function (f, i) {
          tone(c, f, 0.65, i * 0.085, 'triangle', 0.08);
        });
      } else if (name === 'blow') {
        noiseBurst(c, 0.45, 0, 900, 0.8, 0.14);
        tone(c, 440, 0.45, 0.25, 'sine', 0.05);
      } else if (name === 'sparkle') {
        [880, 1108.73, 1318.51, 1760].forEach(function (f, i) {
          tone(c, f, 0.38, i * 0.06, 'sine', 0.06);
        });
      } else if (name === 'giftOpen') {
        noiseBurst(c, 0.14, 0, 1600, 1.5, 0.15);
        [587.33, 739.99, 880, 1174.66].forEach(function (f, i) {
          tone(c, f, 0.72, 0.08 + i * 0.075, 'triangle', 0.085);
        });
      } else if (name === 'flip') {
        noiseBurst(c, 0.12, 0, 2100, 1.1, 0.07);
      } else if (name === 'firework') {
        noiseBurst(c, 0.36, 0, 620, 0.7, 0.13);
        tone(c, 180, 0.25, 0, 'sine', 0.07);
      }
    } catch (e) { /* ignore audio errors gracefully */ }
  }

  global.BDAY_AUDIO = {
    init: init,
    play: playMusic,
    pause: pauseMusic,
    toggle: toggleMusic,
    setVolume: setVolume,
    toggleMute: toggleMute,
    toggleSfx: toggleSfx,
    sfx: sfx,
    onChange: function (fn) { listeners.push(fn); },
    getState: function () { return { playing: playing, volume: volume, muted: muted, sfxOn: sfxOn, missing: missing }; }
  };
})(window);
