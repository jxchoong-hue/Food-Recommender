/* ====================================================================
   FoodFinder ambient effects — shared by landing (/) and wizard (/find).
   Interactive cursor + physics-driven floating food emojis that react to
   the pointer: attract, repel, spin on collision, occasionally chase.

   Lightweight by design: one rAF loop, transform-only updates, ~16 emoji
   DOM nodes, all interaction skipped on touch devices and when the user
   prefers reduced motion.
   ==================================================================== */
(function () {
  'use strict';

  var FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- floating food emojis (all pages) ----------
  // Each emoji is a physics particle: slow rise + sway, plus cursor forces.
  var EMOJIS = ['🍕', '🍔', '🍜', '🍣', '🍩', '🍟', '🥐', '🍓', '🥑', '🍰', '🍙', '🧋', '🍋', '🌶️', '🦐', '🥟'];
  var emojiBox = document.getElementById('particles');
  var particles = [];
  var pointer = { x: innerWidth / 2, y: innerHeight / 2, active: false, speed: 0 };
  var lastPointer = { x: innerWidth / 2, y: innerHeight / 2, t: performance.now() };

  var EMOJI_COUNT = REDUCED ? 0 : 9; // deliberately sparse — a few decorations, not a crowd

  function rand(a, b) { return a + Math.random() * (b - a); }

  function makeEmoji(i) {
    var el = document.createElement('span');
    el.className = 'particle fx-live';
    el.textContent = EMOJIS[i % EMOJIS.length];
    el.style.left = '0px';
    el.style.top = '0px';
    el.style.fontSize = rand(0.85, 1.5).toFixed(2) + 'rem';
    el.style.willChange = 'transform';
    emojiBox.appendChild(el);
    return {
      el: el,
      x: rand(30, Math.max(60, innerWidth - 30)), // current position, px
      y: rand(30, Math.max(60, innerHeight - 30)),
      // wander: each emoji picks a random target heading and eases toward it,
      // then re-picks occasionally — movement goes in ANY direction, not just up
      heading: rand(0, Math.PI * 2),          // current direction, radians
      targetHeading: rand(0, Math.PI * 2),    // direction it is steering to
      speed: rand(0.015, 0.05),               // per-emoji floating speed
      nextTurn: rand(2000, 7000),             // ms until next direction change
      sway: rand(0.25, 0.6),                  // sway amount
      swayPhase: rand(0, Math.PI * 2),
      swaySpeed: rand(0.12, 0.35),
      scale: 1,
      targetScale: 1,
      // "chase" state: emoji trails the cursor lazily for a while
      chase: 0,
      size: rand(14, 24),                    // px, used for hit tests
    };
  }

  if (emojiBox) {
    for (var i = 0; i < EMOJI_COUNT; i++) particles.push(makeEmoji(i));
  }

  // sparkle burst — tiny elements removed after their animation
  function sparkle(x, y, count) {
    if (REDUCED) return;
    for (var s = 0; s < count; s++) {
      var sp = document.createElement('span');
      sp.className = 'fx-sparkle';
      sp.textContent = '✨';
      sp.style.left = x + 'px';
      sp.style.top = y + 'px';
      var ang = rand(0, Math.PI * 2), dist = rand(10, 24);
      sp.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
      sp.style.setProperty('--dy', Math.sin(ang) * dist + 'px');
      sp.style.animationDuration = rand(1, 1.6) + 's';
      emojiBox.appendChild(sp);
      setTimeout(function (node) { return function () { node.remove(); }; }(sp), 1700);
    }
  }

  // ---------- pointer tracking ----------
  if (FINE) {
    addEventListener('mousemove', function (e) {
      pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true;
      var now = performance.now();
      var dt = Math.max(16, now - lastPointer.t);
      pointer.speed = Math.hypot(e.clientX - lastPointer.x, e.clientY - lastPointer.y) / dt;
      lastPointer.x = e.clientX; lastPointer.y = e.clientY; lastPointer.t = now;
    }, { passive: true });
    addEventListener('mouseleave', function () { pointer.active = false; });

    // click: food-emoji burst around the cursor (background clicks only)
    addEventListener('click', function (e) {
      if (e.target.closest('a, button, input, select, label, .chip, .cat-card, .nav, .modal')) return;
      if (REDUCED) return;
      sparkle(e.clientX, e.clientY, 4);
      var burst = ['🌟', '✨', '🍋', '🍓'];
      for (var b = 0; b < 3; b++) {
        var el = document.createElement('span');
        el.className = 'fx-sparkle';
        el.textContent = burst[b % burst.length];
        el.style.left = e.clientX + 'px';
        el.style.top = e.clientY + 'px';
        var ang = rand(0, Math.PI * 2), dist = rand(14, 34);
        el.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
        el.style.setProperty('--dy', Math.sin(ang) * dist + 'px');
        el.style.animationDuration = rand(1.2, 1.9) + 's';
        el.style.fontSize = rand(0.8, 1.2) + 'rem';
        emojiBox.appendChild(el);
        setTimeout(function (node) { return function () { node.remove(); }; }(el), 2000);
      }
    }, { passive: true });
  }

  // ---------- one shared rAF loop ----------
  // Boundary margin: emojis stay at least this far inside the viewport.
  var EDGE = 40;

  // Smoothly rotate a heading angle toward a target (shortest way around)
  function turnToward(heading, target, rate) {
    var diff = (target - heading + Math.PI * 3) % (Math.PI * 2) - Math.PI;
    return heading + diff * rate;
  }

  function tick(now) {
    var maxY = innerHeight - EDGE, maxX = innerWidth - EDGE;
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];

      // occasionally pick a new random direction to steer into
      if (now >= p.nextTurn) {
        p.targetHeading = rand(0, Math.PI * 2);
        p.nextTurn = now + rand(2500, 8000);
      }
      // edge-aware steering: if near an edge, bias the target heading to
      // point back inward, then ease toward it (no abrupt reversals)
      if (p.x < EDGE + 90) p.targetHeading = 0;               // head right
      else if (p.x > maxX - 90) p.targetHeading = Math.PI;    // head left
      else if (p.y < EDGE + 90) p.targetHeading = Math.PI / 2;      // head down
      else if (p.y > maxY - 90) p.targetHeading = -Math.PI / 2;     // head up

      // base drift: wander at per-emoji speed, gentle sway, upright always
      p.heading = turnToward(p.heading, p.targetHeading, 0.012);
      p.swayPhase += 0.016 * p.swaySpeed;
      p.x += Math.cos(p.heading) * p.speed + Math.sin(p.swayPhase) * 0.12 * p.sway;
      p.y += Math.sin(p.heading) * p.speed;

      if (pointer.active && !REDUCED) {
        var dx = pointer.x - p.x, dy = pointer.y - p.y;
        var dist = Math.hypot(dx, dy) || 1;
        var hitR = p.size + 20; // collision: cursor inside emoji

        // A. attraction band — emojis drift gently toward the cursor
        if (dist < 190 && dist > hitR) {
          var pull = 0.006 * (1 - dist / 190);
          p.x += dx / dist * pull * 60;
          p.y += dy / dist * pull * 60;
          p.targetScale = 1.1;
        }
        // B. very close / collision — ease away calmly with a soft bob
        else if (dist <= hitR) {
          var push = 0.55 + Math.min(0.5, pointer.speed * 4);
          p.x -= dx / dist * push;
          p.y -= dy / dist * push;
          if (Math.random() < 0.15) sparkle(p.x, p.y, 1);
          p.targetScale = 1.18;
        }
        // C. rarely, one trails the cursor lazily for ~2.5s
        if (p.chase > 0) {
          p.chase -= 16;
          p.x += dx / dist * 0.35;                          // gradual, lagging follow
          p.y += dy / dist * 0.35;
          p.targetScale = 1.15;
        } else if (dist < 300 && dist > 190 && Math.random() < 0.00012) {
          p.chase = 2500;
        }
        if (dist > 240 && p.chase <= 0) p.targetScale = 1;
      }

      // soft containment: never teleport, never leave the viewport
      if (p.x < EDGE) { p.x += (EDGE - p.x) * 0.04; }
      else if (p.x > maxX) { p.x -= (p.x - maxX) * 0.04; }
      if (p.y < EDGE) { p.y += (EDGE - p.y) * 0.04; }
      else if (p.y > maxY) { p.y -= (p.y - maxY) * 0.04; }

      p.scale += (p.targetScale - p.scale) * 0.06;
      p.el.style.transform =
        'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px) ' +
        'scale(' + p.scale.toFixed(2) + ')';
    }
    requestAnimationFrame(tick);
  }
  if (particles.length) requestAnimationFrame(tick);

  // keep particles inside when the window is resized
  addEventListener('resize', function () {
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.x = Math.min(Math.max(p.x, EDGE), Math.max(EDGE, innerWidth - EDGE));
      p.y = Math.min(Math.max(p.y, EDGE), Math.max(EDGE, innerHeight - EDGE));
    }
  }, { passive: true });

  // ---------- interactive cursor (fine pointers only) ----------
  if (FINE && !REDUCED) {
    var dot = document.getElementById('cursorGlow');
    if (dot) {
      // upgrade the plain glow into dot + trailing ring
      dot.innerHTML = '';
      dot.className = 'cursor-glow fx-cursor';
      var ring = document.createElement('div');
      ring.className = 'fx-cursor-ring';
      dot.appendChild(ring);

      var gx = innerWidth / 2, gy = innerHeight / 2;
      var rx = gx, ry = gy;
      var hoverTarget = null;

      // cursor expands over interactive elements
      addEventListener('mouseover', function (e) {
        hoverTarget = e.target.closest('a, button, .chip, .cat-card, .resto-card, .promo-card, .dish, input[type="range"]');
        dot.classList.toggle('fx-hover', !!hoverTarget);
      }, { passive: true });

      // click ripple
      addEventListener('mousedown', function () { dot.classList.add('fx-down'); });
      addEventListener('mouseup', function () { dot.classList.remove('fx-down'); });

      (function cursorLoop() {
        gx += (pointer.x - gx) * 0.22; // dot follows at a relaxed pace
        gy += (pointer.y - gy) * 0.22;
        rx += (pointer.x - rx) * 0.08; // ring trails further behind
        ry += (pointer.y - ry) * 0.08;
        dot.style.left = gx.toFixed(1) + 'px';
        dot.style.top = gy.toFixed(1) + 'px';
        ring.style.left = (rx - gx).toFixed(1) + 'px';
        ring.style.top = (ry - gy).toFixed(1) + 'px';
        ring.style.transform = 'translate(-50%,-50%)';
        requestAnimationFrame(cursorLoop);
      })();
    }

    // cards tilt toward the cursor while hovered
    var TILT_SEL = '.resto-card, .promo-card, .cat-card, .dish';
    document.querySelectorAll(TILT_SEL).forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        if (REDUCED) return;
        var r = card.getBoundingClientRect();
        var dx = (e.clientX - r.left) / r.width - 0.5;
        var dy = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--tilt-x', (dy * -3.5).toFixed(2) + 'deg');
        card.style.setProperty('--tilt-y', (dx * 3.5).toFixed(2) + 'deg');
      }, { passive: true });
      card.addEventListener('mouseleave', function () {
        card.style.setProperty('--tilt-x', '0deg');
        card.style.setProperty('--tilt-y', '0deg');
      }, { passive: true });
    });
  }

  // hover bounce for emojis living inside cards (CSS class, see pages)
  // cleanup: nothing persistent to remove — the rAF loop and listeners
  // live for the page lifetime and reference only GC-able closures.
})();
