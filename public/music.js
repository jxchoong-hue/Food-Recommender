/* ====================================================================
   FoodFinder background music — shared by landing (/) and wizard (/find).

   An original cozy lo-fi café loop (public/music/cafe-loop.wav), synthesized
   for this project: royalty-free by construction, no external URLs.

   Cross-page continuity: page navigation reloads documents, so one Audio
   element cannot persist. Instead the player stores {playing, time, volume}
   in sessionStorage on unload and each page resumes from that timestamp —
   the loop restarts within a couple of seconds of where it left off.

   Autoplay policy: music NEVER autoplays on load. It starts only from the
   play button, or from the first user interaction IF the user had music
   playing on the previous page (their intent was already expressed).
   ==================================================================== */
(function () {
  'use strict';

  var KEY = 'ff_music';
  var state = { playing: false, time: 0, volume: 0.35 };
  try {
    var saved = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (saved && typeof saved === 'object') {
      state.playing = !!saved.playing;
      state.time = Number(saved.time) || 0;
      state.volume = Math.min(1, Math.max(0, Number(saved.volume) || 0.35));
    }
  } catch (e) { /* fresh session */ }

  var audio = null;

  function persist() {
    if (audio && !audio.paused) { state.playing = true; state.time = audio.currentTime; }
    else state.playing = false;
    try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  // capture the exact loop position whenever the page is torn down
  addEventListener('pagehide', persist);
  addEventListener('beforeunload', persist);

  // ---------- floating control (built once, styled per page CSS) ----------
  var ui = document.createElement('div');
  ui.id = 'ff-music';
  ui.setAttribute('role', 'group');
  ui.setAttribute('aria-label', 'Background music controls');
  ui.innerHTML =
    '<button id="ff-music-toggle" aria-label="Play background music" title="Café music">' +
    '  <span class="ff-music-icon">🎵</span>' +
    '</button>' +
    '<div class="ff-music-panel" id="ff-music-panel">' +
    '  <span class="ff-music-note">☕ Café Music</span>' +
    '  <input type="range" id="ff-music-volume" min="0" max="100" value="' +
    Math.round(state.volume * 100) + '" aria-label="Music volume" />' +
    '</div>';
  document.body.appendChild(ui);

  var toggle = document.getElementById('ff-music-toggle');
  var icon = toggle.querySelector('.ff-music-icon');
  var panel = document.getElementById('ff-music-panel');
  var slider = document.getElementById('ff-music-volume');

  function getAudio() {
    if (audio) return audio;
    audio = new Audio('/music/cafe-loop.wav');
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = state.volume;
    audio.addEventListener('play', paint);
    audio.addEventListener('pause', paint);
    return audio;
  }

  function paint() {
    var on = audio && !audio.paused;
    icon.textContent = on ? '🔊' : '🎵';
    toggle.setAttribute('aria-label', on ? 'Pause background music' : 'Play background music');
    toggle.classList.toggle('playing', !!on);
    panel.classList.toggle('open', false); // close volume panel after toggling
  }

  function start() {
    var a = getAudio();
    a.volume = state.volume;
    var p = a.play();
    if (p && p.catch) p.catch(function () { paint(); }); // autoplay blocked: stay paused
  }

  toggle.addEventListener('click', function () {
    persist(); // freeze position before any transition
    if (audio && !audio.paused) { audio.pause(); state.playing = false; persist(); }
    else { start(); }
    paint();
  });

  slider.addEventListener('input', function () {
    state.volume = slider.value / 100;
    if (audio) audio.volume = state.volume;
    persist();
  });

  // show the volume slider on hover / focus / tap (touch users: tap toggle
  // twice would pause, so the panel toggles via long-press-free hover + a
  // dedicated tap zone on the note label)
  panel.querySelector('.ff-music-note').addEventListener('click', function () {
    panel.classList.toggle('open');
  });
  ui.addEventListener('mouseenter', function () { panel.classList.add('open'); });
  ui.addEventListener('mouseleave', function () { panel.classList.remove('open'); });

  // ---------- restore previous session's intent ----------
  if (state.playing) {
    // Resume only after the first user interaction: browsers block autoplay
    // and we never force music on a fresh visit.
    var armed = function () {
      removeEventListener('pointerdown', armed);
      removeEventListener('keydown', armed);
      if (!state.playing) return; // user paused before interacting
      var a = getAudio();
      try { a.currentTime = state.time % a.duration; } catch (e) {}
      start();
    };
    addEventListener('pointerdown', armed, { once: false });
    addEventListener('keydown', armed, { once: false });
    // show a "tap to continue" hint state until playback actually starts
    icon.textContent = '🎵';
  }

  paint();
})();
