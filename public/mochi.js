/* ====================================================================
   Mochi the Food Buddy — kawaii rice-bowl mascot companion.
   Self-contained component: injects its own DOM + styles, so pages
   only need to load this one script. The mascot is rendered from the
   ORIGINAL reference artwork (transparent PNGs cropped from the user's
   design sheet); expressions swap the image, never redraw the art.

   Moods: happy / surprised / love / sad / sleepy / angry / dizzy / thinking
   Interactions: click (jump), rapid clicks (playful angry),
   drag & drop (surprised while moving, gravity fall + dizzy on drop),
   inactivity (thinking at 10s of no Mochi pats, sleepy Zzz at 40s),
   and site-event reactions.

   Public API (for future cart/checkout hooks):
     Mochi.react('love', 'Great choice!')   // mood + speech bubble
   ==================================================================== */
(function () {
  'use strict';
  if (window.__mochiLoaded) return; // never spawn two Mochis
  window.__mochiLoaded = true;

  var REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var THINK_MS = 10000;             // no Mochi pats before it starts wondering
  var THINK_HOLD_MS = 6500;         // how long the wondering lasts (5–8s)
  var IDLE_MS = 40000;              // inactivity before Mochi falls asleep
  var DEFAULT_MS = 3200;            // speech bubble duration

  // ---------------- trilingual speech (via i18n.js if loaded) ----------------
  // [Bahasa Melayu, English, 简体中文] — Mochi speaks the selected language.
  var SPEECH = {
    welcome: ['Hai! Selamat datang! 🍚', 'Hello! Welcome! 🍚', '你好！欢迎光临！🍚'],
    welcomeToast: ['Hai! Selamat datang! 🍚', 'Hello! Welcome! 🍚', '你好！欢迎光临！🍚'],
    pats1: ['Hehe, tu geli! 🍚', 'Hehe, that tickles! 🍚', '呵呵，好痒呀！🍚'],
    pats2: ['Hai hai! Rasa mahu makan sedap?', 'Hi hi! Craving something tasty?', '嗨嗨！想吃点什么好吃的？'],
    pats3: ['*boing* Saya Mochi, kawan makanan anda!', "*boing* I'm Mochi, your food buddy!", '*boing* 我是 Mochi，你的美食伙伴！'],
    angry: ['Eh! Tepuk lembut sahaja! 😤', 'Hey! Gentle pats only! 😤', '喂！轻轻拍就好！😤'],
    dizzy: ['Wah! Peningnya!', "Whoa! I'm dizzy!", '哇！我头晕了！'],
    wheee: ['Wiii! Seronoknya! 🌀', 'Wheee! What a ride! 🌀', '哇！真好玩！🌀'],
    sleepy: ['Zzz… bangunkan saya bila anda lapar… 💤', "Zzz… wake me when you're hungry… 💤", 'Zzz…饿了再叫醒我…💤'],
    thinking: ['Hmm… Nak makan apa hari ini? 🤔', 'Hmm... What should I eat today? 🤔', '嗯……今天要吃什么呢？🤔'],
    wake: ['Auaaam… saya dah bangun! Nak makan apa? 😋', "Yawwwn… I'm up! What shall we eat? 😋", '哈欠…我醒啦！想吃什么？😋'],
    excuse: ['Ops, maafkan saya! 🙇', 'Oops, excuse me! 🙇', '哎呀，不好意思！🙇'],
    love: ['Pilihan yang bagus! 💖', 'Great choice! 💖', '选得真好！💖'],
    browse: ['Banyaknya makanan sedap! 🤤', 'So many delicious choices! 🤤', '好多美味的食物！🤤'],
    tasty: ['Tu kelihatan sedap! 😍', 'That looks tasty! 😍', '看起来好好吃！😍'],
    spin: ['Ooh, rasa bertuah? Jom pusing! 🎡', "Ooh, feeling lucky? Let's spin! 🎡", '哦？手气如何？转一下吧！🎡'],
    findFood: ['Wiii! Jom cari makanan! 🍜', "Wheee! Let's find food! 🍜", '哇！一起找美食！🍜'],
    finding: ['Mencari padanan sempurna anda… 🔎', 'Finding your perfect match… 🔎', '正在寻找您的完美匹配…🔎'],
    almost: ['Hampir siap! 🚀', 'Almost there! 🚀', '快完成了！🚀'],
    again: ['Aduh… jom ubah resipi ini! 🥺', "Aww… let's tweak the recipe then! 🥺", '哎呀…我们调整一下选择吧！🥺'],
    thanks: ['Terima kasih atas pesanan anda! 🎉', 'Thank you for your order! 🎉', '感谢您的订单！🎉'],
    error: ['Aduh, ada masalah — jom cuba lagi! 🛠️', "Oh no, something hiccuped — let's try again! 🛠️", '哎呀出了点问题 — 再试一次吧！🛠️'],
    mapBusy: ['Perkhidmatan peta juga mengantuk… cuba lagi nanti! 😔', 'The map service is sleepy too… try again soon! 😔', '地图服务也困了…稍后再试吧！😔'],
    mapFail: ['Peta sibuk sekarang — muat semula sebentar lagi! 😔', 'The map is busy right now — refresh in a moment! 😔', '地图正忙 — 稍后刷新一下！😔'],
    // ---- first-visit welcome (shown on the language-selection popup) ----
    // used by i18n.js's welcome overlay; English (index 1) before a choice
    welcomeGreet: [
      'Psst... Hai! Awak pengguna baharu di sini, kan? 👀',
      "Psst... Hey! You're new here, aren't you? 👀",
      '嘘……嗨！你是第一次来这里，对吗？👀'],
    welcomePick: [
      'Sebelum kita mula, mari pilih bahasa anda!',
      'Before we begin, let\'s choose your language!',
      '开始之前，我们先选择语言吧！'],
    welcomeWait1: [
      'Ambil masa anda! Saya tunggu~ 🥰',
      'Take your time! I\'ll wait for you~ 🥰',
      '慢慢选哦！我会等你的~ 🥰'],
    welcomeWait2: [
      'Bahasa mana yang paling selesa untuk anda?',
      'Which language would you feel most comfortable with?',
      '你觉得哪种语言最适合你呢？'],
    welcomeWait3: [
      'Saya janji pengembaraan makanan anda akan menyeronokkan! 🍜',
      'I promise I\'ll make your food adventure yummy! 🍜',
      '我保证会让你的美食之旅充满乐趣！🍜'],
    welcomeWait4: [
      'Hmm... Agaknya apa yang anda teringin nak makan hari ini?',
      'Hmm... I wonder what you\'ll crave today!',
      '嗯……不知道你今天想吃什么呢？'],
    welcomeSlow1: [
      'Masih memilih? Tak mengapa! Saya sabar~',
      'Still deciding? No worries! I\'m patient~',
      '还在犹豫吗？没关系，我很有耐心哦~'],
    welcomeSlow2: [
      'Psst... Saya tak sabar nak tunjukkan semuanya kepada anda! 🤭',
      'Psst... I\'m getting excited to show you around! 🤭',
      '嘘……我已经迫不及待想带你四处看看啦！🤭'],
    // ---- introduction right after landing on the page ----
    introHi: [
      'Hai! Saya Mochi! Gembira berkenalan dengan anda! 🥰',
      'Hi! I\'m Mochi! Nice to meet you! 🥰',
      '嗨！我是 Mochi！很高兴认识你！🥰'],
    introBuddy: [
      'Saya akan menjadi teman makanan kecil anda. Jom cari makanan yang sedap bersama-sama! 🍜',
      'I\'ll be your little food buddy. Let\'s find something delicious together! 🍜',
      '我会成为你的小小美食伙伴。让我们一起寻找好吃的东西吧！🍜'],
  };
  function msg(key) {
    var row = SPEECH[key];
    if (!row) return '';
    var lang = window.I18N ? window.I18N.lang : 'en';
    var i = lang === 'ms' ? 0 : lang === 'zh' ? 2 : 1;
    return row[i] !== undefined ? row[i] : row[1];
  }

  // ---------------- artwork: crops of the original reference sheet ----------------
  // One transparent PNG per expression, cropped from the user's reference
  // illustration (scripts/make-mochi-assets.js). Expressions swap by
  // exchanging the <img> src — the artwork itself is never redrawn.
  var ASSETS = '/mochi-assets/';
  var MOOD_IMG = {
    happy: 'happy.png',
    surprised: 'surprised.png',
    love: 'love.png',
    sad: 'sad.png',
    sleepy: 'sleepy.png',
    angry: 'angry.png',
    dizzy: 'dizzy.png',
    thinking: 'thinking.png',
  };

  var STYLE = `
  /* z-index 2100: above the language-welcome overlay (2000) and every site
     layer, so Mochi is never hidden behind the popup, its blur, or the nav */
  #mochi { position: fixed; z-index: 2100; width: 104px; cursor: grab;
    user-select: none; -webkit-user-select: none; touch-action: none;
    filter: drop-shadow(0 8px 16px rgba(59,36,23,.22)); }
  @media (max-width: 560px) { #mochi { width: 80px; } }
  /* original artwork image: natural aspect ratio, never stretched */
  #mochi .mochi-img { display: block; width: 100%; height: auto;
    object-fit: contain; -webkit-user-drag: none; pointer-events: none; }
  #mochi.dragging { cursor: grabbing; }

  /* idle float + click jump + drop spin (on the figure wrapper) */
  #mochi .mochi-fig { will-change: transform; }
  #mochi:not(.dragging) .mochi-fig { animation: mochiBob 3.4s ease-in-out infinite; }
  #mochi.jumping .mochi-fig { animation: mochiJump .55s ease; }
  #mochi.waving .mochi-fig { animation: mochiWaveTilt .45s ease-in-out 4; }
  #mochi.landing .mochi-fig { animation: mochiSquash .42s cubic-bezier(.3,1.4,.5,1); }
  #mochi.dizzy-wobble .mochi-fig { animation: mochiWobble 1.6s ease-in-out; }
  #mochi.thinking .mochi-fig { animation: mochiThinkBob 3.4s ease-in-out infinite; }
  /* welcome waiting (docked on the language popup's top edge): gentle
     breathing on the figure — layered over the default bob by animating
     the img, not the fig; left/top glide so re-docks never jump */
  #mochi.welcome-wait:not(.dragging) { transition: left .3s ease, top .3s ease; }
  #mochi.welcome-wait .mochi-fig > .mochi-img {
    animation: mochiBreath 3.2s ease-in-out infinite;
    transform-origin: 50% 100%;
  }
  /* while docked, the speech bubble sits BESIDE Mochi (desktop/tablet: tail
     pointing back at it) — above-head placement could clip on short screens
     and this way it can never cover the popup's language buttons. Phones
     keep the default bubble above the head: the centered dock leaves no
     room on either side, and the head sits well above the card edge. */
  @media (min-width: 561px) {
    #mochi.welcome-wait .mochi-bubble { bottom: auto; left: calc(100% + 12px);
      top: -4px; transform: none; max-width: 175px; transform-origin: left center; }
    #mochi.welcome-wait .mochi-bubble.show { animation: bubblePopSide .28s cubic-bezier(.34,1.56,.64,1); }
    #mochi.welcome-wait .mochi-bubble::after { top: 18px; left: 0;
      border-right: none; border-left: 2.5px solid #3b2417;
      transform: translate(-6px, -6px) rotate(45deg); }
  }
  @keyframes bubblePopSide { from { transform: scale(.6); opacity: 0; } }
  /* grabbing Mochi during the welcome wait freezes the breath so the body
     feels solid under the cursor while dragging */
  #mochi.welcome-wait.dragging .mochi-fig > .mochi-img { animation: none; }
  @keyframes mochiBreath { 0%,100% { transform: scale(1, 1); }
    50% { transform: scale(1.03, .965); } }
  /* blink eyelid: a thin rounded bar over the eye zone of the artwork */
  #mochi .mochi-blink {
    position: absolute; left: 50%; top: 42%; width: 46%; height: 13%;
    transform: translateX(-50%); border-radius: 999px;
    background: #fffdf9; opacity: 0; pointer-events: none; z-index: 2;
    box-shadow: 0 0 0 1px rgba(59,36,23,.08);
    transition: opacity .09s ease;
  }
  #mochi .mochi-blink.shut { opacity: .92; }
  /* thinking: the artwork already carries the pose (hand on chin, eyes up);
     the site adds a gentle head tilt + slower float while wondering */
  #mochi.thinking .mochi-fig > .mochi-img {
    transform: rotate(-6deg) translateY(-3px);
    transition: transform .5s cubic-bezier(.34,1.4,.5,1);
  }
  @keyframes mochiThinkBob { 0%,100% { transform: translateY(0) rotate(0deg); }
    50% { transform: translateY(-5px) rotate(-3deg); } }
  @keyframes mochiWaveTilt { 0%,100% { transform: rotate(0deg); } 50% { transform: rotate(-8deg); } }
  @keyframes mochiBob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-7px); } }
  @keyframes mochiJump { 0%,100% { transform: translateY(0) scaleY(1); }
    25% { transform: translateY(-30px) scaleY(1.04); } 60% { transform: translateY(-4px) scaleY(.94); } }
  /* landing squash: flatten on impact, rebound with a little overshoot */
  @keyframes mochiSquash {
    0% { transform: scaleY(1) scaleX(1); }
    35% { transform: scaleY(.78) scaleX(1.16); }
    60% { transform: scaleY(1.08) scaleX(.95); }
    80% { transform: scaleY(.95) scaleX(1.03); }
    100% { transform: scaleY(1) scaleX(1); }
  }
  /* dizzy wobble: tipsy left-right lean around the base */
  @keyframes mochiWobble {
    0%,100% { transform: rotate(0deg); }
    15% { transform: rotate(-7deg); } 30% { transform: rotate(6deg); }
    45% { transform: rotate(-5deg); } 60% { transform: rotate(4deg); }
    75% { transform: rotate(-3deg); } 90% { transform: rotate(2deg); }
  }
  @media (prefers-reduced-motion: reduce) {
    #mochi:not(.dragging) .mochi-fig, #mochi.thinking .mochi-fig,
    #mochi.landing .mochi-fig, #mochi.dizzy-wobble .mochi-fig { animation: none; }
    #mochi.welcome-wait .mochi-fig > .mochi-img { animation: none; }
    #mochi .mochi-blink { display: none; }
  }

  /* dizzy stars orbiting above the head */
  #mochi .mochi-stars { position: absolute; top: -26px; left: 50%; width: 86px; height: 30px;
    transform: translateX(-50%); pointer-events: none; z-index: 2; }
  #mochi .mochi-stars .star { position: absolute; top: 8px; left: 50%;
    font-size: .8rem; line-height: 1;
    animation: mochiStarOrbit 1.5s linear infinite; animation-delay: var(--sd, 0s); }
  @keyframes mochiStarOrbit {
    0%   { transform: translateX(-50%) translate(0, 0) scale(.7); opacity: 0; }
    15%  { opacity: 1; }
    50%  { transform: translateX(-50%) translate(32px, -6px) scale(1); }
    85%  { opacity: 1; }
    100% { transform: translateX(-50%) translate(-32px, 0) scale(.7); opacity: 0; }
  }

  /* speech bubble */
  #mochi .mochi-bubble { position: absolute; bottom: calc(100% + 10px); left: 50%;
    transform: translateX(-50%); width: max-content; max-width: 170px;
    background: var(--mochi-paper, #fffdf9); color: var(--mochi-ink, #3b2417);
    border: 2px solid #3b2417; border-radius: 12px; padding: 6px 10px;
    font: 700 .72rem/1.3 'Segoe UI', system-ui, sans-serif; text-align: center;
    box-shadow: 0 6px 18px rgba(59,36,23,.18); opacity: 0; visibility: hidden;
    transform-origin: bottom center; pointer-events: none; z-index: 2; }
  #mochi .mochi-bubble.show { opacity: 1; visibility: visible;
    animation: bubblePop .28s cubic-bezier(.34,1.56,.64,1); }
  @keyframes bubblePop { from { transform: translateX(-50%) scale(.6); opacity: 0; } }
  #mochi .mochi-bubble::after { content: ""; position: absolute; top: 100%; left: 50%;
    width: 12px; height: 12px; background: inherit; border-right: 2.5px solid #3b2417;
    border-bottom: 2.5px solid #3b2417; transform: translate(-6px,-6px) rotate(45deg); }
  @media (max-width: 560px) { #mochi .mochi-bubble { max-width: 135px; font-size: .66rem; } }

  /* thinking cloud: the ORIGINAL reference artwork bubble (cloud outline,
     fill, food doodles + stars) with a text overlay that swaps with the
     site language. Positioned exactly like the reference: cloud sits
     above-right of Mochi with the 3 connecting circles trailing down. */
  #mochi .mochi-cloud { position: absolute; bottom: calc(100% + 18px); left: 62%;
    transform: translateX(-14%); width: 168px; pointer-events: none; z-index: 3;
    opacity: 0; visibility: hidden; transform-origin: 30% 100%;
    transition: opacity .38s ease, transform .38s cubic-bezier(.34,1.56,.64,1); }
  #mochi .mochi-cloud img { display: block; width: 100%; height: auto; }
  /* text overlay sits in the cloud's cleared text band (top ~42% of art) */
  #mochi .mochi-cloud .mochi-cloud-text { position: absolute; top: 13%; left: 0;
    width: 100%; height: 30%; display: flex; align-items: center; justify-content: center;
    padding: 0 14%; box-sizing: border-box;
    color: #54331c; font: 700 .68rem/1.25 'Segoe UI', system-ui, sans-serif;
    text-align: center; }
  #mochi .mochi-cloud, #mochi .mochi-cloud-tail span { filter: drop-shadow(0 4px 12px rgba(59,36,23,.16)); }
  /* three connecting circles from the artwork, sized with the cloud */
  #mochi .mochi-cloud-tail { position: absolute; bottom: calc(100% + 2px); left: 68%;
    width: 26px; height: 26px; pointer-events: none; z-index: 2;
    opacity: 0; visibility: hidden;
    transition: opacity .38s ease .08s, transform .38s cubic-bezier(.34,1.56,.64,1); }
  #mochi .mochi-cloud-tail img { display: block; width: 100%; height: auto; }
  #mochi.thinking .mochi-cloud, #mochi.thinking .mochi-cloud-tail { opacity: 1; visibility: visible; }
  #mochi.thinking .mochi-cloud { transform: translateX(-14%) scale(1); }
  #mochi:not(.thinking) .mochi-cloud { transform: translateX(-14%) scale(.55); }
  #mochi:not(.thinking) .mochi-cloud-tail { transform: translateY(8px); }
  @media (max-width: 560px) {
    #mochi .mochi-cloud { width: 140px; }
    #mochi .mochi-cloud .mochi-cloud-text { font-size: .6rem; }
    #mochi .mochi-cloud-tail { width: 22px; height: 22px; }
  }
  /* floating question marks drifting around the wondering mascot
     (artwork mark accents from the reference sheet) */
  #mochi .mochi-qm { position: absolute; pointer-events: none; z-index: 2;
    font: 800 .9rem 'Segoe UI', sans-serif; color: #e8a13c; opacity: 0; }
  #mochi.thinking .mochi-qm { animation: mochiQmFloat 2.8s ease-in-out infinite;
    animation-delay: var(--qd, 0s); }
  @keyframes mochiQmFloat {
    0%, 100% { transform: translateY(0) rotate(0deg); opacity: 0; }
    30% { opacity: 1; }
    50% { transform: translateY(-14px) rotate(-10deg); opacity: .95; }
    75% { transform: translateY(-6px) rotate(6deg); opacity: .4; }
  }
  @media (prefers-reduced-motion: reduce) {
    #mochi .mochi-cloud, #mochi .mochi-cloud-tail { transition: opacity .38s ease; }
    #mochi.thinking .mochi-qm { animation: none; opacity: .8; }
  }

  /* floating fx (hearts / zzz / steam / sparkles) around the mascot */
  .mochi-fx { position: absolute; left: 50%; bottom: 60%; pointer-events: none;
    font-size: 1rem; line-height: 1; }
  .mochi-fx.fly { animation: mochiFly var(--fd, 1.4s) ease-out forwards; }
  @keyframes mochiFly { 0% { transform: translate(-50%, 0) scale(.7); opacity: 0; }
    15% { opacity: 1; } 100% { transform: translate(calc(-50% + var(--fx, 0px)), var(--fy, -70px)) scale(1.15); opacity: 0; } }
  #mochi .mochi-zzz { position: absolute; right: -4px; top: -4px; font: 800 .78rem 'Segoe UI', sans-serif;
    color: var(--brown-soft, #5d3d29); pointer-events: none; }
  #mochi .mochi-zzz span { position: absolute; right: 0; bottom: 0; opacity: 0;
    animation: mochiZ var(--zd, 2.6s) ease-in-out infinite; animation-delay: var(--zdel, 0s); }
  @keyframes mochiZ { 0% { transform: translate(0, 0) scale(.6); opacity: 0; }
    30% { opacity: .95; } 100% { transform: translate(16px, -34px) scale(1.2); opacity: 0; } }
  #mochi .mochi-steam { position: absolute; top: -14px; left: 50%; pointer-events: none; }
  #mochi .mochi-steam span { position: absolute; bottom: 0; font-size: .8rem; opacity: 0;
    animation: mochiSteam 1.1s ease-out infinite; }
  #mochi .mochi-steam span:nth-child(2) { left: -18px; animation-delay: .45s; }
  @keyframes mochiSteam { 0% { transform: translateY(0) scale(.7); opacity: 0; }
    30% { opacity: .9; } 100% { transform: translateY(-26px) scale(1.25); opacity: 0; } }`;

  // ---------------- DOM setup ----------------
  var styleEl = document.createElement('style');
  styleEl.textContent = STYLE;
  document.head.appendChild(styleEl);

  var root = document.createElement('div');
  root.id = 'mochi';
  root.setAttribute('data-mood', 'happy');
  root.setAttribute('role', 'img');
  root.setAttribute('aria-label', 'Mochi the Food Buddy mascot');
  root.innerHTML = '<div class="mochi-bubble"></div>' +
    '<div class="mochi-cloud"><img src="' + ASSETS + 'thinking-bubble.png" alt="">' +
    '<div class="mochi-cloud-text"></div></div>' +
    '<div class="mochi-cloud-tail"><img src="' + ASSETS + 'thinking-tail.png" alt=""></div>' +
    '<span class="mochi-qm" style="left:-16px;top:6px;--qd:.2s">?</span>' +
    '<span class="mochi-qm" style="left:-26px;top:-12px;--qd:1.2s">?</span>' +
    '<span class="mochi-qm" style="right:-14px;top:2px;--qd:2.1s">?</span>' +
    '<div class="mochi-fig"><img class="mochi-img" src="' + ASSETS + 'happy.png" alt="Mochi the Food Buddy"></div>' +
    '<div class="mochi-zzz"><span style="--zd:2.6s;--zdel:0s">z</span>' +
    '<span style="--zd:2.6s;--zdel:.9s;right:-14px">Z</span></div>' +
    '<div class="mochi-steam"><span>💨</span><span>💨</span></div>';
  document.body.appendChild(root);

  var bubble = root.querySelector('.mochi-bubble');
  var cloudText = root.querySelector('.mochi-cloud-text');
  var zzz = root.querySelector('.mochi-zzz');
  var steam = root.querySelector('.mochi-steam');

  // ---------------- mood engine ----------------
  var revertTimer = null;
  var thinking = false;             // true while the wondering episode plays
  var thinkTimer = null;            // countdown to the next episode
  var thinkEndTimer = null;         // auto-return to happy after the episode
  var mochiImg = root.querySelector('.mochi-img');
  // preload every expression so mood swaps are instant
  Object.keys(MOOD_IMG).forEach(function (m) {
    var im = new Image();
    im.src = ASSETS + MOOD_IMG[m];
  });

  function setMood(mood) {
    root.setAttribute('data-mood', mood);
    if (mood === 'thinking') {
      cloudText.textContent = msg('thinking'); // language read at trigger time
      root.classList.add('thinking');
      thinking = true;
    } else {
      // any other mood outranks wondering: exit the episode cleanly
      thinking = false;
      clearTimeout(thinkEndTimer);
      thinkEndTimer = null;
      root.classList.remove('thinking');
    }
    var file = MOOD_IMG[mood] || MOOD_IMG.happy;
    if (!mochiImg.src.endsWith(file)) mochiImg.src = ASSETS + file;
    zzz.style.display = mood === 'sleepy' ? 'block' : 'none';
    steam.style.display = mood === 'angry' ? 'block' : 'none';
  }

  // live language switching: the cloud text follows the site language
  // immediately, including mid-episode, with no page refresh
  if (window.I18N && window.I18N.onChange) {
    window.I18N.onChange(function () { cloudText.textContent = msg('thinking'); });
  }

  function react(mood, text, ms) {
    if (welcomeDocked()) return; // the language popup owns Mochi right now
    clearTimeout(revertTimer);
    setMood(mood);
    if (text) say(text, ms || DEFAULT_MS);
    if (mood === 'happy' || mood === 'love') jump();
    revertTimer = setTimeout(function () { setMood('happy'); }, (ms || DEFAULT_MS) + 900);
  }

  function jump() {
    if (REDUCED) return;
    root.classList.remove('jumping');
    void root.offsetWidth; // restart the animation
    root.classList.add('jumping');
    setTimeout(function () { root.classList.remove('jumping'); }, 600);
  }

  var bubbleTimer = null;
  function say(text, ms) {
    bubble.textContent = text;
    bubble.classList.remove('show');
    void bubble.offsetWidth;
    bubble.classList.add('show');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(function () { bubble.classList.remove('show'); }, ms || DEFAULT_MS);
  }

  // one-off flying fx elements around the mascot (hearts, sparkles)
  function flyFx(chars, count) {
    if (REDUCED) return;
    for (var i = 0; i < count; i++) {
      var el = document.createElement('span');
      el.className = 'mochi-fx fly';
      el.textContent = chars[i % chars.length];
      el.style.setProperty('--fx', (Math.random() * 90 - 45).toFixed(0) + 'px');
      el.style.setProperty('--fy', (-50 - Math.random() * 60).toFixed(0) + 'px');
      el.style.setProperty('--fd', (1.1 + Math.random() * .8).toFixed(2) + 's');
      el.style.left = (30 + Math.random() * 40) + '%';
      root.appendChild(el);
      setTimeout(function (n) { return function () { n.remove(); }; }(el), 2100);
    }
  }

  // ---------------- placement + drag & drop ----------------
  var W = function () { return root.offsetWidth; };
  var H = function () { return root.offsetHeight; };
  // safe-area aware viewport edges: mobile notches / home bars / browser
  // chrome never clip the mascot, and it keeps breathing room from the edges
  var SAT = { b: 0, r: 0 };
  function readSafeArea() {
    if (window.CSS && CSS.supports && CSS.supports('top: env(safe-area-inset-bottom)')) {
      try {
        var probe = document.createElement('div');
        probe.style.cssText = 'position: fixed; visibility: hidden; pointer-events: none; bottom: env(safe-area-inset-bottom); right: env(safe-area-inset-right);';
        document.body.appendChild(probe);
        var r = probe.getBoundingClientRect();
        SAT.b = Math.max(0, window.innerHeight - r.bottom);
        SAT.r = Math.max(0, window.innerWidth - r.right);
        probe.remove();
      } catch (e) { /* keep last-known insets */ }
    }
  }
  function edgeL() { return 6; }
  function edgeR() { return innerWidth - W() - 6 - SAT.r; }
  // 60px normally keeps Mochi below the fixed nav; while docked on the
  // language popup the overlay covers the nav, so the full viewport is fair
  function edgeT() { return welcomeDocked() ? 6 : 60; }
  function edgeB() { return innerHeight - H() - 6 - SAT.b; }
  var clampX = function (x) { return Math.min(Math.max(x, edgeL()), Math.max(edgeL(), edgeR())); };
  var clampY = function (y) { return Math.min(Math.max(y, edgeT()), Math.max(edgeT(), edgeB())); };
  var pos = { x: null, y: null };
  // state for the ONE automatic-movement controller (defined further down);
  // declared here so boot-time calls (hopAside -> physicsBusy) read it safely
  var move = { raf: null, kind: null, t0: 0, dur: 0,
    fromX: 0, fromY: 0, toX: 0, toY: 0, ease: null, done: null };

  function place(x, y) {
    pos.x = clampX(x); pos.y = clampY(y);
    root.style.left = pos.x + 'px';
    root.style.top = pos.y + 'px';
    root.style.right = 'auto'; root.style.bottom = 'auto';
  }

  // Overlap guard: if Mochi covers an interactive element (button, a, input,
  // chip, card), it hops aside so it never blocks the site. Runs after
  // placement and when new content appears (wizard -> results).
  var INTERACTIVE = 'button, a, input, select, .chip, .cat-card, .mini-dish, .dish, .modal-close';
  // elements the language-welcome popup owns — docking ON the card overlaps
  // these by design, so the guard must ignore them
  function inWelcomeUI(el) {
    return !!(window.__langWelcome && el.closest && el.closest('#langWelcome'));
  }
  // true while the first-visit language popup owns Mochi (docked on its edge)
  function welcomeDocked() { return !!(WELCOME || window.__langWelcome); }
  function mochiRect() {
    return { l: pos.x + 8, t: pos.y + 8, r: pos.x + W() - 8, b: pos.y + H() - 8 };
  }
  function overlapsInteractive() {
    var r = mochiRect();
    var els = document.querySelectorAll(INTERACTIVE);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el === root || root.contains(el) || el.contains(root)) continue;
      // docking on the language popup overlaps its own buttons BY DESIGN
      if (inWelcomeUI(el)) continue;
      var b = el.getBoundingClientRect();
      if (b.width === 0 || b.height === 0) continue;
      if (r.l < b.right && r.r > b.left && r.t < b.bottom && r.b > b.top) return true;
    }
    return false;
  }
  function hopAside() {
    // skip while an intentional animation owns the position (fall/drop/
    // welcome fall): the guard would fight the rAF loop for every frame
    if (drag.on || physicsBusy()) return;
    // try a few candidate spots: mirrored corner + corners; pick first free
    var spots = [
      { x: edgeR() + 12, y: 60 },        // top-right
      { x: 18, y: 60 },                 // top-left
      { x: 18, y: edgeB() - 12 },       // bottom-left
      { x: edgeR() + 12, y: edgeB() - 12 }, // bottom-right
      { x: pos.x, y: pos.y - H() - 40 }, // above current
      { x: pos.x, y: pos.y + H() + 40 }, // below current
    ];
    var old = { x: pos.x, y: pos.y };
    var free = null;
    for (var i = 0; i < spots.length; i++) {
      place(spots[i].x, spots[i].y);
      if (!overlapsInteractive()) { free = spots[i]; break; }
    }
    if (!free) {
      // NO free spot: stay put instead of teleporting back and forth — a
      // slightly covered button beats a glitchy jumping mascot
      place(old.x, old.y);
      return;
    }
    if (old.x !== pos.x || old.y !== pos.y) {
      say(msg('excuse'), 2000);
      jump();
    }
    try { sessionStorage.setItem('mochiPos', JSON.stringify({ x: pos.x, y: pos.y })); } catch (err) {}
  }

  // declared here (before first use) so the initial placement calls can read
  // them safely — hopAside/guard check these to stay out of physics' way
  var drag = { on: false, moved: 0, offX: 0, offY: 0, startX: 0, startY: 0 };
  var anim = { fall: null, recover: null, after: null };

  // default: bottom-right corner, clear of content. While the welcome owns
  // Mochi, never persist this throwaway pre-dock position: the welcome fall
  // must target the real corner, not a boot-time hop spot.
  place(innerWidth - W() - 18, innerHeight - H() - 18);
  try {
    var saved = JSON.parse(sessionStorage.getItem('mochiPos') || 'null');
    if (saved && !welcomeDocked()) place(saved.x, saved.y);
  } catch (e) { /* fresh placement */ }
  // Never start on top of interactive UI — and re-check when the page
  // swaps sections (wizard results, roulette, modals appear/hide).
  if (!welcomeDocked() && overlapsInteractive()) hopAside();
  setTimeout(function () {
    if (welcomeDocked()) return; // the popup will place Mochi itself
    if (overlapsInteractive()) hopAside();
  }, 900);
  // MutationObserver guard: react when new content appears, but debounced
  // and never during an intentional animation or drag — a language change
  // re-renders dozens of nodes at once and would otherwise storm hopAside()
  // with repeated micro-moves (the "stuck/shaking" glitch).
  var guardScheduled = false;
  var overlapGuard = new MutationObserver(function () {
    if (guardScheduled || drag.on || physicsBusy() || welcomeDocked()) return;
    guardScheduled = true;
    setTimeout(function () {
      guardScheduled = false;
      if (!drag.on && !physicsBusy() && !welcomeDocked() && overlapsInteractive()) hopAside();
    }, 300);
  });
  overlapGuard.observe(document.body, { childList: true, subtree: true });

  readSafeArea();
  addEventListener('resize', function () { readSafeArea(); place(pos.x, pos.y); }, { passive: true });
  addEventListener('orientationchange', function () {
    setTimeout(function () { readSafeArea(); place(pos.x, pos.y); }, 60);
  }, { passive: true });

  root.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    poke();                          // grabbing resets the wondering countdown
    clearDropTimers();             // re-grabbing cancels any fall/dizzy in progress
    hideDizzyStars();
    drag.on = true; drag.moved = 0;
    drag.startX = e.clientX; drag.startY = e.clientY;
    drag.lastY = e.clientY;
    drag.offX = e.clientX - pos.x; drag.offY = e.clientY - pos.y;
    root.setPointerCapture(e.pointerId);
    root.classList.add('dragging');
    clearTimeout(revertTimer);
    setMood('surprised');
    bubble.classList.remove('show');
    e.preventDefault();
  });
  root.addEventListener('pointermove', function (e) {
    if (!drag.on) return;
    // follow the pointer smoothly (a touch of easing via clamp only —
    // transform updates happen on the pointer event for zero-lag feel)
    drag.moved = Math.max(drag.moved, Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY));
    drag.lastY = e.clientY;
    place(e.clientX - drag.offX, e.clientY - drag.offY);
    e.preventDefault();
  });

  // ---------------- ONE automatic-movement controller ----------------
  // The single source of truth for every JavaScript-driven move (drop fall,
  // welcome fall, glide-back). Time-based: position is derived from elapsed
  // wall-clock time, so a movement always completes in its designed duration
  // at ANY frame rate — per-frame physics integration crawled when the tab's
  // rAF throttled (background pane, occluded window), advancing the
  // simulation only ~32ms per rendered frame, i.e. tiny repeated movements.
  // Exactly one loop is ever active; starting a new movement cancels the
  // previous one; a pointer grab cancels it instantly so manual dragging
  // always wins.
  function stopMove() {
    if (move.raf !== null) cancelAnimationFrame(move.raf);
    move.raf = null;
    move.kind = null;
    move.done = null;
  }
  function moveBusy() { return move.raf !== null; }

  function startMove(kind, toX, toY, dur, ease, done) {
    stopMove();
    move.kind = kind;
    move.t0 = performance.now();
    move.dur = Math.max(1, dur);
    move.fromX = pos.x; move.fromY = pos.y;
    move.toX = toX; move.toY = toY;
    move.ease = ease;
    move.done = done || null;
    function frame(now) {
      // manual drag takes over: drop everything, zero interference
      if (drag.on) { stopMove(); return; }
      var t = Math.min(1, (now - move.t0) / move.dur);
      var e = move.ease(t);
      pos.x = move.fromX + (move.toX - move.fromX) * e;
      pos.y = move.fromY + (move.toY - move.fromY) * e;
      applyPos();
      if (t >= 1) {
        move.raf = null; move.kind = null;
        if (move.done) { var d = move.done; move.done = null; d(); }
        return;                       // loop ends itself: no re-arming
      }
      move.raf = requestAnimationFrame(frame);
    }
    move.raf = requestAnimationFrame(frame);
  }

  // easings: gravity = accelerating (ease-in)
  function easeInQuad(t) { return t * t; }

  var anim = { recover: null, wobble: null, after: null };
  function clearDropTimers() {
    stopMove();                       // cancels the one active frame loop
    clearTimeout(anim.recover);
    clearTimeout(anim.wobble);
    clearTimeout(anim.after);
    // null every slot: a stale id would keep physicsBusy() truthy forever,
    // which blocks hopAside and spins the thinking-retry loop endlessly
    anim.recover = null; anim.wobble = null; anim.after = null;
    root.classList.remove('landing', 'dizzy-wobble', 'dizzy');
  }

  function dropWithGravity() {
    clearDropTimers();
    // fall a short, fixed-feel distance — clamped so Mochi never leaves the screen
    var target = clampY(pos.y + 92);
    var fallDist = target - pos.y;
    if (fallDist <= 4) { landed(false); return; }
    // duration from distance: same feel as the old 0.55 px/frame² gravity
    // (~410ms for 92px), scaled so ANY frame rate lands in the same time
    var dur = Math.min(900, 250 + fallDist * 1.7);
    startMove('fall', pos.x, target, dur, easeInQuad, function () { landed(true); });
  }

  function landed(hit) {
    if (!hit) { recover(true); return; }
    // landing squash + bounce
    setMood('dizzy');                            // swirl eyes + open mouth + halo
    root.classList.remove('landing');
    void root.offsetWidth;
    if (!REDUCED) root.classList.add('landing');
    showDizzyStars(!REDUCED);
    say(msg('dizzy'), 2200);
    // wobble starts right after the squash lands
    setTimeout(function () {
      root.classList.remove('landing');
      root.classList.remove('dizzy-wobble');
      void root.offsetWidth;
      if (!REDUCED) root.classList.add('dizzy-wobble');
    }, 200);
    // recover to happy after the wobble (~1.5s of dizziness)
    anim.recover = setTimeout(function () { recover(false); }, 1700);
  }

  function recover(fromNoFall) {
    clearDropTimers();
    hideDizzyStars();
    setMood('happy');
    if (fromNoFall) jump();                      // small natural bounce
  }

  function showDizzyStars(enabled) {
    hideDizzyStars();
    if (!enabled) return;
    var box = document.createElement('div');
    box.className = 'mochi-stars';
    for (var i = 0; i < 3; i++) {
      var s = document.createElement('span');
      s.className = 'star';
      s.textContent = '💫';
      s.style.setProperty('--sd', (i * .5) + 's');
      box.appendChild(s);
    }
    root.appendChild(box);
  }
  function hideDizzyStars() {
    var box = root.querySelector('.mochi-stars');
    if (box) box.remove();
  }

  function applyPos() {
    root.style.left = pos.x + 'px';
    root.style.top = pos.y + 'px';
  }

  // The artwork <img> has no intrinsic size until it loads, so boot-time
  // placement clamps against H()≈0 and Mochi can end up half below the
  // bottom edge. Once the image loads, re-clamp against the REAL height.
  function reclampAfterLoad() {
    if (!drag.on && !moveBusy()) place(pos.x, pos.y);
  }
  if (mochiImg.complete && mochiImg.naturalWidth > 0) reclampAfterLoad();
  else mochiImg.addEventListener('load', reclampAfterLoad, { once: true });

  function endDrag(e) {
    if (!drag.on) return;
    drag.on = false;
    root.classList.remove('dragging');
    poke();                          // dragging/dropping resets the countdown
    if (drag.moved < 6) { clickReaction(); return; }
    try { sessionStorage.setItem('mochiPos', JSON.stringify({ x: pos.x, y: pos.y })); } catch (err) {}
    // dragged upwards? (pointer ended higher than it started) -> fall & dizzy
    var wentUp = (typeof drag.lastY === 'number') && drag.lastY < drag.startY - 10;
    if (wentUp) {
      dropWithGravity();
    } else {
      // released flat/down: small bounce, back to happy
      setMood('happy');
      jump();
      if (drag.moved > 160) say(msg('wheee'), 2400);
    }
  }
  root.addEventListener('pointerup', endDrag);
  root.addEventListener('pointercancel', endDrag);

  // ---------------- click reactions (jump, wave, playful anger) ----------------
  var clicks = [];
  var PATS = ['pats1', 'pats2', 'pats3']; // i18n keys picked at random

  function clickReaction() {
    // during the welcome wait, taps route to the welcome controller so the
    // friendly pre-language-selection lines play (in EN) with the cute jump
    var ctl = (typeof WELCOME !== 'undefined' && WELCOME) ? WELCOME : window.__langWelcome;
    if (ctl && typeof ctl.poke === 'function' && ctl.poke()) {
      clearTimeout(revertTimer);
      setMood('happy');
      jump();
      return;
    }
    var now = Date.now();
    clicks = clicks.filter(function (t) { return now - t < 1600; });
    clicks.push(now);
    if (clicks.length >= 4) {
      clicks = [];
      clearTimeout(revertTimer);
      setMood('angry');
      say(msg('angry'), 2600);
      setTimeout(function () { setMood('happy'); scheduleThink(); }, 3400);
      return;
    }
    clearTimeout(revertTimer);
    setMood('happy');
    say(msg(PATS[Math.floor(Math.random() * PATS.length)]), 2400);
    jump();
    wave();
    flyFx(['✨', '🌟'], 3);
  }

  function wave() {
    // the happy artwork already shows the raised waving arm (from the
    // reference sheet's Click Reaction pose); the "wave" is a quick tilt
    root.classList.remove('waving');
    void root.offsetWidth;
    root.classList.add('waving');
    setTimeout(function () { root.classList.remove('waving'); }, 2400);
  }

  // ---------------- wondering on inactivity, sleepy later ----------------
  // 10s without pats ON MOCHI -> curious thinking episode (5–8s), then back
  // to happy and the countdown restarts, so it recurs the whole visit.
  // Normal page browsing (scrolling, clicking links, browsing categories)
  // never blocks an episode — only touching Mochi does. Full-page
  // inactivity (40s) still puts Mochi to sleep after. Physics (dragging,
  // falling, bouncing, dizzy) outranks the episode; the countdown pauses
  // while the tab is hidden, restarts on return, and timers are always
  // cleared before re-arming so none double-fire.
  var idleTimer = null, sleeping = false;
  var tabHidden = false;

  function physicsBusy() {
    // moveBusy(): the one automatic frame loop is running (fall/glide)
    return !!(moveBusy() || root.classList.contains('landing') ||
      root.classList.contains('dizzy') || root.classList.contains('dizzy-wobble'));
  }

  function startThink() {
    if (welcomeDocked()) {           // popup owns Mochi: hold off, re-arm
      clearTimeout(thinkTimer);
      thinkTimer = setTimeout(startThink, 2500);
      return;
    }
    if (sleeping) return;            // asleep stays asleep until woken
    if (drag.on || physicsBusy()) {           // physics keeps priority
      clearTimeout(thinkTimer);
      thinkTimer = setTimeout(startThink, 2500); // retry once it settles
      return;
    }
    if (root.style.display === 'none') {   // hidden via Mochi.hide(): retry later
      thinkTimer = setTimeout(startThink, THINK_MS);
      return;
    }
    clearTimeout(thinkEndTimer);
    setMood('thinking');
    thinkEndTimer = setTimeout(function () {
      thinkEndTimer = null;
      if (thinking) setMood('happy'); // gently back to the normal face
      scheduleThink();                 // ...and wonder again in another 10s
    }, THINK_HOLD_MS);
  }

  function scheduleThink() {
    clearTimeout(thinkTimer);
    // never arm a new episode while the current one is still playing, while
    // asleep (the sleep state owns the face until woken), or while the
    // language popup owns Mochi (the wondering artwork has a different
    // aspect ratio — swapping it mid-dock resizes the box)
    if (thinking || sleeping || tabHidden || welcomeDocked()) return;
    thinkTimer = setTimeout(startThink, THINK_MS);
  }

  function poke() {
    // every direct interaction with Mochi resets the wondering countdown
    if (thinking) setMood('happy'); // interaction beats wondering instantly
    scheduleThink();
  }

  document.addEventListener('visibilitychange', function () {
    tabHidden = document.hidden;
    if (tabHidden) {
      // freeze both the countdown and a mid-play episode
      clearTimeout(thinkTimer);
      clearTimeout(thinkEndTimer);
      thinkEndTimer = null;
    } else if (thinking) {
      // resume the paused episode where it left off
      thinkEndTimer = setTimeout(function () {
        thinkEndTimer = null;
        if (thinking) setMood('happy');
      }, THINK_HOLD_MS);
    } else if (!sleeping) {
      scheduleThink(); // resume the countdown from the top
    }
  });

  function resetIdle() {
    if (welcomeDocked()) {           // no sleeping while hosting the welcome
      clearTimeout(idleTimer);
      return;
    }
    if (sleeping) {
      sleeping = false;
      setMood('happy');
      say(msg('wake'), 2800);
    }
    clearTimeout(idleTimer);
    idleTimer = setTimeout(function () {
      // a slow language decider must never find Mochi asleep on the popup
      if (welcomeDocked()) { resetIdle(); return; }
      sleeping = true;
      clearTimeout(revertTimer);
      setMood('sleepy');
      say(msg('sleepy'), 3500);
    }, IDLE_MS);
  }
  ['pointermove', 'pointerdown', 'keydown', 'scroll', 'wheel'].forEach(function (ev) {
    addEventListener(ev, resetIdle, { passive: true });
  });
  resetIdle();
  scheduleThink();

  // ---------------- site-event reactions ----------------
  // Throttle per reaction kind so chatty sections don't spam the bubble.
  var lastSaid = {};
  function throttled(kind, gap, fn) {
    var now = Date.now();
    if (lastSaid[kind] && now - lastSaid[kind] < gap) return;
    lastSaid[kind] = now;
    fn();
  }

  // Capture phase: several buttons navigate away immediately, so the
  // reaction must fire before the page unloads.
  document.addEventListener('click', function (e) {
    if (welcomeDocked()) return; // language popup owns Mochi: no reactions
    var t = e.target;
    var hit = function (sel) { return t.closest && t.closest(sel); };
    if (hit('#surpriseBtn')) { react('happy', msg('spin'), 3000); return; }
    if (hit('#srDetailsBtn, .detail-link')) { react('love', msg('love'), 2800); flyFx(['❤️', '💖', '💕'], 5); return; }
    if (hit('.cat-card')) { throttled('browse', 9000, function () {
      react('happy', msg('browse'), 3000); }); return; }
    if (hit('.mini-dish')) { throttled('minidish', 6000, function () {
      react('love', 'That looks tasty! 😍', 2400); }); return; }
    if (hit('[data-tc]')) { react('happy', msg('almost'), 2600); jump(); return; }
    if (hit('.nav-cta')) { react('happy', msg('findFood'), 2600); return; }
    if (hit('#findBtn')) { react('happy', msg('finding'), 2600); return; }
    if (hit('#againBtn')) { throttled('again', 8000, function () {
      react('sad', msg('again'), 2600); }); return; }
    if (hit('#locAllowBtn')) { throttled('geo', 15000, function () {
      react('surprised', 'Ooh, finding tasty spots near you! 📍', 2800); }); return; }
    if (hit('#restoGrid .btn-primary, #nearbyGrid .btn-primary')) { throttled('resto', 12000, function () {
      react('happy', msg('thanks'), 3000); flyFx(['🎉', '🌟'], 4); }); return; }
  }, true);

  // /find: recommendations appear -> browse line; error box -> concern
  var result = document.getElementById('result');
  if (result) {
    new MutationObserver(function () {
      if (result.style.display !== 'none') {
        throttled('results', 25000, function () {
          react('happy', msg('browse'), 3000);
        });
      }
    }).observe(result, { attributes: true, attributeFilter: ['style'] });
    var errBox = document.getElementById('error');
    if (errBox) {
      new MutationObserver(function () {
        if (errBox.style.display === 'block') {
          throttled('error', 20000, function () {
            react('sad', msg('error'), 3200);
          });
        }
      }).observe(errBox, { attributes: true, attributeFilter: ['style'] });
    }
    var dishes = document.getElementById('dishes');
    if (dishes) {
      new MutationObserver(function () {
        if (dishes.textContent.indexOf('timed out') !== -1) {
          throttled('timeout', 60000, function () {
            react('sad', msg('mapBusy'), 3400);
          });
        }
      }).observe(dishes, { childList: true, subtree: true, characterData: true });
    }
  }

  // landing: restaurant sections failing to load -> concern
  ['nearbyState', 'trendingState'].forEach(function (id) {
    var box = document.getElementById(id);
    if (!box) return;
    new MutationObserver(function () {
      if (box.textContent.indexOf('Unable to load') !== -1) {
        throttled('state-' + id, 30000, function () {
          react('sad', msg('mapFail'), 3400);
        });
      }
    }).observe(box, { childList: true, subtree: true });
  });

  // uncaught page errors -> concerned Mochi
  addEventListener('error', function () {
    throttled('jserror', 30000, function () {
      react('sad', 'Hm, that didn\'t work — let\'s try once more! 🥺', 3200);
    });
  });

  // ---------------- welcome ----------------
  // Two paths:
  //   first visit  — i18n.js's language popup is up; Mochi docks on its top
  //                  edge and chats until the user picks a language, then
  //                  hops off, falls into the page and introduces itself.
  //   returning    — normal greeting in the saved language.
  var WELCOME = window.__langWelcome || null; // set by i18n.js before mochi.js loads
  var welcomeJoined = false;      // welcomeJoin ran (guards double docking)
  var dockResize = null; // unbinds the popup-dock resize listener after finish
  var welcomeDropDone = false;

  function welcomeJoin() {
    if (welcomeJoined) return true; // one dock, one dock listener, ever
    WELCOME = window.__langWelcome || WELCOME;
    if (!WELCOME) return false;
    // popup already dismissed before this script ran? nothing to dock on
    if (WELCOME.overlay && !document.body.contains(WELCOME.overlay)) {
      window.__langWelcome = null;
      return false;
    }
    welcomeJoined = true;
    clearTimeout(welcomeTimer);
    clearDropTimers();   // cancel any in-flight fall/timers so the dock wins
    dockResize = WELCOME.dock({
      width: W, height: H, moveTo: function (x, y) { place(x, y); },
    });
    setMood('happy');
    root.classList.add('welcome-wait');
    welcomeBlink();
    return true;
  }

  // cute idle while waiting for the language choice: slow breath + blink.
  // Breathing is CSS (mochiWelcomeBreath on the figure, additive to the
  // existing bob); blinking is a brief eyelid overlay element.
  var blinkTimer = null;
  var blinkEl = null;
  function welcomeBlink() {
    if (blinkEl) return;
    blinkEl = document.createElement('span');
    blinkEl.className = 'mochi-blink';
    root.appendChild(blinkEl);
    (function schedule() {
      blinkTimer = setTimeout(function () {
        blinkEl.classList.add('shut');
        setTimeout(function () { blinkEl.classList.remove('shut'); }, 140);
        schedule();
      }, 1800 + Math.random() * 2600);
    })();
  }
  function welcomeStopIdle() {
    root.classList.remove('welcome-wait');
    if (blinkTimer) clearTimeout(blinkTimer);
    if (blinkEl) { blinkEl.remove(); blinkEl = null; }
  }

  function welcomeDrop(afterLanding) {
    if (welcomeDropDone) return;
    welcomeDropDone = true;
    if (dockResize) { removeEventListener('resize', dockResize); dockResize = null; }
    welcomeStopIdle();
    WELCOME = null;
    window.__langWelcome = null;
    // gravity carries Mochi from its dock on the popup card's edge down to
    // its normal interactive corner (bottom-right default). One movement,
    // through the shared controller: a grab cancels it instantly, and the
    // duration is fixed regardless of frame rate — no throttled crawling.
    var targetX = clampX(innerWidth - W() - 18);
    var targetY = clampY(innerHeight - H() - 18);
    jump();
    // one smooth fall with gentle acceleration, sized by distance
    var fallDist = targetY - pos.y;
    var dur = Math.min(1100, 300 + Math.max(0, fallDist) * 1.2);
    startMove('fall', targetX, targetY, dur, easeInQuad, function () {
      // landing squash + stretch, no dizzy: land happy, then intro lines
      root.classList.remove('landing'); void root.offsetWidth;
      if (!REDUCED) root.classList.add('landing');
      anim.recover = setTimeout(function () { root.classList.remove('landing'); }, 480);
      setMood('happy');
      // the wondering + sleep countdowns were paused while docked — re-arm
      // both now that normal (post-welcome) life resumes
      scheduleThink();
      resetIdle();
      // tracked so a re-grab before the intro cancels them cleanly
      if (afterLanding) anim.after = setTimeout(afterLanding, 500);
    });
  }

  // ---------------- welcome ----------------
  setMood('happy');
  var welcomeTimer = setTimeout(function () {
    wave();
    say(msg('welcome'), 3200);
    flyFx(['✨', '💖'], 3);
  }, 700);

  // first-visit: if the language popup is up, take over the welcome flow.
  // i18n.js defers its init to DOMContentLoaded, which fires AFTER this
  // script runs — so __langWelcome may not exist yet here. Retry at
  // DOMContentLoaded (and later if needed) before the 700ms greeting fires.
  if (!welcomeJoin()) {
    var welcomeRetry = function () {
      if (welcomeJoin()) return; // popup owns Mochi now
      // genuinely no popup (returning visitor): keep the normal greeting
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', welcomeRetry, { once: true });
    } else {
      setTimeout(welcomeRetry, 0);
    }
  }

  // ---------------- public API (future cart / checkout hooks) ----------------
  window.Mochi = {
    react: react,
    say: say,
    setMood: setMood,
    hearts: function () { flyFx(['❤️', '💖', '💕'], 6); },
    hide: function () { root.style.display = 'none'; },
    show: function () { root.style.display = ''; },
    // welcome-experience hooks (used by i18n.js's language popup)
    SPEECH: SPEECH,
    // index into the trilingual SPEECH rows for the CURRENT site language
    langIdx: function () {
      var l = window.I18N ? window.I18N.lang : 'en';
      return l === 'ms' ? 0 : l === 'zh' ? 2 : 1;
    },
    width: W,
    height: H,
    moveTo: function (x, y) { place(x, y); },
    welcomeJoin: welcomeJoin,
    welcomeDrop: welcomeDrop,
    welcomeCtl: function () { return WELCOME || window.__langWelcome; },
  };
})();
