/* ====================================================================
   Surprise Me! — random food roulette (shared component).
   Loaded on the landing page; injects its own button, wheel overlay and
   styles, so a host page only needs a mount point and this one script.

   - Wheel: 12 dishes randomly sampled from /api/dishes (the single
     existing dataset — no duplicate database).
   - Labels: Wheel-of-Fortune style — each name follows its segment angle,
     reading outward, sized to fit its wedge, never overlapping.
   - Winner lands under the pointer; the result card shows the dish photo,
     name, description, cuisine/category, and reuses the host page's
     openDishModal() for "View Details".
   - After the spin the page smooth-scrolls the result into view.
   ==================================================================== */
(function () {
  'use strict';
  if (window.__surpriseLoaded) return;
  window.__surpriseLoaded = true;

  var REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // i18n helpers: T(key) from the shared dictionary, TT(key, fallback) safe
  function T(key) { return window.I18N ? window.I18N.t(key) : ''; }
  function TT(key, fallback) { var v = T(key); return v === key ? fallback : v; }

  // ---- palette follows the site (cream/orange/gold/brown) ----
  var SEG_COLORS = ['#fdf6ec', '#f8ead5', '#fffdf9', '#ffd9a8'];
  var INK = '#3b2417';
  var INK_SOFT = '#5d3d29';

  var CSS = `
  /* ---------- trigger ---------- */
  .surprise-cta { display: flex; align-items: center; gap: 18px; flex-wrap: wrap;
    justify-content: center; margin-top: 26px; }
  .surprise-btn {
    font-family: inherit; font-size: 1.02rem; font-weight: 800; color: #fff;
    padding: 14px 30px; border-radius: 999px; border: none; cursor: pointer;
    background: linear-gradient(135deg, var(--gold, #d4a24e), var(--orange, #f0762b) 55%, var(--orange-deep, #d95f16));
    box-shadow: 0 8px 22px rgba(212, 162, 78, .45);
    transition: transform .18s, box-shadow .18s;
    animation: surprisePulse 2.8s ease-in-out infinite;
  }
  .surprise-btn:hover { transform: translateY(-3px) scale(1.04); box-shadow: 0 14px 32px rgba(217, 95, 22, .5); }
  .surprise-btn:disabled { opacity: .6; cursor: wait; transform: none; }
  @keyframes surprisePulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.03); } }
  @media (prefers-reduced-motion: reduce) { .surprise-btn { animation: none; } }
  .surprise-cta .surprise-sub { color: var(--brown-soft, #5d3d29); font-size: .92rem; }

  /* ---------- overlay ---------- */
  .roulette-overlay {
    position: fixed; inset: 0; z-index: 1100; display: flex;
    align-items: center; justify-content: center; padding: 20px;
    background: rgba(59, 36, 23, .55); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
    opacity: 0; visibility: hidden; transition: opacity .25s ease, visibility .25s;
    overflow-y: auto;
  }
  .roulette-overlay.open { opacity: 1; visibility: visible; }
  .roulette-box {
    position: relative; background: rgba(255, 253, 249, .96);
    border-radius: 22px; box-shadow: 0 24px 60px rgba(59,36,23,.22);
    width: min(480px, 100%); max-height: 92vh; overflow-y: auto;
    padding: 28px 24px 26px; text-align: center;
    transform: translateY(26px) scale(.95); transition: transform .25s ease;
  }
  .roulette-overlay.open .roulette-box { transform: none; }
  .roulette-mute, .roulette-close {
    position: absolute; top: 14px; z-index: 3;
    width: 34px; height: 34px; border-radius: 50%; border: none; cursor: pointer;
    background: rgba(255, 253, 249, .92); color: var(--brown-soft, #5d3d29);
    font-size: 1rem; box-shadow: 0 4px 14px rgba(59,36,23,.10);
    transition: background .2s, color .2s;
  }
  .roulette-mute { right: 56px; }
  .roulette-close { right: 14px; font-weight: 700; transition: transform .15s, background .2s, color .2s; }
  .roulette-mute:hover, .roulette-close:hover { background: var(--cream-2, #f8ead5); color: var(--orange-deep, #d95f16); }
  .roulette-close:hover { transform: rotate(90deg); }
  .roulette-title { font-size: 1.35rem; font-weight: 800; padding: 0 84px; }
  .roulette-title em { font-style: normal; color: var(--orange, #f0762b); }
  .roulette-sub { color: var(--brown-soft, #5d3d29); font-size: .92rem; margin-top: 4px; }

  /* ---------- wheel ---------- */
  .wheel-stage { position: relative; width: min(340px, 78vw); margin: 24px auto 14px; }
  .wheel-pointer {
    position: absolute; top: -15px; left: 50%; transform: translateX(-50%); z-index: 5;
    font-size: 2rem; filter: drop-shadow(0 3px 4px rgba(59,36,23,.35));
  }
  .wheel {
    width: 100%; aspect-ratio: 1; border-radius: 50%; position: relative;
    border: 8px solid #fffdf9;
    box-shadow: 0 0 0 4px var(--gold-soft, #e8c583), 0 16px 36px rgba(59, 36, 23, .32);
    will-change: transform;
  }
  .wheel-hub {
    position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
    width: 58px; height: 58px; border-radius: 50%; z-index: 4;
    background: linear-gradient(135deg, var(--orange-2, #ff9a56), var(--orange-deep, #d95f16));
    color: #fff; display: grid; place-items: center; font-size: 1.55rem;
    border: 4px solid #fffdf9; box-shadow: 0 4px 14px rgba(59,36,23,.16);
  }
  .wheel-ticks .tick {
    position: absolute; left: 50%; top: 50%; width: 2px; height: 50%;
    transform-origin: center center;
    background: linear-gradient(180deg, rgba(59,36,23,.22), rgba(59,36,23,0) 60%);
  }

  /* ---------- redesigned labels ----------
     Each label is a small text block centred inside its wedge, rendered as
     completely normal horizontal text: no letter-level transforms, no
     vertical writing, no letter spacing. The block sits inside a
     counter-rotated wrapper (the "upright frame") that the spin loop keeps
     at the wheel's negative rotation — names read normally at every wheel
     angle while the wheel spins as one piece. */
  .wheel-label {
    position: absolute; z-index: 2; margin: 0; padding: 0;
    pointer-events: none; user-select: none;
    transform-origin: center center;
    display: flex; align-items: center; justify-content: center;
    text-align: center; line-height: 1.15;
    font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
    font-weight: 700; letter-spacing: 0;
    color: ${INK};
    text-shadow: 0 1px 0 rgba(255, 253, 249, .55);
    hyphens: none; -webkit-hyphens: none;
    overflow-wrap: normal; word-break: keep-all;
  }
  .wheel-label span {
    display: block; max-width: 100%;
    white-space: normal;                          /* long names wrap to 2–3 lines */
  }
  .wheel-label .upright-frame {
    position: absolute; left: 0; top: 0; width: 100%; height: 100%;
    display: flex; align-items: center; justify-content: center;
    transform-origin: center center;
    will-change: transform;
  }

  /* ---------- result ---------- */
  .surprise-result { animation: pop .4s ease; }
  @keyframes pop { from { transform: scale(.94); opacity: 0; } }
  .sr-badge {
    display: inline-block; font-size: .72rem; font-weight: 800; letter-spacing: 1.6px;
    text-transform: uppercase; color: #fff; border-radius: 999px; padding: 5px 14px;
    background: linear-gradient(120deg, var(--orange, #f0762b), var(--gold, #d4a24e));
    box-shadow: 0 4px 12px rgba(217, 95, 22, .35); margin-bottom: 10px;
  }
  .sr-thumb {
    width: 132px; height: 132px; margin: 6px auto 12px; border-radius: 18px;
    background: var(--cream-2, #f8ead5); display: flex; align-items: center; justify-content: center;
    font-size: 3rem; overflow: hidden; border: 2px solid rgba(59,36,23,.08);
    box-shadow: 0 4px 14px rgba(59,36,23,.10);
  }
  .sr-thumb img { width: 100%; height: 100%; object-fit: cover; }
  .surprise-result h3 { color: var(--orange-deep, #d95f16); font-size: 1.45rem; font-weight: 800; }
  .sr-meta { color: var(--brown-soft, #5d3d29); font-size: .88rem; margin-top: 4px; }
  .sr-desc { color: var(--brown, #3b2417); margin-top: 8px; font-size: .95rem; }
  .sr-actions { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; margin-top: 16px; }
  .sr-btn {
    font-family: inherit; font-size: 1rem; font-weight: 700; padding: 12px 24px;
    border-radius: 999px; cursor: pointer; transition: transform .18s, box-shadow .18s, border-color .18s, color .18s;
  }
  .sr-btn-primary {
    background: linear-gradient(135deg, var(--orange-2, #ff9a56), var(--orange-deep, #d95f16));
    color: #fff; border: none; box-shadow: 0 10px 26px rgba(217, 95, 22, .42);
  }
  .sr-btn-primary:hover { transform: translateY(-3px); box-shadow: 0 16px 34px rgba(217, 95, 22, .5); }
  .sr-btn-secondary {
    background: rgba(255, 253, 249, .7); color: var(--brown-soft, #5d3d29);
    border: 2px solid rgba(59, 36, 23, .14);
  }
  .sr-btn-secondary:hover { border-color: var(--orange, #f0762b); color: var(--orange-deep, #d95f16); transform: translateY(-3px); }

  .confetti {
    position: fixed; z-index: 1200; pointer-events: none; font-size: 1.3rem;
    animation: confettiFly var(--dur, 1.3s) ease-out forwards;
  }
  @keyframes confettiFly {
    0% { transform: translate(0, 0) rotate(0deg); opacity: 1; }
    100% { transform: translate(var(--dx), var(--dy)) rotate(var(--rot)); opacity: 0; }
  }
  @media (max-width: 480px) {
    .roulette-box { padding: 22px 14px 20px; }
    .sr-actions { gap: 10px; }
    .sr-btn { width: 100%; }
  }`;

  var styleEl = document.createElement('style');
  styleEl.textContent = CSS;
  document.head.appendChild(styleEl);

  // ---------------- state ----------------
  var state = {
    dishesCache: null, pool: null, spinning: false,
    muted: (function () { try { return localStorage.getItem('ff-surprise-muted') === '1'; } catch (e) { return false; } })(),
    escHandler: null, modalZFix: null,
  };
  var wheelRotation = 0; // cumulative, consecutive spins keep momentum

  function openDishModal(dish, thumbEl) {
    // host page's existing details system (/find defines openDishModal)
    if (typeof window.openDishModal === 'function') return window.openDishModal(dish, thumbEl);
    // landing host: minimal inline card (reuse photo + dish data)
    return null;
  }

  async function getAllDishes() {
    // halal preference is shared site-wide (halal-filter.js): the roulette
    // must never pick a dish outside the selected category
    var pref = (window.HalalFilter && window.HalalFilter.value) || 'all';
    var cacheKey = 'halal:' + pref;
    if (state.dishesCache && state.dishesCacheKey === cacheKey) return state.dishesCache;
    var url = '/api/dishes' + (pref !== 'all' ? '?halal=' + pref : '');
    const res = await fetch(url);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    state.dishesCache = await res.json();
    state.dishesCacheKey = cacheKey;
    return state.dishesCache;
  }

  // ---------------- sounds (WebAudio, mutable, persisted) ----------------
  var audioCtx = null;
  function getAudioCtx() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }
  function playBlip(freq, when, dur, type, vol) {
    if (state.muted) return;
    try {
      var ctx = getAudioCtx();
      var osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = type; osc.frequency.value = freq;
      g.gain.setValueAtTime(vol, ctx.currentTime + when);
      g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + when + dur);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(ctx.currentTime + when); osc.stop(ctx.currentTime + when + dur);
    } catch (e) { /* audio unavailable — silent */ }
  }
  var playTick = function () { playBlip(880, 0, .05, 'square', .06); };
  var playWin = function () {
    [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
      playBlip(f, i * .09, .32, 'sine', .12);
    });
  };

  // ---------------- wheel construction ----------------
  function sampleDishes(pool, n) {
    n = n || 12;
    var out = [], used = new Set();
    while (out.length < n && used.size < pool.length) {
      var i = Math.floor(Math.random() * pool.length);
      if (used.has(i)) continue;
      used.add(i); out.push(pool[i]);
    }
    return out;
  }

  // Shorten a name for the wheel: keep it readable but wedge-friendly.
  function shorten(name) {
    return String(name)
      .replace(/\s*\([^)]*\)\s*/, ' ')       // drop parentheses ("Laksa (Katong style)")
      .replace(/&/g, 'and')
      .replace(/\s+/g, ' ')
      .trim()
      .split(' ')
      .slice(0, 3)                               // at most three words on a spoke
      .join(' ');
  }

  /* Labels: normal, upright text.
     Each wedge gets one centred text block at the wedge's radial midpoint
     (outside the hub). The block is placed with a static rotation to its
     wedge's mid-angle so it always rides with the wheel; inside it, a
     counter-rotated "upright frame" (kept level by the spin loop) holds the
     actual <span>, so the text itself is never rotated, stretched, or
     vertically stacked — just an ordinary word, wrapped when long. */
  function buildWheel(wheelEl, items) {
    var n = items.length, seg = 360 / n;
    var stops = items.map(function (_, i) {
      return SEG_COLORS[i % SEG_COLORS.length] + ' ' + (i * seg) + 'deg ' + ((i + 1) * seg) + 'deg';
    });
    wheelEl.style.background = 'conic-gradient(' + stops.join(',') + ')';
    // clear previous labels + ticks
    wheelEl.querySelectorAll('.wheel-label, .wheel-ticks').forEach(function (el) { el.remove(); });

    // radial divider ticks (subtle, from hub outward)
    var ticks = document.createElement('div');
    ticks.className = 'wheel-ticks';
    for (var t = 0; t < n; t++) {
      var tick = document.createElement('div');
      tick.className = 'tick';
      tick.style.transform = 'rotate(' + (t * seg) + 'deg)';
      ticks.appendChild(tick);
    }
    wheelEl.appendChild(ticks);

    var R = wheelEl.clientWidth || 300;           // rendered wheel size (px)
    var HUB = 40;                                  // hub radius px (labels start outside)
    var RIM = R / 2 - 8;                           // inner edge of the rim ring
    var MIDR = HUB + (RIM - HUB) * .58;            // text centre radius from wheel centre

    items.forEach(function (d, i) {
      var mid = (i + .5) * seg;                   // wedge mid-angle
      var rad = mid * Math.PI / 180;
      var text = shorten(d.name);
      var words = text.split(' ');

      // label box size: wedge arc width at MIDR, capped, minus edge padding
      var arc = 2 * Math.PI * MIDR / n;
      var boxW = Math.max(48, Math.min(R * .46, arc - 12));
      var boxH = Math.max(26, (RIM - HUB) * .9);

      // font size: fit the longest word to the box width and total text to
      // two wrapped lines; shrink rather than distort or overflow
      var longest = words.reduce(function (a, w) { return Math.max(a, w.length); }, 1);
      var fs = Math.min(13, Math.max(8.5,
        Math.floor(Math.min(boxW / (longest * .58), boxH / (words.length > 3 ? 3.6 : 2.4)))));

      var label = document.createElement('div');
      label.className = 'wheel-label';
      label.style.fontSize = fs.toFixed(1) + 'px';
      label.style.width = boxW.toFixed(1) + 'px';
      label.style.height = boxH.toFixed(1) + 'px';
      label.style.color = (i % SEG_COLORS.length === 0 || i % SEG_COLORS.length === 2) ? INK : INK_SOFT;

      // place the box centre at MIDR along the wedge's mid-angle, rotated
      // onto the wheel so it travels with the wheel
      var cx = 50 + (MIDR / (R / 2)) * 50 * Math.sin(rad);   // % of wheel size
      var cy = 50 - (MIDR / (R / 2)) * 50 * Math.cos(rad);
      label.style.left = (cx - (boxW / R) * 50).toFixed(1) + '%';
      label.style.top = (cy - (boxH / R) * 50).toFixed(1) + '%';
      label.style.transform = 'rotate(' + mid + 'deg)';

      // upright frame: counter-rotates so text stays level as the wheel spins
      var frame = document.createElement('div');
      frame.className = 'upright-frame';
      frame.dataset.mid = mid;
      var span = document.createElement('span');
      span.textContent = text;
      frame.appendChild(span);
      label.appendChild(frame);
      wheelEl.appendChild(label);
    });
  }

  // Keep every label's upright frame level during and after the spin: the
  // frame's rotation is (wedge mid-angle + current wheel rotation), which
  // cancels the wheel's rotation for the text inside it.
  function updateLabelUpright(wheel, rot) {
    wheel.querySelectorAll('.wheel-label .upright-frame').forEach(function (frame) {
      var mid = parseFloat(frame.dataset.mid) || 0;
      var total = (mid + rot) % 360;
      frame.style.transform = 'rotate(' + (-total) + 'deg)';
    });
  }

  // ---------------- the spin ----------------
  function spinWheel(pool) {
    if (state.spinning) return; // one spin at a time
    state.spinning = true;
    var items = sampleDishes(pool);
    var wheel = document.getElementById('rouletteWheel');
    buildWheel(wheel, items);
    var n = items.length, seg = 360 / n;
    var winner = Math.floor(Math.random() * n); // genuine uniform pick
    var duration = REDUCED ? 700 : 4300;
    var start = wheelRotation;
    // land the winner's wedge centre under the pointer, plus in-wedge jitter
    var base = start + (6 + Math.floor(Math.random() * 2)) * 360;
    var align = ((-(winner + .5) * seg - base) % 360 + 360) % 360;
    var jitter = (Math.random() - .5) * 2 * (seg / 2 - 5);
    var final = base + align + jitter;
    var t0 = performance.now();
    var lastTick = Math.floor(start / seg);
    function frame(now) {
      var t = Math.min(1, (now - t0) / duration);
      var eased = 1 - Math.pow(1 - t, 4);         // quartic ease-out decel
      var rot = start + (final - start) * eased;
      wheel.style.transform = 'rotate(' + rot + 'deg)';
      updateLabelUpright(wheel, rot);             // keep names level while spinning
      var tickIdx = Math.floor(rot / seg);
      if (tickIdx !== lastTick && t < 1) { lastTick = tickIdx; playTick(); }
      if (t < 1) return requestAnimationFrame(frame);
      wheelRotation = final;
      state.spinning = false;
      showResult(items[winner]);
    }
    // start with names level for the current (resting) wheel rotation
    updateLabelUpright(wheel, wheelRotation);
    requestAnimationFrame(frame);
  }

  // ---------------- result card ----------------
  function dishEmoji(dish) {
    var cat = dish.categories || [];
    for (var i = 0; i < cat.length; i++) {
      if (window.DISH_EMOJI && window.DISH_EMOJI[cat[i]]) return window.DISH_EMOJI[cat[i]];
    }
    return '🍽️';
  }
  function spiceLabel(spice) {
    if (window.I18N) {
      var map = ['none', 'mild', 'medium', 'hot', 'hot', 'fire'];
      return window.I18N.t('spice.' + (map[spice] || 'none'));
    }
    return spice ? ['None', 'Mild', 'Medium', 'Hot', 'Hot', 'Fire'][Math.min(spice, 5)] : 'None';
  }

  // ---- halal status badge (meta from halal-filter.js when present) ----
  function halalBadge(dish) {
    var h = window.HalalFilter ? window.HalalFilter.status(dish) : null;
    if (!h) return '';
    return `<span class="halal-badge ${h.cls}">${h.icon} ${h.label}</span>`;
  }

  // localized category label
  function catText(c) {
    var map = {
      'Fast Food': 'cat.fastfood', 'Seafood': 'cat.seafood', 'Vegetarian': 'cat.vegetarian',
      'Vegan': 'cat.vegan', 'BBQ / Grill': 'cat.bbq', 'Steakhouse': 'cat.steakhouse',
      'Buffet': 'cat.buffet', 'Fusion': 'cat.fusion', 'Desserts': 'cat.desserts', 'Beverages': 'cat.beverages',
    };
    if (!map[c] || !window.I18N) return c;
    var v = window.I18N.t(map[c]);
    return v === map[c] ? c : v;
  }
  // localized cuisine label (falls back to the raw name)
  function cuisineText(c) {
    return window.I18N && window.I18N.tValue ? window.I18N.tValue('cuisine.', c) : c;
  }

  function showResult(dish) {
    var content = document.getElementById('rouletteContent');
    // localized category line + description (dishes.json has _ms/_zh fields)
    var catLine = (dish.categories || []).length ? ' · ' + dish.categories.map(catText).join(', ') : '';
    var hBadge = halalBadge(dish);
    content.innerHTML = `
      <div class="surprise-result">
        <span class="sr-badge">🎉 ${T('roulette.lucky')}</span>
        <div class="sr-thumb">${dishEmoji(dish)}</div>
        <h3>${dish.name}</h3>
        <div class="sr-meta">${hBadge} ${cuisineText(dish.cuisine)}${catLine} · ${spiceLabel(dish.spice)}</div>
        <div class="sr-desc">${window.I18N ? window.I18N.tDishDesc(dish) : dish.description}</div>
        <div class="sr-actions">
          <button class="sr-btn sr-btn-primary" id="srDetailsBtn">${T('roulette.details')}</button>
          <button class="sr-btn sr-btn-secondary" id="srAgainBtn">${T('roulette.again')}</button>
        </div>
      </div>`;
    var thumb = content.querySelector('.sr-thumb');
    attachPhoto(thumb, dish);

    content.querySelector('#srDetailsBtn').onclick = function () {
      var ok = openDishModal(dish, thumb);
      if (ok === null) fallbackDetails(dish, thumb); // landing page: no host modal
      // the dish modal must sit above the roulette overlay
      var mo = document.getElementById('dishModal');
      if (mo) mo.style.zIndex = '1400';
    };
    content.querySelector('#srAgainBtn').onclick = function () {
      content.innerHTML = '';
      spinWheel(state.pool);
    };
    playWin();
    launchConfetti(thumb);
    // smooth-scroll the fresh result into view once it has rendered
    requestAnimationFrame(function () {
      setTimeout(function () { scrollResultIntoView(content); }, 60);
    });
  }

  // The overlay scrolls internally AND the page may scroll (mobile, long
  // result). Scroll both so the result sits comfortably in view.
  function scrollResultIntoView(content) {
    var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var behavior = reduced ? 'auto' : 'smooth';
    var box = document.getElementById('rouletteBox');
    var target = content.querySelector('.surprise-result');
    if (!target) return;
    // overlay is a flex container: on tall results the card may overflow the
    // box; scroll the box first…
    if (box) {
      var bTop = box.getBoundingClientRect().top;
      var tTop = target.getBoundingClientRect().top;
      if (tTop < bTop || tTop > bTop + box.clientHeight * .6) {
        box.scrollTo({ top: Math.max(0, box.scrollTop + tTop - bTop - 16), behavior: behavior });
      }
    }
    // …then the page: on small screens the overlay box itself can be taller
    // than the viewport, so bring the whole box into frame too.
    var rect = (box || target).getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > innerHeight) {
      window.scrollBy({ top: Math.max(-12, Math.min(12, rect.top - 12)), behavior: behavior });
    }
  }

  // Landing page fallback details: a compact modal styled like the /find one,
  // built only from the existing dish data (no second data source).
  function fallbackDetails(dish, thumbEl) {
    closeModal();
    window.__srModalOpen = true;
    var overlay = document.createElement('div');
    overlay.className = 'roulette-overlay';
    overlay.id = 'dishModal';
    overlay.innerHTML = `
      <div class="roulette-box" style="text-align:left; padding:0; width:min(440px, 100%);">
        <button class="modal-close roulette-close" id="srModalClose" aria-label="${T('modal.close') || 'Close'}" style="position:absolute; top:12px; right:12px; z-index:3; border:none; background:rgba(255,253,249,.92); width:34px; height:34px; border-radius:50%; cursor:pointer; font-size:1rem; font-weight:700; box-shadow:0 4px 14px rgba(59,36,23,.10);">✕</button>
        <div id="srModalMedia" style="height:190px; background:linear-gradient(135deg, #f8ead5, #e8c583); display:grid; place-items:center; overflow:hidden; border-radius:22px 22px 0 0; font-size:3.4rem;">
          ${thumbEl && thumbEl.querySelector('img') ? '' : dishEmoji(dish)}
        </div>
        <div style="padding:22px 26px 28px;">
          <div style="margin-bottom:10px">${halalBadge(dish)}</div>
          <span class="sr-badge">${cuisineText(dish.cuisine)} · ${spiceLabel(dish.spice)}</span>
          <h3 style="color:var(--orange-deep); font-size:1.5rem; margin:10px 0;">${dish.name}</h3>
          <p style="color:var(--brown); font-size:.95rem;">${window.I18N ? window.I18N.tDishDesc(dish) : dish.description}</p>
          <div style="margin-top:12px; font-size:.9rem; color:var(--brown-soft);">
            <b style="color:var(--orange-deep)">${T('modal.taste')}</b> ${(dish.taste || []).map(function (x) { return TT('taste.' + x, x); }).join(', ') || TT('modal.balanced', 'balanced')}
          </div>
          <div style="margin-top:8px; font-size:.9rem; color:var(--brown-soft);">
            <b style="color:var(--orange-deep)">${T('modal.goodFor')}</b> ${(dish.mealTypes || []).map(function (x) { return TT('meal.' + x, x); }).join(', ') || TT('modal.anytime', 'any time')}
          </div>
          ${(dish.allergens || []).length ? '<div style="margin-top:8px; font-size:.9rem; color:var(--brown-soft);"><b style="color:var(--orange-deep)">' + T('modal.contains') + '</b> ' + dish.allergens.join(', ') + '</div>' : ''}
          ${dish.vegetarian ? '<div style="margin-top:8px; font-size:.9rem;">' + T('modal.vegetarian') + '</div>' : ''}
        </div>
      </div>`;
    document.body.appendChild(overlay);
    requestAnimationFrame(function () { overlay.classList.add('open'); });
    // handlers first, so a photo-clone hiccup can never leave the modal unclosable
    overlay.addEventListener('click', function (e) { if (e.target === overlay) closeModal(); });
    overlay.querySelector('#srModalClose').onclick = closeModal;
    // copy the wheel's photo into the modal header
    var img = thumbEl && thumbEl.querySelector('img');
    var header = overlay.querySelector('#srModalMedia');
    if (img && header) {
      var clone = img.cloneNode();
      clone.style.cssText = 'width:100%;height:100%;object-fit:cover;';
      header.innerHTML = ''; header.appendChild(clone);
    }
  }
  function closeModal() {
    var m = document.getElementById('dishModal');
    if (!m) return;
    m.classList.remove('open');
    setTimeout(function () { m.remove(); }, 200);
    window.__srModalOpen = false;
  }

  // ---- dish photo from Wikipedia (same free API + fallback as the site) ----
  var photoCache = new Map();
  async function attachPhoto(thumb, dish) {
    if (!dish.wiki || !thumb) return; // keep emoji fallback
    try {
      var url = photoCache.get(dish.wiki);
      if (!url) {
        var r = await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(dish.wiki));
        if (r.ok) {
          var j = await r.json();
          url = j.thumbnail ? j.thumbnail.source : null;
          photoCache.set(dish.wiki, url);
        }
      }
      if (!url) return;
      var img = new Image();
      img.onload = function () { thumb.innerHTML = ''; thumb.appendChild(img); };
      img.onerror = function () { /* keep emoji fallback */ };
      img.alt = dish.name;
      img.src = url;
    } catch (e) { /* keep emoji fallback */ }
  }

  function launchConfetti(anchor) {
    if (REDUCED) return;
    var emojis = ['🎉', '🎊', '🍜', '🍕', '🍣', '🍛', '🥳', '⭐'];
    var r = anchor.getBoundingClientRect();
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (var i = 0; i < 26; i++) {
      var el = document.createElement('div');
      el.className = 'confetti';
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      el.style.left = cx + 'px'; el.style.top = cy + 'px';
      var ang = Math.random() * Math.PI * 2;
      var dist = 90 + Math.random() * 160;
      el.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
      el.style.setProperty('--dy', (Math.sin(ang) * dist - 80) + 'px');
      el.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
      el.style.setProperty('--dur', (1 + Math.random() * .9) + 's');
      document.body.appendChild(el);
      setTimeout(function (n) { return function () { n.remove(); }; }(el), 2000);
    }
  }

  // ---------------- overlay lifecycle ----------------
  function closeRoulette(overlay) {
    if (state.escHandler) {
      document.removeEventListener('keydown', state.escHandler);
      state.escHandler = null;
    }
    closeModal(); // never leave an orphan details modal behind
    overlay.classList.remove('open');
    // unlock only after the overlay is really gone from the DOM: the
    // getElementById check must not run while the removal is still pending,
    // and it still guards a roulette that was re-opened inside the 250ms
    // window (the fresh overlay keeps the page locked as it should)
    setTimeout(function () {
      overlay.remove();
      if (!document.getElementById('rouletteOverlay')) {
        document.body.style.overflow = '';
      }
    }, 250);
  }

  function buildRouletteOverlay(pool) {
    state.pool = pool;
    wheelRotation = 0; // fresh wheel element each time
    var overlay = document.createElement('div');
    overlay.className = 'roulette-overlay';
    overlay.id = 'rouletteOverlay';
    overlay.innerHTML = `
      <div class="roulette-box" id="rouletteBox">
        <button class="roulette-mute" id="rouletteMute" aria-label="${T('roulette.toggleSound') || 'Toggle sound'}">${state.muted ? '🔇' : '🔊'}</button>
        <button class="roulette-close" id="rouletteClose" aria-label="${T('roulette.close') || 'Close'}">✕</button>
        <div class="roulette-title"><em>${T('roulette.titleA')}</em> 🎡</div>
        <div class="roulette-sub">${T('roulette.sub')}</div>
        <div class="wheel-stage">
          <div class="wheel-pointer">🔻</div>
          <div class="wheel" id="rouletteWheel"></div>
          <div class="wheel-hub">🎰</div>
        </div>
        <div id="rouletteContent"></div>
      </div>`;
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(function () { overlay.classList.add('open'); });
    overlay.querySelector('#rouletteMute').onclick = function () {
      state.muted = !state.muted;
      try { localStorage.setItem('ff-surprise-muted', state.muted ? '1' : '0'); } catch (e) {}
      overlay.querySelector('#rouletteMute').textContent = state.muted ? '🔇' : '🔊';
    };
    // closing mid-spin is blocked so a result is always delivered
    var tryClose = function () { if (!state.spinning) closeRoulette(overlay); };
    overlay.querySelector('#rouletteClose').onclick = tryClose;
    overlay.addEventListener('click', function (e) { if (e.target === overlay) tryClose(); });
    state.escHandler = function (e) {
      if (e.key === 'Escape' && !window.__srModalOpen && !document.getElementById('dishModal')) tryClose();
    };
    document.addEventListener('keydown', state.escHandler);
    // let the open transition land before the wheel starts turning
    setTimeout(function () { spinWheel(pool); }, 350);
  }

  async function openRoulette() {
    // single instance: the landing CTA and the nav trigger both call this —
    // ignore re-entry while a wheel is already open or still fading in
    if (document.getElementById('rouletteOverlay')) return;
    var btn = document.getElementById('surpriseBtn');
    var label = btn ? btn.textContent : null;
    if (btn) { btn.disabled = true; btn.textContent = TT('surprise.picking', '🎲 Picking dishes…'); }
    try {
      var pool = await getAllDishes();
      buildRouletteOverlay(pool);
    } catch (e) {
      // host pages may or may not have an error box — say it in the console
      console.error('Surprise Me: could not load dishes', e);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = label; }
    }
  }

  // ---------------- mount API ----------------
  // Mount point: <div data-surprise-mount> — a button + subtitle is injected.
  function mount(mountEl, options) {
    options = options || {};
    var row = document.createElement('div');
    row.className = 'surprise-cta';
    var subtitle = options.subtitle;
    row.innerHTML = '<button class="surprise-btn" id="surpriseBtn"></button>' +
      (subtitle ? '<span class="surprise-sub"></span>' : '');
    // label text is (re)applied via renderLabels so a language switch
    // updates the CTA the same way the rest of the page re-renders
    function renderLabels() {
      row.querySelector('#surpriseBtn').textContent = TT('surprise.cta', "🎰 I'm Feeling Hungry, Surprise Me!");
      var sub = row.querySelector('.surprise-sub');
      if (sub && subtitle) sub.textContent = TT('surprise.ctaSub', subtitle);
    }
    renderLabels();
    mountEl.appendChild(row);
    row.querySelector('#surpriseBtn').onclick = openRoulette;
    if (window.I18N && !row.dataset.i18nHooked) {
      row.dataset.i18nHooked = '1';
      window.I18N.onChange(renderLabels);
    }
  }

  // auto-mount on any declarative mount point
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-surprise-mount]').forEach(function (el) {
      mount(el, { subtitle: el.getAttribute('data-surprise-subtitle') || null });
    });
  });
  // DOM may already be parsed (script loaded at end of body)
  if (document.readyState !== 'loading') {
    document.querySelectorAll('[data-surprise-mount]').forEach(function (el) {
      mount(el, { subtitle: el.getAttribute('data-surprise-subtitle') || null });
    });
  }

  window.Surprise = { open: openRoulette, mount: mount };
})();
