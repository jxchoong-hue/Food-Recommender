/* ====================================================================
   i18n — trilingual support (Bahasa Melayu, English, 简体中文).
   Centralised dictionary + live DOM re-render via data-i18n attributes.
   - Language choice persists in localStorage ('ff-lang').
   - English is the default on first visit (a one-time welcome popup
     lets the user pick immediately).
   - Dish names are never translated (Nasi Lemak stays Nasi Lemak);
     dish DESCRIPTIONS use /data translations composed from a phrase
     dictionary (see dish-i18n.js, generated server-side into the
     dishes.json fields description_ms / description_zh).
   ==================================================================== */
(function () {
  'use strict';
  if (window.__i18nLoaded) return;
  window.__i18nLoaded = true;

  var LANGS = [
    { key: 'ms', label: 'Bahasa Melayu', icon: '🇲🇾' },
    { key: 'en', label: 'English (UK)', icon: 'ᴇɴɢ' },
    { key: 'zh', label: '中文 (简体)', icon: '🇨🇳' },
  ];

  // ---------------- dictionary ----------------
  // every entry: [Bahasa Melayu, English, 中文]
  var D = {
    // nav (both pages)
    'nav.home': ['Laman Utama', 'Home', '首页'],
    'nav.discover': ['Temui Makanan', 'Discover Food', '发现美食'],
    'nav.restaurants': ['Restoran', 'Restaurants', '餐厅'],
    'nav.promos': ['Promosi', 'Promotions', '优惠'],
    'nav.about': ['Tentang Kami', 'About Us', '关于我们'],
    'nav.find': ['Cari Makanan Saya', 'Find My Food', '帮我找美食'],
    'nav.surprise': ['Kejutkan Saya 🎡', 'Surprise Me 🎡', '给我惊喜 🎡'],
    'nav.terms': ['Terma & Syarat', 'Terms & Conditions', '条款与条件'],

    // footer
    'footer.tagline': [
      'Prototaip penemuan makanan Malaysia yang mesra — makanan sedap, hati gembira, tanpa teka-teki.',
      "Malaysia's friendly food discovery prototype — good food, great mood, zero guesswork.",
      '马来西亚友好美食探索原型 — 美食相伴，心情愉悦，无需猜测。',
    ],
    'footer.explore': ['Terokai', 'Explore', '探索'],
    'footer.support': ['Sokongan', 'Support', '支持'],
    'footer.contact': ['Hubungi', 'Contact', '联系我们'],
    'footer.kl': ['Kuala Lumpur, Malaysia', 'Kuala Lumpur, Malaysia', '马来西亚吉隆坡'],
    'footer.rights': ['© 2026 FoodFinder · Jom Bina Hackathon 2026', '© 2026 FoodFinder · Jom Bina Hackathon 2026', '© 2026 FoodFinder · Jom Bina Hackathon 2026'],
    'footer.demoNote': [
      'Promosi yang dipaparkan ialah data contoh demo.',
      'Promotions shown are demo sample data.',
      '所示优惠为演示示例数据。',
    ],

    // language selector
    'lang.label': ['Bahasa', 'Language', '语言'],
    'lang.title': ['Pilih Bahasa Anda', 'Choose Your Language', '选择您的语言'],
    'lang.welcome': [
      'Selamat datang ke FoodFinder! Pilih bahasa pilihan anda.',
      'Welcome to FoodFinder! Please choose your preferred language.',
      '欢迎来到 FoodFinder！请选择您的语言。',
    ],
    'lang.continue': ['Teruskan', 'Continue', '继续'],

    // landing hero
    'hero.eyebrow': ['Platform Penemuan Makanan Malaysia', ' Malaysia\u2019s Food Discovery Platform', '马来西亚美食发现平台'],
    'hero.h1a': ['Makanan Sedap, Hati Gembira.', 'Good Food, Great Mood.', '美食相伴，心情愉悦。'],
    'hero.h1b': ['Jom Cari Kegemaran Baru Anda!', "Let's Find Your Next Favourite!", '寻找您的下一个最爱！'],
    'hero.sub': [
      'Temui juadah lazat, terokai restoran tempatan, dan cari makanan sempurna untuk selera anda.',
      'Discover delicious meals, explore local restaurants, and find the perfect food for your cravings.',
      '发现美味佳肴，探索本地餐厅，找到满足您渴望的完美美食。',
    ],
    'hero.explore': ['Terokai Restoran', 'Explore Restaurants', '探索餐厅'],
    'hero.find': ['Cari Makanan Saya', 'Find My Food', '帮我找美食'],
    'hero.dishes': ['Juadah terpilih', 'Dishes curated', '精选菜肴'],
    'hero.cuisines': ['Masakan diliputi', 'Cuisines covered', '涵盖菜系'],
    'hero.rating': ['Purata penilaian pengguna', 'Avg. user rating', '用户平均评分'],
    'hero.trending': ['Popular di KL', 'Trending in KL', '吉隆坡热门'],
    'hero.loved': ['Digemari penggemar makanan', 'Loved by foodies', '美食爱好者喜爱'],

    // surprise section
    'surprise.eyebrow': ['Tak Boleh Memilih?', "Can't Decide?", '难以抉择？'],
    'surprise.h2a': ['Lapar? Biar', 'Feeling Hungry? Let', '肚子饿了？让'],
    'surprise.h2b': ['Nasib Tentukan!', 'Fate Decide!', '命运来决定！'],
    'surprise.sub': [
      'Satu pusingan roda makanan dan nasib memilih juadah seterusnya daripada menu penuh kami. Tanpa tapisan, tanpa susah — hanya peluang yang lazat.',
      'One spin of the food roulette and destiny picks your next meal from our full menu of curated dishes. No filters, no fuss — just delicious chance.',
      '转动美食轮盘，命运将从我们的完整菜单中为您挑选下一餐。无需筛选，毫不费力 — 只有美味的惊喜。',
    ],
    'surprise.cta': ['Saya Lapar, Hejut Saya!', "I'm Feeling Hungry, Surprise Me!", '我饿了，给我惊喜！'],
    'surprise.ctaSub': ['Rasa berani? Cuba nasib anda!', 'Feeling adventurous? Give it a spin!', '想要冒险？转一下吧！'],
    'surprise.picking': ['🎲 Memilih juadah…', '🎲 Picking dishes…', '🎲 正在挑选菜肴…'],
    'roulette.title': ['Roda', 'Roulette!', '轮盘！'],
    'roulette.titleA': ['Roda Makanan', 'Food Roulette!', '幸运转盘！'],
    'roulette.sub': ['Satu pusingan, satu takdir yang lazat…', 'One spin, one delicious destiny…', '一次旋转，一个美味命运…'],
    'roulette.lucky': ['Pilihan Bertuah Hari Ini', "Today's Lucky Pick", '今日幸运之选'],
    'roulette.details': ['Lihat Butiran →', 'View Details →', '查看详情 →'],
    'roulette.again': ['🔁 Cuba Lagi', '🔁 Try Again', '🔁 再试一次'],
    'roulette.tryAgain': ['Cuba Lagi', 'Try Again', '再试一次'],

    // promos section
    'promos.eyebrow': ['Tawaran Eksklusif', 'Exclusive Offers', '独家优惠'],
    'promos.h2a': ['Tawaran Panas &', 'Hot Deals &', '热门优惠与'],
    'promos.h2b': ['Promosi Eksklusif', 'Exclusive Promotions', '独家促销'],
    'promos.sub': [
      'Contoh tawaran dari sekitar kejiranan — semak tempoh sah bagi setiap tawaran dan sahkan dengan restoran.',
      "Sample offers from around the neighbourhood — check each deal's validity and confirm with the restaurant.",
      '来自周边的优惠示例 — 查看每项优惠的有效期并与餐厅确认。',
    ],
    'promos.badge.limited': ['MASA TERHAD', 'LIMITED TIME', '限时优惠'],
    'promos.badge.popular': ['TAWARAN POPULAR', 'POPULAR DEAL', '热门优惠'],
    'promos.deal1.title': ['Diskaun 20% Juadah Terpilih', '20% OFF Selected Meals', '精选餐点八折优惠'],
    'promos.deal1.resto': ['Warung Nasi Lemak Wanita', 'Warung Nasi Lemak Wanita', 'Warung Nasi Lemak Wanita'],
    'promos.deal1.desc': [
      'Nikmati diskaun 20% untuk set nasi lemak signature mereka — ayam rangup, nasi beraroma kelapa dan sambal.',
      'Enjoy 20% off their signature nasi lemak sets — crispy chicken, fragrant coconut rice and sambal.',
      '享受招牌椰浆饭套餐八折优惠 — 脆皮炸鸡、香浓椰香米饭和参巴酱。',
    ],
    'promos.deal1.valid': ['🗓 Sah: 1 – 31 Dis 2026', '🗓 Valid: 1 – 31 Dec 2026', '🗓 有效期：2026年12月1日至31日'],
    'promos.deal2.title': ['Beli 1 Percuma 1', 'Buy 1 Free 1', '买一送一'],
    'promos.deal2.resto': ['Uncle Lim Char Kway Teow', 'Uncle Lim Char Kway Teow', 'Uncle Lim 炒粿条'],
    'promos.deal2.desc': [
      'Dua pinggan wok-hei dengan harga satu, hari bekerja selepas pukul 3 petang. Dalam sahaja.',
      'Two plates of wok-hei goodness for the price of one, weekdays after 3pm. Dine-in only.',
      '平日下午三点后，一份价钱享两碟锅气美食。仅限堂食。',
    ],
    'promos.deal2.valid': ['🗓 Sah: Isn–Jum, 3pm – 6pm', '🗓 Valid: Mon–Fri, 3pm – 6pm', '🗓 有效期：周一至周五，下午3点至6点'],
    'promos.deal3.title': ['Tawaran Makan Tengah Hari RM5', 'RM5 Lunch Deal', 'RM5 午餐优惠'],
    'promos.deal3.resto': ['Mamak Corner Bangsar', 'Mamak Corner Bangsar', 'Mamak Corner Bangsar'],
    'promos.deal3.desc': [
      'Set makan tengah hari roti canai + teh tarik pada harga RM5. Kombinasi klasik Malaysia, pada setiap waktu makan tengah hari bekerja.',
      'Roti canai + teh tarik lunch set at RM5. The classic Malaysian combo, any weekday lunch hour.',
      'RM5 享用印度煎饼 + 拉茶午餐套餐。经典马来西亚组合，平日晚午餐时段供应。',
    ],
    'promos.deal3.valid': ['🗓 Sah: 1 – 15 Dis 2026', '🗓 Valid: 1 – 15 Dec 2026', '🗓 有效期：2026年12月1日至15日'],
    'promos.viewDeal': ['Lihat Tawaran', 'View Deal', '查看优惠'],
    'promos.demoNote': [
      '⚠️ <b>Data demo:</b> promosi yang dipaparkan adalah kandungan contoh untuk prototaip ini, bukan tawaran sebenar yang disahkan — lihat <a href="#terms" style="text-decoration:underline">Terma & Syarat</a>.',
      '⚠️ <b>Demo data:</b> promotions shown are sample content for this prototype, not verified live offers — see <a href="#terms" style="text-decoration:underline">Terms &amp; Conditions</a>.',
      '⚠️ <b>演示数据：</b>所示优惠为本原型的示例内容，非经核实的实际优惠 — 请参阅<a href="#terms" style="text-decoration:underline">条款与条件</a>。',
    ],

    // categories section
    'cats.eyebrow': ['Cari Ikut Selera', 'Browse by Craving', '按口味浏览'],
    'cats.h2a': ['Kategori Makanan', 'Popular Food', '热门美食'],
    'cats.h2b': ['Popular', 'Categories', '分类'],
    'cats.sub': [
      'Sentuh satu kategori untuk melihat semua juadah kami — di sini sahaja, tanpa bertukar halaman.',
      'Tap a category to see every dish we have for it — right here, no page change.',
      '点击分类即可查看我们的所有菜肴 — 就在此处，无需跳转页面。',
    ],
    'cats.tap': ['▾ sentuh untuk lihat', '▾ tap to view', '▾ 点击查看'],
    'cats.dishes': ['hidangan', 'dishes', '道菜品'],
    'cats.close': ['✕ Tutup', '✕ Close', '✕ 关闭'],
    'cats.noDishes': ['tiada juadah lagi, akan datang!', 'no dishes yet, more coming soon!', '暂无菜肴，敬请期待！'],

    // location banner
    'loc.title': ['Temui Makanan Sedap Berdekatan!', 'Discover Great Food Near You!', '探索您附近的美食！'],
    'loc.sub': [
      'Benarkan akses lokasi supaya kami dapat mencari restoran popular dan tempat makan bermutu tinggi di sekitar anda.',
      'Allow location access so we can find popular restaurants and highly rated food spots around you.',
      '允许访问您的位置，以便我们为您寻找附近热门且高评价的美食地点。',
    ],
    'loc.allow': ['Benarkan Lokasi', 'Allow Location', '允许定位'],
    'loc.manual': ['Masukkan Lokasi Manual', 'Enter Location Manually', '手动输入位置'],
    'loc.near': ['Paparkan restoran berdekatan', 'Showing restaurants near', '显示附近的餐厅：'],
    'loc.both': ['Kedua-dua bahagian restoran di bawah menggunakan lokasi ini. Tukar pada bila-bila masa.', 'Both restaurant sections below use this location. Change it anytime.', '下方两个餐厅部分均使用此位置。可随时更改。'],
    'loc.detecting': ['Mengesan lokasi anda…', 'Detecting your location…', '正在检测您的位置…'],
    'loc.find': ['Cari', 'Find', '查找'],
    'loc.change': ['Tukar Lokasi', 'Change Location', '更改位置'],
    'loc.refresh': ['↻ Muat Semula Cadangan', '↻ Refresh Recommendations', '↻ 刷新推荐'],
    'loc.gps': ['dikesan', 'detected', '已检测'],
    'loc.entered': ['dimasukkan manual', 'entered manually', '手动输入'],
    'loc.suggestionPh': ['cth. Petaling Jaya, 47400, atau Bukit Bintang', 'e.g. Petaling Jaya, 47400, or Bukit Bintang', '例如：八打灵再也、47400 或 武吉免登'],

    // restaurant sections
    'resto.nearby.eyebrow': ['Bermutu Tinggi Berdekatan', 'Highly Rated Nearby', '附近高分推荐'],
    'resto.nearby.h2a': ['Bermutu Tinggi', 'Highly Rated', '高分'],
    'resto.nearby.h2b': ['Berdekatan', 'Nearby', '附近推荐'],
    'resto.nearby.sub': [
      'Tempat makan paling dinilai di sekitar lokasi anda, disusun ikut penilaian, populariti dan jarak.',
      'The best-reviewed food venues around your location, ranked by rating, popularity and distance.',
      '您位置附近评价最佳的美食地点，按评分、人气和距离排序。',
    ],
    'resto.trending.eyebrow': ['Kegemaran Tempatan', 'Local Favourites', '本地最爱'],
    'resto.trending.h2a': ['Popular &', 'Trending &', '热门与'],
    'resto.trending.h2b': ['Disyorkan', 'Recommended', '推荐'],
    'resto.trending.sub': [
      'Tempat popular berdekatan — tempat dengan tag masakan, waktu pembukaan dan penerangan dalam OpenStreetMap.',
      'Popular local spots near you — places with cuisine tags, opening hours and descriptions in OpenStreetMap.',
      '您附近的热门地点 — 含菜系标签、营业时间和 OpenStreetMap 描述。',
    ],
    'resto.view': ['Lihat Restoran 📍', 'View Restaurant 📍', '查看餐厅 📍'],
    'resto.noRating': ['Tiada data penilaian', 'No rating data', '暂无评分数据'],
    'resto.kmAway': ['km jauhnya', 'km away', '公里外'],
    'resto.nearYou': ['berdekatan lokasi anda.', 'near your location.', '就在您附近。'],
    'resto.badge.nearby': ['Bermutu Tinggi', 'Highly Rated', '高分推荐'],
    'resto.badge.popular': ['Popular Berdekatan', 'Popular Nearby', '附近热门'],
    'resto.noPhoto': ['Tiada gambar', 'No photo available', '暂无图片'],
    'resto.searching': [
      'Mencari tempat makan terbaik berdekatan…',
      'Finding the best food spots near you…',
      '正在寻找您附近的最佳美食地点…',
    ],
    'resto.searchingSub': [
      'Mencari restoran sebenar dalam OpenStreetMap berdekatan',
      'Searching OpenStreetMap for real restaurants around',
      '正在通过 OpenStreetMap 搜索您附近的真实餐厅',
    ],
    'resto.none': ['Tiada restoran ditemui berdekatan.', 'No restaurants found nearby.', '附近未找到餐厅。'],
    'resto.noneSub': [
      'Coba muat semula untuk meluaskan kawasan carian, atau masukkan lokasi lain.',
      'Try refreshing to expand the search area, or enter a different location.',
      '尝试刷新以扩大搜索范围，或输入其他位置。',
    ],
    // genuine zero-results state ("Coming Soon!") — never used for API errors,
    // which keep resto.loadFail so failures are never shown as "no results"
    'resto.comingSoon': ['Segera Hadir!', 'Coming Soon!', '即将上线！'],
    'resto.comingSoonSub': [
      'Kami sedang berusaha membawa lebih banyak tempat makan lazat kepada anda. Layari lagi nanti!',
      'We\u2019re working on bringing more delicious places to you. Check back soon!',
      '我们正在为您带来更多美味的去处，敬请期待！',
    ],
    'resto.loadFail': ['Tidak dapat memuatkan restoran sekarang.', 'Having trouble loading restaurants right now.', '目前无法加载餐厅。'],
    'resto.loadFailSub': [
      'Perkhidmatan peta sibuk — sila cuba lagi sebentar dengan butang Muat Semula.',
      'Please try again in a moment with the Refresh button.',
      '地图服务繁忙 — 请稍后使用刷新按钮重试。',
    ],
    'resto.cached': [
      '📡 Data peta langsung tidak tersedia sekarang — menunjukkan hasil tersimpan baru-baru ini untuk kawasan ini.',
      '📡 Live map data is unavailable right now — showing recently saved results for this area.',
      '📡 实时地图数据暂不可用 — 正在显示此区域最近保存的结果。',
    ],
    'resto.retrySub': [
      'Perkhidmatan peta sibuk — mencuba pelayan lain…',
      'The map service is busy — trying other servers…',
      '地图服务繁忙 — 正在尝试其他服务器…',
    ],

    // terms & about
    'terms.eyebrow': ['Sila Baca', 'Please Read', '请阅读'],
    'terms.h2a': ['Terma &', 'Terms &', '条款与'],
    'terms.h2b': ['Syarat', 'Conditions', '条件'],
    'about.eyebrow': ['Kisah Kami', 'Our Story', '我们的故事'],
    'about.h2a': ['Tentang', 'About', '关于'],
    'about.h2b': ['FoodFinder', 'FoodFinder', 'FoodFinder'],
    'about.text': [
      'FoodFinder ialah prototaip penemuan makanan dibina untuk <b>Jom Bina Hackathon 2026</b>. Kami padankan selera, tahap pedas, diet dan bajet anda dengan juadah terpilih, kemudian tunjukkan tempat sebenar berdekatan — dari restoran hingga gerai mamak — menggunakan data OpenStreetMap. Makanan sedap tidak sepatutnya susah dicari.',
      'FoodFinder is a food discovery prototype built for <b>Jom Bina Hackathon 2026</b>. We match your tastes, spice level, diet and budget to curated dishes, then point you to real nearby places — from restaurants to mamak stalls — using OpenStreetMap data. Good food shouldn\u2019t be hard to find.',
      'FoodFinder 是为<b> Jom Bina Hackathon 2026 </b>打造的美食探索原型。我们将您的口味、辣度、饮食习惯和预算与精选菜肴匹配，并通过 OpenStreetMap 数据为您指向附近的真实地点 — 从餐厅到嘛嘛档。美食不应难以寻找。',
    ],
    'terms.items': [
      [
        'Promosi yang dipaparkan tertakluk kepada ketersediaan dan pengesahan restoran.',
        'Promotions displayed are subject to availability and restaurant confirmation.',
        '所示优惠视供应情况及餐厅确认而定。',
      ],
      [
        'Harga promosi dan diskaun boleh berubah tanpa notis terdahulu.',
        'Promotion prices and discounts may change without prior notice.',
        '优惠价格和折扣可能随时变更，恕不另行通知。',
      ],
      [
        'Setiap promosi tertakluk kepada tempoh sah yang dinyatakan.',
        'Each promotion is subject to its stated validity period.',
        '每项优惠均以其注明的有效期为准。',
      ],
      [
        'Sesetengah promosi mungkin hanya terpakai untuk item menu terpilih.',
        'Some promotions may only apply to selected menu items.',
        '部分优惠可能仅适用于指定菜单项。',
      ],
      [
        'Promosi tidak boleh digabungkan melainkan dinyatakan secara jelas.',
        'Promotions cannot be combined unless explicitly stated.',
        '除非明确说明，优惠不可叠加使用。',
      ],
      [
        'Pengguna harus mengesahkan butiran promosi terus dengan restoran sebelum memesan.',
        'Users should confirm promotion details directly with the restaurant before ordering.',
        '用户应在订购前直接与餐厅确认优惠详情。',
      ],
      [
        'Penilaian dan cadangan restoran disediakan untuk tujuan rujukan.',
        'Restaurant ratings and recommendations are provided for reference purposes.',
        '餐厅评分和推荐仅供参考。',
      ],
      [
        'Platform tidak menjamin ketersediaan restoran atau tawaran promosi.',
        'The platform does not guarantee restaurant availability or promotional offers.',
        '本平台不保证餐厅的营业状态或促销优惠。',
      ],
      [
        'Pengguna mesti memberikan maklumat yang tepat semasa menggunakan platform.',
        'Users must provide accurate information when using the platform.',
        '用户在使用本平台时必须提供准确信息。',
      ],
    ],
    'terms.note': [
      'Terma ini disediakan untuk tujuan maklumat sahaja — tiada pengakuan diperlukan untuk menggunakan FoodFinder.',
      'These terms are provided for information only — no acknowledgement is needed to use FoodFinder.',
      '这些条款仅供参考 — 使用 FoodFinder 无需确认。',
    ],

    // ---- /find wizard ----
    'find.eyebrow': ['Ajak Penemuan Makanan', 'Food Discovery Wizard', '美食发现向导'],
    'find.h1a': ["Jom Cari Sesuatu", "Let's Find Something", '让我们寻找'],
    'find.h1b': ['Sedap!', 'Delicious!', '美味佳肴！'],
    'find.sub': [
      'Beritahu kami apa yang anda rasa, dan kami carikan makanan yang sempurna untuk anda.',
      "Tell us what you're craving, and we'll find the perfect food for you.",
      '告诉我们您想吃什么，我们将为您找到完美的美食。',
    ],
    'find.locating': ['📍 Mengesan lokasi anda…', '📍 Locating you…', '📍 正在定位…'],
    'find.located': ['📍 Lokasi dikongsi', '📍 Location shared', '📍 已共享位置'],
    'find.locOff': ['📍 Lokasi mati', '📍 Location off', '📍 定位已关闭'],
    'find.locUnavailable': ['📍 Lokasi tidak tersedia', '📍 Location unavailable', '📍 定位不可用'],

    // steps
    'find.step1': ['Masakan', 'Cuisine', '菜系'],
    'find.step2': ['Rasa & Diet', 'Taste & Diet', '口味与饮食'],
    'find.step3': ['Sentuhan Akhir', 'Final Touches', '最后细节'],

    // step 1
    'find.halalPref': ['🕌 Pilihan Halal', '🕌 Halal Preference', '🕌 清真偏好'],
    'find.halalHint': [
      'Terpakai untuk padanan anda <em>dan</em> roda Hejut Saya. Berdasarkan bahan, bukan pensijilan.',
      'Applies to your matches <em>and</em> the Surprise Me roulette. Based on ingredients, not certification.',
      '适用于您的匹配结果<em>以及</em>惊喜轮盘。基于食材判断，非官方认证。',
    ],
    'find.cuisineSel': ['🍴 Pilihan Masakan', '🍴 Cuisine Selection', '🍴 菜系选择'],
    'find.foodType': ['🥡 Jenis Makanan', '🥡 Food Type', '🥡 美食类型'],
    'find.foodTypeHint': [
      'Bukan terikat pada mana-mana negara — fikirkan Makanan Segera, Makanan Laut, BBQ dan banyak lagi.',
      'Not tied to any country — think Fast Food, Seafood, BBQ and more.',
      '不局限于任何国家 — 包括快餐、海鲜、烧烤等。',
    ],
    'find.grpAsian': ['Asia', 'Asian', '亚洲'],
    'find.grpWestern': ['Barat', 'Western', '西式'],
    'find.grpIndian': ['India & Timur Tengah', 'India & Middle Eastern', '印度与中东'],
    'find.grpOthers': ['Lain-lain', 'Others', '其他'],

    // step 2
    'find.taste': ['👌 Profil Rasa', '👅 Taste Profile', '👅 口味偏好'],
    'find.diet': ['🥦 Pilihan Diet (benda untuk dielak)', '🥦 Dietary Preferences (things to avoid)', '🥦 饮食偏好（需避免的食物）'],

    // step 3
    'find.budget': ['💰 Bajet seorang', '💰 Budget per person', '💰 每人预算'],
    'find.budgetHint': [
      'Luncur untuk tetapkan perbelanjaan — RM5 hingga RM200.',
      'Slide to set how much you\u2019d like to spend — RM5 to RM200.',
      '滑动设置您的消费金额 — RM5 至 RM200。',
    ],
    'find.spice': ['Tahap pedas', 'spice', '辣度'],
    'find.spiceFull': ['🌶️ Tahap pedas pilihan', '🌶️ Preferred spice level', '🌶️ 辣度偏好'],
    'find.meal': ['🕐 Jenis waktu makan', '🕐 Meal type', '🕐 用餐时段'],
    'find.location': ['📍 Lokasi', '📍 Location', '📍 位置'],
    'find.locMsg': [
      'Menyemak lokasi anda — kami bertanya ketika anda membuka laman, jadi cadangan sedia ketika juadah anda tampil.',
      'Checking your location — we asked when you opened the site, so suggestions are ready when your dishes are.',
      '正在检查您的位置 — 打开网站时已向您询问，菜肴显示时推荐随即就绪。',
    ],
    'find.locShare': ['Kongsi lokasi', 'Share location', '共享位置'],
    'find.locShared': [
      '📍 Lokasi dikongsi — kami akan cadangkan restoran berdekatan (',
      '📍 Location shared — we\u2019ll suggest restaurants near you (',
      '📍 已共享位置 — 我们将推荐您附近的餐厅（',
    ],
    'find.locDeclined': [
      'Tak mengapa — lokasi ditolak. Keputusan akan dipaparkan tanpa cadangan restoran.',
      'No worries — location declined. Results will show without restaurant suggestions.',
      '没关系 — 定位被拒绝。结果将不含餐厅推荐。',
    ],
    'find.locFail': [
      'Tidak dapat dapatkan lokasi (',
      'Could not get your location (',
      '无法获取您的位置（',
    ],
    'find.locRestry': ['Cuba lagi', 'Try again', '重试'],
    'find.locRetryBtn': ['Cuba semula lokasi', 'Retry location', '重试定位'],

    // buttons
    'find.back': ['← Kembali', '← Back', '← 返回'],
    'find.next': ['Seterusnya →', 'Next →', '下一步 →'],
    'find.reset': ['↺ Set Semula Tapisan', '↺ Reset Filters', '↺ 重置筛选'],
    'find.find': ['✨ Cari Makanan Saya', '✨ Find My Food', '✨ 帮我找美食'],
    'find.finding': ['Mencari...', 'Finding...', '正在查找...'],
    'find.changePrefs': ['← Tukar pilihan saya', '← Change my preferences', '← 更改我的偏好'],
    'find.cheer': [
      'Juadah <em>kegemaran baru</em> anda hanya satu klik! 🍀',
      'Your next <em>favourite meal</em> is just one click away! 🍀',
      '您的<em>下一顿最爱美食</em>只需一次点击！🍀',
    ],

    // results
    'res.h2a': ['Padanan Makanan', 'Your Food', '您的美食'],
    'res.h2b': ['Anda! 🎉', 'Matches! 🎉', '匹配结果！🎉'],
    'res.basedOn': ['Berdasarkan pilihan anda — ', 'Based on your preferences — ', '根据您的偏好 — '],
    'res.hereAre': [
      ' — inilah juadah yang kami rasa anda akan suka:',
      ' — here are the dishes we think you\u2019ll love:',
      ' — 这些是我们认为您会喜欢的菜肴：',
    ],
    'res.food': ['masakan', 'food', '美食'],
    'res.flavours': ['rasa', 'flavours', '口味'],
    // composed phrases (natural word order per language)
    'res.cuisineLine': ['masakan {v}', '{v} food', '{v}'],
    'res.tasteLine': ['rasa {v}', '{v} flavours', '{v}口味'],
    'res.spiceLine': ['tahap pedas {v}', '{v} spice', '{v}辣度'],
    'res.mealLine': ['untuk {v}', 'for {v}', '适合{v}'],
    'res.andMore': ['dan banyak lagi', 'and more', '等更多'],
    'res.spice': ['pedas', 'spice', '辣度'],
    'res.for': ['untuk', 'for', '适合'],
    'res.viewDetails': ['Lihat Butiran →', 'View Details →', '查看详情 →'],
    'res.noMatch.title': ['Tiada juadah sepadan ditemui', 'No matching dishes found', '未找到匹配的菜肴'],
    'res.noMatch.text': [
      'Tapisan anda terlalu khusus — cuba buang satu atau dua masakan, atau longgarkan keperluan diet anda.',
      'Your filters are a little too specific — try removing a cuisine or two, or loosen your dietary needs.',
      '您的筛选条件过于具体 — 尝试减少一两个菜系，或放宽饮食要求。',
    ],
    'res.noMatch.btn': ['↺ Laraskan Tapisan Saya', '↺ Adjust My Filters', '↺ 调整我的筛选'],
    'res.geoSuggest': [
      '📍 Kongsi lokasi anda untuk lihat restoran berdekatan yang menghidangkan juadah ini.',
      '📍 Share your location to see restaurants near you that serve these dishes.',
      '📍 共享您的位置，查看附近供应这些菜肴的餐厅。',
    ],
    'res.geoBlocked': [
      '📍 Lokasi disekat untuk laman ini. Klik ikon 🔒 pada bar alamat, tetapkan Lokasi kepada "Benarkan", kemudian tekan Cuba Semula — cadangan restoran akan dipaparkan.',
      '📍 Location is blocked for this site. Click the 🔒 lock icon in the address bar, set Location to "Allow", then press Retry — restaurant suggestions will appear.',
      '📍 此网站的定位已被阻止。点击地址栏的 🔒 图标，将位置设为"允许"，然后按重试 — 餐厅推荐将会显示。',
    ],

    // dish modal
    'modal.taste': ['Profil Rasa:', 'Taste Profile:', '口味特征：'],
    'modal.goodFor': ['Sesuai untuk:', 'Good for:', '适合：'],
    'modal.anytime': ['bila-bila masa', 'any time', '任何时间'],
    'modal.contains': ['Mengandungi:', 'Contains:', '含有：'],
    'modal.vegetarian': ['🌱 Vegetarian', '🌱 Vegetarian', '🌱 素食'],
    'modal.noSpice': ['Tiada pedas', 'No spice', '不辣'],
    'modal.balanced': ['seimbang', 'balanced', '均衡'],
    'modal.tasteAny': ['seimbang', 'balanced', '均衡'],
    // halal
    'halal.halal': ['Halal', 'Halal', '清真'],
    'halal.nonhalal': ['Bukan Halal', 'Non-Halal', '非清真'],
    'halal.unverified': ['Tidak Disahkan', 'Unverified', '未核实'],
    'halal.all': ['Semua Makanan', 'All Food', '所有美食'],
    'halal.note': [
      'Status berdasarkan bahan yang diketahui — bukan pensijilan rasmi. Pilihan Halal bebas dari daging babi & alkohol;',
      'Status is based on known ingredients — not official certification. Halal picks are free of pork &amp; alcohol;',
      '状态基于已知食材判断 — 非官方认证。清真选项不含猪肉和酒精；',
    ],
    'halal.unverifiedNote': [' bermaksud sumber daging tidak diketahui.', ' unverified means the meat source is unknown.', ' 表示肉类来源不明。'],

    // spice labels
    'spice.none': ['Tiada 😌', 'None 😌', '不辣 😌'],
    'spice.mild': ['Ringan', 'Mild', '微辣'],
    'spice.medium': ['Sederhana', 'Medium', '中辣'],
    'spice.hot': ['Pedas', 'Hot', '辣'],
    'spice.fire': ['Api 🔥', 'Fire 🔥', '超辣 🔥'],

    // tastes
    'taste.sweet': ['manis', 'sweet', '甜'],
    'taste.savory': ['masin', 'savory', '咸香'],
    'taste.sour': ['masam', 'sour', '酸'],
    'taste.spicy': ['pedas', 'spicy', '辣'],
    'taste.umami': ['umami', 'umami', '鲜味'],
    'taste.fresh': ['segar', 'fresh', '清爽'],
    'taste.creamy': ['krim', 'creamy', '奶香'],
    'taste.smoky': ['asap', 'smoky', '烟熏'],
    // diets
    'diet.vegetarian': ['vegetarian', 'vegetarian', '素食'],
    'diet.vegan': ['vegan', 'vegan', '纯素'],
    'diet.glutenfree': ['tanpa gluten', 'gluten-free', '无麸质'],
    'diet.dairyfree': ['tanpa tenusu', 'dairy-free', '无乳制品'],
    'diet.peanutfree': ['tanpa kacang', 'peanut-free', '无花生'],
    'diet.fishfree': ['tanpa ikan', 'fish-free', '无鱼'],
    'diet.shellfishfree': ['tanpa kerang', 'shellfish-free', '无贝类'],
    // meals
    'meal.breakfast': ['sarapan', 'breakfast', '早餐'],
    'meal.lunch': ['makan tengah hari', 'lunch', '午餐'],
    'meal.dinner': ['makan malam', 'dinner', '晚餐'],
    'meal.dessert': ['pencuci mulut', 'dessert', '甜点'],
    'meal.snack': ['makanan ringan', 'snack', '小吃'],
    // categories
    'cat.fastfood': ['Makanan Segera', 'Fast Food', '快餐'],
    'cat.seafood': ['Makanan Laut', 'Seafood', '海鲜'],
    'cat.vegetarian': ['Vegetarian', 'Vegetarian', '素食'],
    'cat.vegan': ['Vegan', 'Vegan', '纯素'],
    'cat.bbq': ['BBQ / Bakar', 'BBQ / Grill', '烧烤'],
    'cat.steakhouse': ['Restoran Steak', 'Steakhouse', '牛排馆'],
    'cat.buffet': ['Bufet', 'Buffet', '自助餐'],
    'cat.fusion': ['Fusion', 'Fusion', '融合菜'],
    'cat.desserts': ['Pencuci Mulut', 'Desserts', '甜点'],
    'cat.beverages': ['Minuman', 'Beverages', '饮品'],

    // errors
    'err.recommend': ['Tidak dapat mendapatkan cadangan: ', 'Could not get recommendations: ', '无法获取推荐：'],    'err.finding': ['Sedang mencari...', 'Finding...', '正在查找...'],

    // roulette overlay extras
    'roulette.soundOn': ['🔊', '🔊', '🔊'],
    'roulette.mute': ['Bisukan', 'Mute', '静音'],

    // geo banner (results)
    'res.geoBtn': ['Kongsi lokasi', 'Share location', '共享位置'],

    // ---- shared UI strings used by JS-rendered content ----
    // match percentage / result badges
    'res.match': ['padanan', 'match', '匹配'],
    // categories section (landing)
    'cat.Malaysian': ['Masakan Malaysia', 'Malaysian', '马来西亚美食'],
    'cat.Chinese': ['Masakan Cina', 'Chinese', '中式美食'],
    'cat.Japanese': ['Masakan Jepun', 'Japanese', '日式美食'],
    'cat.Korean': ['Masakan Korea', 'Korean', '韩式美食'],
    'cat.Western': ['Masakan Barat', 'Western', '西式美食'],
    'cat.Thai': ['Masakan Thai', 'Thai', '泰式美食'],
    'cat.Indian': ['Masakan India', 'Indian', '印度美食'],
    // landing card display names (multi-word keys for the CATEGORIES list)
    'cat.Fast Food': ['Makanan Segera', 'Fast Food', '快餐'],
    'cat.Desserts': ['Pencuci Mulut', 'Desserts', '甜点'],
    'cat.Beverages': ['Minuman', 'Beverages', '饮品'],
    // category card taglines
    'cats.tag.Malaysian': ['nasi lemak dan lain-lain', 'nasi lemak & more', '椰浆饭等'],
    'cats.tag.Chinese': ['kegemaran kuali', 'wok favourites', '炒锅最爱'],
    'cats.tag.Japanese': ['sushi & ramen', 'sushi & ramen', '寿司和拉面'],
    'cats.tag.Korean': ['BBQ & bibimbap', 'BBQ & bibimbap', '韩式烧烤和拌饭'],
    'cats.tag.Western': ['burger & stik', 'burgers & steaks', '汉堡和牛排'],
    'cats.tag.Thai': ['pedas & masam', 'hot & sour', '又辣又酸'],
    'cats.tag.Indian': ['kari & naan', 'curries & naan', '咖喱和烤饼'],
    'cats.tag.Fast Food': ['makanan pantas', 'quick bites', '快手小吃'],
    'cats.tag.Desserts': ['manis di penghujung', 'sweet endings', '甜蜜收尾'],
    'cats.tag.Beverages': ['teh tarik & boba', 'teh tarik & boba', '拉茶和珍珠奶茶'],
    // singular dish count (category cards)
    'cats.dishOne': ['1 hidangan', '1 dish', '1 道菜品'],
    'cats.noneYet': ['tiada hidangan lagi, akan datang!', 'no dishes yet, more coming soon!', '暂无菜品，敬请期待！'],
    // cuisine names (dish meta, results, wheel)
    'cuisine.Thai': ['Thai', 'Thai', '泰国菜'],
    'cuisine.Italian': ['Itali', 'Italian', '意大利菜'],
    'cuisine.Japanese': ['Jepun', 'Japanese', '日本菜'],
    'cuisine.Indian': ['India', 'Indian', '印度菜'],
    'cuisine.Chinese': ['Cina', 'Chinese', '中华料理'],
    'cuisine.Mexican': ['Meksiko', 'Mexican', '墨西哥菜'],
    'cuisine.Greek': ['Greek', 'Greek', '希腊菜'],
    'cuisine.American': ['Amerika', 'American', '美国菜'],
    'cuisine.Middle Eastern': ['Timur Tengah', 'Middle Eastern', '中东菜'],
    'cuisine.Fusion': ['Fusion', 'Fusion', '融合菜'],
    'cuisine.Korean': ['Korea', 'Korean', '韩国菜'],
    'cuisine.Vietnamese': ['Vietnam', 'Vietnamese', '越南菜'],
    'cuisine.Malaysian': ['Malaysia', 'Malaysian', '马来西亚菜'],
    'cuisine.Indonesian': ['Indonesia', 'Indonesian', '印尼菜'],
    'cuisine.Singaporean': ['Singapura', 'Singaporean', '新加坡菜'],
    'cuisine.Filipino': ['Filipina', 'Filipino', '菲律宾菜'],
    'cuisine.Taiwanese': ['Taiwan', 'Taiwanese', '台湾菜'],
    'cuisine.Hong Kong': ['Hong Kong', 'Hong Kong', '香港菜'],
    'cuisine.Turkish': ['Turki', 'Turkish', '土耳其菜'],
    'cuisine.Western': ['Barat', 'Western', '西餐'],
    'cuisine.French': ['Perancis', 'French', '法国菜'],
    'cuisine.British': ['British', 'British', '英国菜'],
    'cuisine.Spanish': ['Sepanyol', 'Spanish', '西班牙菜'],
    'cuisine.German': ['Jerman', 'German', '德国菜'],
    'cuisine.Mediterranean': ['Mediterranean', 'Mediterranean', '地中海菜'],
    'cuisine.Portuguese': ['Portugis', 'Portuguese', '葡萄牙菜'],
    'cuisine.Lebanese': ['Lubnan', 'Lebanese', '黎巴嫩菜'],
    'cuisine.Persian (Iranian)': ['Parsi (Iran)', 'Persian (Iranian)', '波斯菜（伊朗）'],
    'cuisine.Moroccan': ['Maghribi', 'Moroccan', '摩洛哥菜'],
    'cuisine.Ethiopian': ['Habsyah', 'Ethiopian', '埃塞俄比亚菜'],
    'cuisine.Brazilian': ['Brazil', 'Brazilian', '巴西菜'],
    'cuisine.Caribbean': ['Caribbean', 'Caribbean', '加勒比菜'],
    'cuisine.Australian': ['Australia', 'Australian', '澳大利亚菜'],
    'cuisine.African': ['Afrika', 'African', '非洲菜'],
    'cuisine.BBQ / Grill': ['BBQ / Bakar', 'BBQ / Grill', '烧烤'],
    // allergens (dish modal "Contains:")
    'allergen.peanuts': ['kacang tanah', 'peanuts', '花生'],
    'allergen.dairy': ['tenusu', 'dairy', '乳制品'],
    'allergen.gluten': ['gluten', 'gluten', '麸质'],
    'allergen.fish': ['ikan', 'fish', '鱼'],
    'allergen.soy': ['soya', 'soy', '大豆'],
    'allergen.egg': ['telur', 'egg', '鸡蛋'],
    'allergen.sesame': ['bijan', 'sesame', '芝麻'],
    'allergen.shrimp': ['udang', 'shrimp', '虾'],
    'allergen.shellfish': ['kerang', 'shellfish', '贝类'],
    'allergen.garlic': ['bawang putih', 'garlic', '大蒜'],
    'allergen.anchovies': ['ikan bilis', 'anchovies', '鳀鱼'],
    'allergen.meat': ['daging', 'meat', '肉类'],
    'allergen.corn': ['jagung', 'corn', '玉米'],
    'allergen.seafood': ['makanan laut', 'seafood', '海鲜'],
    'allergen.pork': ['daging babi', 'pork', '猪肉'],
    'allergen.chicken': ['ayam', 'chicken', '鸡肉'],
    'allergen.cashew': ['kung kacang', 'cashew', '腰果'],
    // /find geo banner + buttons (JS-rendered)
    'find.geoUnsupported': ['Pelayar anda tidak menyokong perkongsian lokasi.', 'Your browser does not support location sharing.', '您的浏览器不支持位置共享。'],
    'find.geoLocating': ['Sedang mencari lokasi...', 'Locating...', '正在定位...'],
    'find.geoSharedFull': [
      '📍 Lokasi dikongsi — kami akan cadangkan restoran berdekatan ({coords}).',
      "📍 Location shared — we'll suggest restaurants near you ({coords}).",
      '📍 已共享位置 — 我们将推荐您附近的餐厅（{coords}）。',
    ],
    'find.geoFailFull': [
      'Tidak dapat mendapatkan lokasi anda ({msg}). Teruskan tanpa cadangan restoran.',
      'Could not get your location ({msg}). Continuing without restaurant suggestions.',
      '无法获取您的位置（{msg}）。将在没有餐厅推荐的情况下继续。',
    ],
    'find.geoRetry': ['Cuba semula', 'Retry location', '重试定位'],
    'find.restoSearching': ['🔎 Mencari restoran dalam lingkungan 10 km dari anda…', '🔎 Finding restaurants within 10 km of you…', '🔎 正在寻找您 10 公里范围内的餐厅…'],
    'find.restoOutsideMY': [
      '🇲🇾 Cadangan terhad kepada restoran di Malaysia — anda kelihatan berada di luar negara.',
      '🇲🇾 Suggestions are limited to restaurants in Malaysia — you appear to be outside the country.',
      '🇲🇾 推荐仅限马来西亚的餐厅 — 您似乎在国外。',
    ],
    'find.restoFail': [
      '⏳ Ada masalah memuatkan restoran sekarang — ini bukan kes "tiada hasil". Sila cuba lagi sebentar.',
      '⏳ Having trouble loading restaurants right now — this is not a "no results" case. Please try again later.',
      '⏳ 目前加载餐厅遇到问题 — 这并非"无结果"情况，请稍后重试。',
    ],
    'find.restoNone': [
      'Tiada tempat yang menghidangkan hidangan ini dalam lingkungan 20 km dari {area}. 🏠',
      'No place serving this dish found within 20 km of {area}. 🏠',
      '在 {area} 周边约 20 公里内未找到供应此菜品的地点。🏠',
    ],
    'find.restoSoon': ['Segera Hadir!', 'Coming Soon!', '即将上线！'],
    'find.restoSoonSub': [
      'Kami sedang berusaha membawa lebih banyak tempat makan lazat kepada anda!',
      'We\u2019re working on bringing more delicious places to you!',
      '我们正在为您带来更多美味的去处，敬请期待！',
    ],
    'find.yourArea': ['kawasan anda', 'your area', '您所在区域'],
    'find.restoHeading': ['📍 Tempat yang menghidangkan hidangan ini (paling dekat dahulu):', '📍 Places that serve this (nearest first):', '📍 供应此菜品的地点（按距离排序）：'],
    'find.kmAway': ['{km} km jauhnya', '{km} km away', '{km} 公里外'],
    'find.openMaps': ['Buka dalam Peta →', 'Open in Maps →', '在地图中打开 →'],
    // venue kinds (restaurant cards, /find + landing)
    'venue.restaurant': ['Restoran', 'Restaurant', '餐厅'],
    'venue.cafe': ['Kafé', 'Café', '咖啡馆'],
    'venue.fast_food': ['Makanan segera / gerai', 'Fast food / stall', '快餐/小摊'],
    'venue.food_court': ['Medan selera', 'Food court', '美食广场'],
    'venue.pub': ['Pub', 'Pub', '酒馆'],
    'venue.bar': ['Bar', 'Bar', '酒吧'],
    'venue.shop.food': ['Kedai makanan', 'Food shop', '食品店'],
    'venue.shop.bakery': ['Kedai roti', 'Bakery', '面包店'],
    'venue.shop.pastry': ['Kedai pastri', 'Bakery', '糕点店'],
    'venue.shop.deli': ['Kedai deli', 'Deli', '熟食店'],
    'venue.shop.convenience': ['Kedai runcit', 'Convenience store', '便利店'],
    'venue.shop.greengrocer': ['Kedai sayur', 'Greengrocer', '果蔬店'],
    'venue.shop.butcher': ['Kedai daging', 'Butcher', '肉铺'],
    'venue.shop.seafood': ['Kedai makanan laut', 'Seafood shop', '海鲜店'],
    'venue.shop.coffee': ['Kedai kopi', 'Coffee shop', '咖啡店'],
    'venue.shop.confectionery': ['Kedai manisan', 'Sweets shop', '糖果店'],
    'venue.shop': ['Kedai', 'Shop', '商店'],
    'venue.foodPlace': ['Tempat makanan', 'Food place', '美食地点'],
    'venue.foodVenue': ['Tempat makanan', 'Food venue', '美食场所'],
    'venue.shopSuffix': ['· kedai', '· shop', '· 商店'],
    // English venue-kind labels produced by matching logic → localized display
    'venueLabel.Restaurant': ['Restoran', 'Restaurant', '餐厅'],
    'venueLabel.Café': ['Kafé', 'Café', '咖啡馆'],
    'venueLabel.Fast food / stall': ['Makanan segera / gerai', 'Fast food / stall', '快餐/小摊'],
    'venueLabel.Food court': ['Medan selera', 'Food court', '美食广场'],
    'venueLabel.Pub': ['Pub', 'Pub', '酒馆'],
    'venueLabel.Bar': ['Bar', 'Bar', '酒吧'],
    'venueLabel.Food shop': ['Kedai makanan', 'Food shop', '食品店'],
    'venueLabel.Bakery': ['Kedai roti', 'Bakery', '面包店'],
    'venueLabel.Deli': ['Kedai deli', 'Deli', '熟食店'],
    'venueLabel.Convenience store': ['Kedai runcit', 'Convenience store', '便利店'],
    'venueLabel.Greengrocer': ['Kedai sayur', 'Greengrocer', '果蔬店'],
    'venueLabel.Butcher': ['Kedai daging', 'Butcher', '肉铺'],
    'venueLabel.Seafood shop': ['Kedai makanan laut', 'Seafood shop', '海鲜店'],
    'venueLabel.Coffee shop': ['Kedai kopi', 'Coffee shop', '咖啡店'],
    'venueLabel.Sweets shop': ['Kedai manisan', 'Sweets shop', '糖果店'],
    'venueLabel.Shop': ['Kedai', 'Shop', '商店'],
    'venueLabel.Food place': ['Tempat makanan', 'Food place', '美食地点'],
    'venueLabel.Food venue': ['Tempat makanan', 'Food venue', '美食场所'],
    // landing location banner + restaurant states
    'loc.browserUnsupported': [
      'Pelayar anda tidak menyokong perkongsian lokasi — sila masukkan lokasi anda secara manual di bawah.',
      'Your browser does not support location sharing — please enter your location manually below.',
      '您的浏览器不支持位置共享 — 请在下方手动输入您的位置。',
    ],
    'loc.declined': [
      'Tak mengapa — lokasi ditolak. Anda boleh masukkan kawasan anda secara manual di bawah.',
      'No problem — location was declined. You can enter your area manually below.',
      '没关系 — 定位被拒绝。您可以在下方手动输入您所在的区域。',
    ],
    'loc.detectFail': [
      'Kami tidak dapat mengesan lokasi anda ({msg}). Masukkan kawasan anda secara manual di bawah.',
      "We couldn't detect your location ({msg}). Enter your area manually below.",
      '无法检测您的位置（{msg}）。请在下方手动输入您所在的区域。',
    ],
    'loc.notFound': [
      'Kami tidak jumpa tempat itu di Malaysia — cuba pekan atau poskod berdekatan.',
      "We couldn't find that place in Malaysia — try a nearby town or postcode.",
      '在马来西亚未找到该地点 — 请尝试附近的城镇或邮编。',
    ],
    'loc.lookupFail': ['Carian lokasi gagal — sila cuba lagi.', 'Location lookup failed — please try again.', '位置查询失败 — 请重试。'],
    'loc.yourLocation': ['lokasi anda', 'your location', '您所在的位置'],
    'loc.nearFull': ['Paparkan restoran berdekatan {area}', 'Showing restaurants near {area}', '正在显示 {area} 附近的餐厅'],
    'hours.openDaily': ['🕐 Buka setiap hari {h}', '🕐 Open daily {h}', '🕐 每日营业 {h}'],
    'hours.open24': ['🕐 Buka 24 jam', '🕐 Open 24 hours', '🕐 24 小时营业'],
    // /find halal badge tooltip
    'find.halalTooltip': [
      'Status halal: {label} (berdasarkan bahan, bukan pensijilan)',
      'Halal status: {label} (ingredient-based, not certification)',
      '清真状态：{label}（基于食材判断，非官方认证）',
    ],
    // dish modal aria
    'modal.detailsAria': ['Butiran {name}', '{name} details', '{name} 详情'],
    'modal.close': ['Tutup', 'Close', '关闭'],
    // roulette overlay aria
    'roulette.toggleSound': ['Togol bunyi', 'Toggle sound', '切换声音'],
    'roulette.close': ['Tutup', 'Close', '关闭'],
    // music controls
    'music.controls': ['Kawalan muzik latar', 'Background music controls', '背景音乐控制'],
    'music.pause': ['Jeda muzik latar', 'Pause background music', '暂停背景音乐'],
    'music.play': ['Main muzik latar', 'Play background music', '播放背景音乐'],
    'music.title': ['Muzik latar', 'Background music', '背景音乐'],
    'music.volume': ['Volum muzik', 'Music volume', '音乐音量'],
  };

  // ---------------- language state ----------------
  var IDX = { ms: 0, en: 1, zh: 2 };
  var lang = (function () {
    try {
      var v = localStorage.getItem('ff-lang');
      return IDX[v] !== undefined ? v : 'en';
    } catch (e) { return 'en'; }
  })();

  function t(key) {
    var row = D[key];
    if (!row) return key;
    var i = IDX[lang] !== undefined ? IDX[lang] : 1;
    return row[i] !== undefined ? row[i] : row[1];
  }

  // translate a dish description (dishes.json carries description_ms/zh)
  function tDishDesc(dish) {
    if (!dish) return '';
    var key = lang === 'ms' ? 'description_ms' : lang === 'zh' ? 'description_zh' : null;
    return (key && dish[key]) || dish.description;
  }

  // localized cuisine/category/allergen label: falls back to the raw value
  function tValue(prefix, value) {
    if (value === undefined || value === null || value === '') return '';
    var key = prefix + value;
    var row = D[key];
    if (!row) return value;
    var v = row[IDX[lang] !== undefined ? IDX[lang] : 1];
    return v !== undefined ? v : row[1];
  }

  // t() with {placeholder} substitution: tFill('find.restoNone', { area: x })
  function tFill(key, params) {
    var s = t(key);
    if (params) {
      Object.keys(params).forEach(function (p) {
        s = s.split('{' + p + '}').join(String(params[p]));
      });
    }
    return s;
  }

  var listeners = [];
  function onChange(fn) { listeners.push(fn); }

  function setLang(next) {
    if (IDX[next] === undefined) next = 'en';
    if (next === lang) return;
    lang = next;
    try { localStorage.setItem('ff-lang', lang); } catch (e) {}
    applyAll();
    listeners.forEach(function (fn) { try { fn(lang); } catch (e) {} });
  }

  // ---------------- DOM translation ----------------
  // Elements with data-i18n="key" get textContent = t(key).
  // Elements with data-i18n-html use innerHTML (for links/bold).
  // Elements with data-i18n-attr="attr:key,attr2:key2" set attributes.
  function applyEl(el) {
    var key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
    var hkey = el.getAttribute('data-i18n-html');
    if (hkey) el.innerHTML = t(hkey);
    var attrs = el.getAttribute('data-i18n-attr');
    if (attrs) {
      attrs.split(',').forEach(function (pair) {
        var p = pair.split(':');
        if (p.length === 2) el.setAttribute(p[0].trim(), t(p[1].trim()));
      });
    }
  }

  function applyAll(rootEl) {
    (rootEl || document).querySelectorAll('[data-i18n],[data-i18n-html],[data-i18n-attr]').forEach(applyEl);
    document.documentElement.setAttribute('lang', lang === 'zh' ? 'zh-CN' : lang);
  }

  // ---------------- language selector UI ----------------
  var SEL_CSS = `
  .lang-switch { position: relative; display: inline-flex; align-items: center; }
  .lang-btn { display: inline-flex; align-items: center; gap: 6px; padding: 7px 12px;
    border-radius: 10px; border: 2px solid rgba(59,36,23,.12); background: rgba(255,253,249,.85);
    cursor: pointer; font: 700 .8rem 'Segoe UI', system-ui, sans-serif; color: var(--brown-soft, #5d3d29);
    transition: border-color .18s, background .18s; white-space: nowrap; }
  .lang-btn:hover { border-color: var(--orange, #f0762b); }
  .lang-menu { position: absolute; top: calc(100% + 8px); right: 0; background: rgba(253,246,236,.98);
    border: 1px solid rgba(59,36,23,.1); border-radius: 14px; box-shadow: 0 10px 30px rgba(59,36,23,.16);
    padding: 6px; display: none; flex-direction: column; min-width: 170px; z-index: 300; }
  .lang-menu.open { display: flex; }
  .lang-opt { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-radius: 10px;
    cursor: pointer; font: 600 .9rem 'Segoe UI', system-ui, sans-serif; color: var(--brown, #3b2417);
    border: none; background: none; text-align: left; transition: background .15s; }
  .lang-opt:hover { background: var(--cream-2, #f8ead5); }
  .lang-opt.active { background: linear-gradient(135deg, var(--orange, #f0762b), var(--orange-deep, #d95f16));
    color: #fff; font-weight: 800; }
  .lang-opt .ic { width: 26px; text-align: center; font-size: .95rem; }

  /* first-visit welcome popup */
  .lang-welcome-overlay { position: fixed; inset: 0; z-index: 2000; display: flex;
    align-items: center; justify-content: center; padding: 20px;
    background: rgba(59,36,23,.5); backdrop-filter: blur(5px); -webkit-backdrop-filter: blur(5px);
    opacity: 0; visibility: hidden; transition: opacity .25s, visibility .25s; }
  .lang-welcome-overlay.open { opacity: 1; visibility: visible; }
  .lang-welcome { background: rgba(255,253,249,.97); border-radius: 22px;
    box-shadow: 0 24px 60px rgba(59,36,23,.25); padding: 44px 28px 30px; text-align: center;
    width: min(360px, 100%); transform: translateY(20px) scale(.96); transition: transform .25s ease; }
  .lang-welcome-overlay.open .lang-welcome { transform: none; }
  /* Mochi rests on the popup's upper edge: the emoji mini icon is gone and the
     real mascot (created by mochi.js, #mochi) is positioned by the welcome
     controller so ~45% of the body overlaps the card top. Extra top padding
     keeps the title clear of the overlap. */
  .lang-welcome h3 { font-size: 1.35rem; font-weight: 800; color: var(--brown, #3b2417); margin-bottom: 6px; }
  .lang-welcome p { color: var(--brown-soft, #5d3d29); font-size: .92rem; margin-bottom: 20px; }
  .lang-welcome .lang-opt { padding: 12px 16px; margin: 5px 0; font-size: 1rem; border: 2px solid transparent; }
  .lang-welcome .lang-opt.active { border-color: transparent; }`;

  function buildSelector(host, compact) {
    var styleEl = document.createElement('style');
    if (!document.getElementById('lang-switch-style')) {
      styleEl.id = 'lang-switch-style';
      styleEl.textContent = SEL_CSS;
      document.head.appendChild(styleEl);
    }
    var wrap = document.createElement('div');
    wrap.className = 'lang-switch';
    var current = LANGS.find(function (l) { return l.key === lang; }) || LANGS[1];
    wrap.innerHTML =
      '<button class="lang-btn" aria-label="' + t('lang.label') + '">' +
      '<span class="ic">' + current.icon + '</span><span>' + current.label + '</span> ▾</button>' +
      '<div class="lang-menu" role="menu"></div>';
    var menu = wrap.querySelector('.lang-menu');
    LANGS.forEach(function (l) {
      var opt = document.createElement('button');
      opt.className = 'lang-opt' + (l.key === lang ? ' active' : '');
      opt.setAttribute('role', 'menuitem');
      opt.innerHTML = '<span class="ic">' + l.icon + '</span><span>' + l.label + '</span>';
      opt.onclick = function () {
        setLang(l.key);
        menu.classList.remove('open');
      };
      menu.appendChild(opt);
    });
    var btn = wrap.querySelector('.lang-btn');
    btn.onclick = function (e) {
      e.stopPropagation();
      menu.classList.toggle('open');
      // refresh active marker
      menu.querySelectorAll('.lang-opt').forEach(function (o, i) {
        o.classList.toggle('active', LANGS[i].key === lang);
      });
    };
    document.addEventListener('click', function () { menu.classList.remove('open'); });
    // keep the button label in sync on language change
    onChange(function (l) {
      var cur = LANGS.find(function (x) { return x.key === l; });
      if (cur) btn.innerHTML = '<span class="ic">' + cur.icon + '</span><span>' + cur.label + '</span> ▾';
      btn.setAttribute('aria-label', t('lang.label'));
      menu.querySelectorAll('.lang-opt').forEach(function (o, i) {
        o.classList.toggle('active', LANGS[i].key === l);
      });
    });
    host.appendChild(wrap);
    return wrap;
  }

  // auto-mount into any [data-lang-selector] point
  function mountSelectors() {
    document.querySelectorAll('[data-lang-selector]').forEach(function (el) { buildSelector(el); });
  }

  // ---------------- first-visit welcome popup ----------------
  // Mochi (the real mascot from mochi.js — it loads AFTER i18n.js) is docked
  // on the popup's top edge and chats with the user while they choose a
  // language. mochi.js consumes window.__langWelcome at boot.
  var welcomeCtl = null; // active while the popup is on screen

  function maybeWelcome() {
    var seen;
    try { seen = localStorage.getItem('ff-lang-seen'); } catch (e) { seen = '1'; }
    // dev override: sessionStorage flag set by ?welcome=1 forces one run
    var force = false;
    try { force = sessionStorage.getItem('ff-force-welcome') === '1'; } catch (e) {}
    if (force) {
      try { sessionStorage.removeItem('ff-force-welcome'); } catch (e) {}
    }
    if (seen && !force) return;
    var overlay = document.createElement('div');
    overlay.className = 'lang-welcome-overlay';
    overlay.id = 'langWelcome';
    overlay.innerHTML =
      '<div class="lang-welcome">' +
      '<h3 data-i18n="lang.title"></h3>' +
      '<p data-i18n="lang.welcome"></p>' +
      '<div class="lang-menu" style="display:flex; position:static; box-shadow:none; padding:0; background:none; border:none;"></div>' +
      '</div>';
    document.body.appendChild(overlay);
    var box = overlay.querySelector('.lang-menu');
    var chosen = false;
    LANGS.forEach(function (l) {
      var opt = document.createElement('button');
      opt.className = 'lang-opt' + (l.key === lang ? ' active' : '');
      opt.innerHTML = '<span class="ic">' + l.icon + '</span><span>' + l.label + '</span>';
      opt.onclick = function () {
        if (chosen) return;
        chosen = true;
        setLang(l.key);
        try { localStorage.setItem('ff-lang-seen', '1'); } catch (e) {}
        if (welcomeCtl) welcomeCtl.finish(); // Mochi drops off the popup
        overlay.classList.remove('open');
        setTimeout(function () { overlay.remove(); }, 300);
      };
      box.appendChild(opt);
    });
    requestAnimationFrame(function () { overlay.classList.add('open'); });
    applyAll(overlay);

    // conversation controller: messages from mochi.js's SPEECH dictionary,
    // English until a language is chosen, then the chosen language.
    var timers = [];
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }

    function m(key) { // speech lookup with explicit language (defaults en)
      return window.Mochi && window.Mochi.SPEECH && window.Mochi.SPEECH[key]
        ? window.Mochi.SPEECH[key] : null;
    }
    function sayKey(key, useLang, dur) {
      var row = m(key);
      if (!row) return;
      var i = useLang === 'ms' ? 0 : useLang === 'zh' ? 2 : 1;
      window.Mochi.say(row[i], dur);
    }

    var SEQUENCE = ['welcomeGreet', 'welcomePick'];
    var WAITING = ['welcomeWait1', 'welcomeWait2', 'welcomeWait3', 'welcomeWait4'];
    var SLOW = ['welcomeSlow1', 'welcomeSlow2'];
    var idx = 0, round = 0;

    function playNext() {
      if (chosen) return;
      if (idx < SEQUENCE.length) sayKey(SEQUENCE[idx], null, 3200);
      else {
        var list = round < 2 ? WAITING : SLOW; // gentle → "still deciding?" hints
        sayKey(list[(idx - SEQUENCE.length) % list.length], null, 3600);
        round = Math.floor((idx - SEQUENCE.length) / (WAITING.length + SLOW.length));
        if (round > 2) round = 2; // stay on the patient/teasing lines
      }
      idx++;
      later(playNext, 4800); // one at a time, natural pacing
    }

    welcomeCtl = {
      overlay: overlay,
      // Mochi lies ON the popup card's top edge, centered: head + hat rest
      // above the edge, arms on the rim, legs dangling over the card front.
      // mochi.js (z-index above this overlay) calls this at welcomeJoin.
      dock: function (mochiApi) {
        var card = overlay.querySelector('.lang-welcome');
        function dockEdge() {
          if (chosen || !document.body.contains(overlay)) return;
          var r = card.getBoundingClientRect();
          var w = mochiApi.width(), h = mochiApi.height();
          // ~42% of the body hangs over the card's front (legs + lower body),
          // the rest (head, hat, waving arm) stays above the edge
          mochiApi.moveTo(r.left + (r.width - w) / 2, r.top - h * 0.58);
        }
        dockEdge();
        // the card slides up 20px as the overlay opens (.25s transition) —
        // re-dock once it settles so Mochi rides the edge, not the old spot
        setTimeout(dockEdge, 400);
        addEventListener('resize', dockEdge, { passive: true });
        return dockEdge;
      },
      // language selected: Mochi hops off and falls into the page, then
      // introduces itself in the newly chosen language
      finish: function () {
        clearTimers();
        var mochi = window.Mochi;
        if (mochi && mochi.welcomeDrop) {
          mochi.welcomeDrop(function () { // after landing:
            mochi.say(mochi.SPEECH.introHi[mochi.langIdx()], 3000);
            setTimeout(function () {
              mochi.say(mochi.SPEECH.introBuddy[mochi.langIdx()], 4200);
            }, 3400);
          });
        }
        welcomeCtl = null;
      },
      // clicking Mochi during the welcome: extra friendly line in current lang
      poke: function () {
        if (chosen) return false;
        clearTimers();
        sayKey(WAITING[Math.floor(Math.random() * WAITING.length)], null, 3000);
        later(playNext, 4200);
        return true;
      },
      // re-say the current point of the sequence in the new language
      onLangChange: function () { if (!chosen) { sayKey('welcomePick', null, 3000); } },
    };
    window.__langWelcome = welcomeCtl;
    if (window.Mochi && window.Mochi.welcomeJoin) window.Mochi.welcomeJoin();
    later(playNext, 900);
  }

  // ---------------- boot ----------------
  var booted = false;
  function init() {
    mountSelectors();
    applyAll();
    maybeWelcome();
    booted = true;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.I18N = {
    t: t,
    tFill: tFill,
    tValue: tValue,
    tDishDesc: tDishDesc,
    get lang() { return lang; },
    setLang: setLang,
    onChange: onChange,
    applyAll: applyAll,
    applyEl: applyEl,
    LANGS: LANGS,
    buildSelector: buildSelector,
    get booted() { return booted; },
    // helpers for dynamic content
    D: D,
    // DEV HELPERS — test the first-visit welcome without clearing browser
    // data by hand. In the browser console run:
    //   I18N.resetWelcome()          then reload the page
    // A URL shortcut also works: append  ?welcome=1  (or &welcome=1)
    // to any page URL to force the first-visit experience once.
    resetWelcome: function () {
      try { localStorage.removeItem('ff-lang-seen'); } catch (e) {}
      return 'first-visit state restored — reload the page';
    },
  };
  // ?welcome=1 forces the popup for one load (does not touch saved prefs)
  if (/[?&]welcome=1\b/.test(location.search)) {
    try { sessionStorage.setItem('ff-force-welcome', '1'); } catch (e) {}
  }
})();
