/* ====================================================================
   FoodFinder background music — shared by landing (/) and wizard (/find).

   "In My Remembrance" by Igor Lisul (guitar soul instrumental), sourced
   from Jamendo via Openverse (public/music/in-my-remembrance.mp3).
   Soft instrumental guitar, CC BY-NC-ND 3.0 — NON-COMMERCIAL, no
   derivatives: fine for this non-commercial prototype, but if the site
   is ever monetised this track must be swapped for a CC BY one.
   Attribution + licence link live in the music control panel.

   Autoplay behaviour: browsers block sound before the user interacts with
   the page, so the player arms itself on load and starts on the FIRST
   eligible user interaction (any click/keydown/touch) — no need to press
   the music button. A user who explicitly paused the music is remembered
   in sessionStorage and never auto-restarted (their "off" choice wins).

   Cross-page continuity: navigation reloads documents, so one Audio element
   cannot persist. The player stores {off, time, volume} in sessionStorage
   on unload and each page resumes from that timestamp — the loop continues
   roughly where it left off, never restarting from zero.
   ==================================================================== */
(function () {
  'use strict';

  var KEY = 'ff_music';
  // state.off = true only when the USER pressed pause (or slid volume to 0):
  // auto-start never overrides that choice.
  var state = { off: false, time: 0, volume: 0.28 };
  try {
    var saved = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (saved && typeof saved === 'object') {
      state.off = !!saved.off;
      state.time = Number(saved.time) || 0;
      state.volume = saved.volume !== undefined
        ? Math.min(1, Math.max(0, Number(saved.volume))) : 0.28;
    }
  } catch (e) { /* fresh session */ }

  var audio = null;

  function persist() {
    if (audio && !audio.paused) { state.time = audio.currentTime; state.off = false; }
    else if (audio && audio.paused && userPaused) state.off = true;
    try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  var userPaused = false; // set when the pause came from the toggle button
  addEventListener('pagehide', persist);
  addEventListener('beforeunload', persist);

  // ---------- floating control (built once, styled per page CSS) ----------
  // track title / artist / licence are attribution facts — kept as-is
  function tOr(key, fallback) { var v = window.I18N ? window.I18N.t(key) : ''; return (v && v !== key) ? v : fallback; }
  var ui = document.createElement('div');
  ui.id = 'ff-music';
  ui.setAttribute('role', 'group');
  ui.setAttribute('aria-label', tOr('music.controls', 'Background music controls'));
  ui.innerHTML =
    '<button id="ff-music-toggle" aria-label="' + tOr('music.pause', 'Pause background music') + '" title="' + tOr('music.title', 'Background music') + '">' +
    '  <span class="ff-music-icon">🎵</span>' +
    '</button>' +
    '<div class="ff-music-panel" id="ff-music-panel">' +
    '  <span class="ff-music-note" title="In My Remembrance — Igor Lisul">🎶 In My Remembrance</span>' +
    '  <input type="range" id="ff-music-volume" min="0" max="100" value="' +
    Math.round(state.volume * 100) + '" aria-label="' + tOr('music.volume', 'Music volume') + '" />' +
    '  <a class="ff-music-credit" href="https://openverse.org/audio/866d6df1-df32-4b25-a715-022da4e6aa29" target="_blank" rel="noopener" ' +
    'title="&quot;In My Remembrance&quot; by Igor Lisul (Jamendo), CC BY-NC-ND 3.0 — source: Openverse">' +
    'Igor Lisul · <span class="ff-music-lic">CC BY-NC-ND 3.0</span></a>' +
    '</div>';
  document.body.appendChild(ui);

  var toggle = document.getElementById('ff-music-toggle');
  var icon = toggle.querySelector('.ff-music-icon');
  var panel = document.getElementById('ff-music-panel');
  var slider = document.getElementById('ff-music-volume');

  function getAudio() {
    if (audio) return audio;
    audio = new Audio('/music/in-my-remembrance.mp3');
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
    toggle.setAttribute('aria-label', on ? tOr('music.pause', 'Pause background music') : tOr('music.play', 'Play background music'));
    toggle.classList.toggle('playing', !!on);
  }

  // Try to start playback; if the browser still blocks it (it can, even
  // after some interactions), stay paused silently — never spam retries.
  function start() {
    var a = getAudio();
    a.volume = state.volume;
    var p = a.play();
    if (p && p.catch) p.catch(function () { paint(); });
    return p;
  }

  toggle.addEventListener('click', function () {
    if (audio && !audio.paused) {
      userPaused = true;          // explicit user choice: remember "off"
      audio.pause();
    } else {
      userPaused = false;         // user changed their mind: allow auto-play again
      // resume where the loop was, not from the top
      start();
    }
    persist();
    paint();
  });

  slider.addEventListener('input', function () {
    state.volume = slider.value / 100;
    if (audio) audio.volume = state.volume;
    // sliding to zero counts as choosing silence; sliding back up re-enables
    userPaused = state.volume === 0;
    persist();
  });

  // show the volume slider on hover / focus / tap
  panel.querySelector('.ff-music-note').addEventListener('click', function () {
    panel.classList.toggle('open');
  });
  ui.addEventListener('mouseenter', function () { panel.classList.add('open'); });
  ui.addEventListener('mouseleave', function () { panel.classList.remove('open'); });

  // ---------- auto-start on the first eligible interaction ----------
  // Any real user gesture unlocks audio. Once armed, the first click,
  // keypress or touch starts the café loop automatically — unless the user
  // had paused it (state.off), in which case their choice is respected and
  // nothing ever auto-plays for the rest of the session.
  function armAutoplay() {
    var started = false;
    var begin = function () {
      if (started) return;
      started = true;
      removeEventListener('pointerdown', begin, true);
      removeEventListener('keydown', begin, true);
      if (state.off) return;           // user opted out earlier this session
      var a = getAudio();
      try { if (state.time && a.duration) a.currentTime = state.time % a.duration; } catch (e) {}
      start();
    };
    // capture phase so we catch interactions before other handlers can
    // stopPropagation, and {passive} keeps scrolling untouched.
    addEventListener('pointerdown', begin, { capture: true, passive: true });
    addEventListener('keydown', begin, { capture: true, passive: true });
    // if some other script already unlocked audio this page (e.g. a video),
    // the armed listeners still work; nothing else to do here.
  }
  armAutoplay();

  paint();
})();
