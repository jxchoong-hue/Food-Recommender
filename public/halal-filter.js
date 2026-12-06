/* ====================================================================
   Halal & Non-Halal Food Filter — shared toggle component.
   Injects a three-option segmented control (All / Halal / Non-Halal) into
   any [data-halal-filter] mount point, styled to match the site's chips.

   The choice is stored globally (window.HalalFilter.value + sessionStorage
   'ff-halal') so every consumer stays in sync:
     - /find wizard: sends the pref with /api/recommend
     - surprise.js roulette: samples only matching dishes
   Pages that don't mount the toggle still read the stored value.
   ==================================================================== */
(function () {
  'use strict';
  if (window.__halalFilterLoaded) return;
  window.__halalFilterLoaded = true;

  function TT(key, fallback) { var v = window.I18N ? window.I18N.t(key) : ''; return (v && v !== key) ? v : fallback; }
  var OPTIONS = [
    { key: 'all', icon: '🌍', label: 'All Food' },
    { key: 'halal', icon: '🕌', label: 'Halal' },
    { key: 'non-halal', icon: '🍷', label: 'Non-Halal' },
  ];

  function stored() {
    try {
      var v = sessionStorage.getItem('ff-halal');
      return OPTIONS.some(function (o) { return o.key === v; }) ? v : 'all';
    } catch (e) { return 'all'; }
  }

  var listeners = [];
  var value = stored();

  function setValue(v, silent) {
    value = OPTIONS.some(function (o) { return o.key === v; }) ? v : 'all';
    try { sessionStorage.setItem('ff-halal', value); } catch (e) {}
    document.querySelectorAll('.halal-option').forEach(function (el) {
      el.classList.toggle('active', el.dataset.key === value);
    });
    if (!silent) listeners.forEach(function (fn) { try { fn(value); } catch (e) {} });
  }

  var CSS = `
  .halal-filter { display: flex; gap: 9px; flex-wrap: wrap; }
  .halal-option {
    padding: 9px 16px; border-radius: 14px; border: 2px solid rgba(59,36,23,.10);
    background: rgba(255,253,249,.85); cursor: pointer; font-size: .93rem; font-weight: 700;
    transition: all .18s; user-select: none; position: relative; color: var(--brown, #3b2417);
    display: inline-flex; align-items: center; gap: 7px; font-family: inherit;
  }
  .halal-option .opt-icon { font-size: 1.1rem; }
  .halal-option:hover { border-color: var(--orange, #f0762b); transform: translateY(-2px);
    box-shadow: 0 4px 14px rgba(59,36,23,.10); }
  .halal-option.active[data-key="halal"] {
    background: linear-gradient(135deg, #1c7c36, #2e9e4f); border-color: #1c7c36; color: #fff;
    box-shadow: 0 6px 16px rgba(28,124,54,.35);
  }
  .halal-option.active[data-key="non-halal"] {
    background: linear-gradient(135deg, #b03a2e, #d9534a); border-color: #b03a2e; color: #fff;
    box-shadow: 0 6px 16px rgba(176,58,46,.35);
  }
  .halal-option.active[data-key="all"] {
    background: linear-gradient(135deg, var(--orange, #f0762b), var(--orange-deep, #d95f16));
    border-color: var(--orange-deep, #d95f16); color: #fff;
    box-shadow: 0 6px 16px rgba(217,95,22,.35);
  }
  .halal-note { font-size: .78rem; color: var(--brown-soft, #5d3d29); margin-top: 8px; }
  .halal-dot { display: inline-block; width: 10px; height: 10px; border-radius: 50%;
    margin-right: 2px; vertical-align: 0; }
  .halal-dot.halal { background: #1c7c36; }
  .halal-dot.non-halal { background: #c0392b; }
  .halal-dot.unverified { background: #b8a88f; }

  /* status badge used on dish cards, details modals and the roulette result */
  .halal-badge {
    display: inline-block; font-size: .74rem; font-weight: 800; border-radius: 999px;
    padding: 2px 10px; margin-right: 4px; letter-spacing: .3px;
    border: 1px solid rgba(59,36,23,.12); background: rgba(255,253,249,.9);
    color: var(--brown-soft, #5d3d29); vertical-align: 1px;
  }
  .halal-badge.halal { background: #e2f4e7; color: #1c7c36; border-color: #b5e8c2; }
  .halal-badge.non-halal { background: #fbe4e2; color: #b03a2e; border-color: #f2c4c0; }
  .halal-badge.unverified { background: #f5efe3; color: #8a7a5f; border-color: #e5dcc8; }`;

  var styleEl = document.createElement('style');
  styleEl.textContent = CSS;
  document.head.appendChild(styleEl);

  function mount(mountEl, options) {
    options = options || {};
    var wrap = document.createElement('div');
    wrap.className = 'halal-filter';
    OPTIONS.forEach(function (o) {
      var chip = document.createElement('div');
      chip.className = 'halal-option' + (o.key === value ? ' active' : '');
      chip.dataset.key = o.key;
      chip.setAttribute('role', 'button');
      chip.setAttribute('aria-pressed', o.key === value ? 'true' : 'false');
      chip.innerHTML = '<span class="opt-icon">' + o.icon + '</span>' + (o.key === 'all' ? TT('halal.all', 'All Food') : o.key === 'halal' ? TT('halal.halal', 'Halal') : TT('halal.nonhalal', 'Non-Halal'));
      chip.onclick = function () {
        setValue(o.key);
        chip.setAttribute('aria-pressed', 'true');
        wrap.querySelectorAll('.halal-option').forEach(function (c) {
          if (c !== chip) c.setAttribute('aria-pressed', 'false');
        });
      };
      wrap.appendChild(chip);
    });
    mountEl.appendChild(wrap);
    if (options.note !== false) {
      var note = document.createElement('div');
      note.className = 'halal-note';
      note.innerHTML = window.I18N
        ? I18N.t('halal.note') + ' <span class="halal-dot unverified"></span>' + I18N.t('halal.unverifiedNote')
        : 'Status is based on known ingredients — not official certification. ' +
          'Halal picks are free of pork &amp; alcohol; <span class="halal-dot unverified"></span> ' +
          ' unverified means the meat source is unknown.';
      mountEl.appendChild(note);
    }
    // refresh labels when the site language changes
    if (window.I18N && !mountEl.dataset.i18nHooked) {
      mountEl.dataset.i18nHooked = '1';
      window.I18N.onChange(function () {
        wrap.querySelectorAll('.halal-option').forEach(function (c) {
          var k = c.dataset.key;
          var label = k === 'all' ? TT('halal.all', 'All Food') : k === 'halal' ? TT('halal.halal', 'Halal') : TT('halal.nonhalal', 'Non-Halal');
          c.innerHTML = '<span class="opt-icon">' + (k === 'all' ? '🌍' : k === 'halal' ? '🕌' : '🍷') + '</span>' + label;
        });
        if (note) {
          note.innerHTML = window.I18N
            ? I18N.t('halal.note') + ' <span class="halal-dot unverified"></span>' + I18N.t('halal.unverifiedNote')
            : note.innerHTML;
        }
      });
    }
  }

  function init() {
    document.querySelectorAll('[data-halal-filter]').forEach(function (el) {
      mount(el, { note: el.getAttribute('data-halal-note') !== 'off' });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.HalalFilter = {
    get value() { return value; },
    set: setValue,
    onChange: function (fn) { listeners.push(fn); },
    // convenience: status meta for a dish object
    status: function (dish) {
      var v = (dish && dish.halal) || 'unverified';
      return {
        halal: { icon: '🟢', label: TT('halal.halal', 'Halal'), cls: 'halal', dot: '#1c7c36' },
        'non-halal': { icon: '🔴', label: TT('halal.nonhalal', 'Non-Halal'), cls: 'non-halal', dot: '#c0392b' },
        unverified: { icon: '⚪', label: TT('halal.unverified', 'Unverified'), cls: 'unverified', dot: '#b8a88f' },
      }[v] || { icon: '⚪', label: 'Unverified', cls: 'unverified' };
    },
  };
})();
