const express = require('express');
const path = require('path');
const https = require('https');
const dishes = require('./data/dishes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Weighted scoring: how much each preference match contributes to a dish's score.
const WEIGHTS = {
  cuisine: 30,
  taste: 25,
  diet: 25,
  spice: 15,
  mealType: 5,
  category: 20,
};

function scoreDish(dish, prefs) {
  let score = 0;

  // Cuisine preference (array of preferred cuisines)
  if (prefs.cuisines?.length && prefs.cuisines.includes(dish.cuisine)) {
    score += WEIGHTS.cuisine;
  }

  // Taste profile overlap (sweet, savory, sour, umami, ...)
  if (prefs.tastes?.length) {
    const overlap = dish.taste.filter((t) => prefs.tastes.includes(t)).length;
    score += (overlap / dish.taste.length) * WEIGHTS.taste;
  }

  // Dietary restrictions: hard filter when incompatible.
  // UI choices are "avoid X" style; map them to allergen keys in dishes.json.
  const DIET_ALLERGEN_MAP = {
    'gluten-free': 'gluten',
    'dairy-free': 'dairy',
    'peanut-free': 'peanuts',
    'fish-free': 'fish',
    'shellfish-free': 'shrimp',
    'soy-free': 'soy',
    'egg-free': 'egg',
    'sesame-free': 'sesame',
  };
  const dietConflict = (prefs.diet || []).some((d) => {
    if (d === 'vegetarian') return !dish.vegetarian;
    if (d === 'vegan') return !dish.diet?.includes('vegan');
    const allergen = DIET_ALLERGEN_MAP[d] || d;
    return dish.allergens?.includes(allergen);
  });
  if (dietConflict) score -= 100;
  else if (prefs.diet?.length) score += WEIGHTS.diet;

  // Spice level: prefer matching level; dislike large gaps
  if (prefs.spice) {
    const gap = Math.abs((dish.spice ?? 0) - prefs.spice);
    score += Math.max(0, WEIGHTS.spice - gap * 8);
  }

  // Meal type (breakfast, lunch, dinner, dessert)
  if (prefs.mealType && dish.mealTypes?.includes(prefs.mealType)) {
    score += WEIGHTS.mealType;
  }

  // Food categories (Fast Food, Seafood, BBQ / Grill, ...) — overlap based
  if (prefs.categories?.length) {
    const hit = (dish.categories || []).filter((c) => prefs.categories.includes(c)).length;
    score += (hit / prefs.categories.length) * WEIGHTS.category;
  }

  return score;
}

// Proxy Overpass queries: the browser's direct fetch to Overpass is blocked on
// some networks, but the same query from Node works — so the server relays it.
const OVERPASS_ENDPOINTS = [
  'z.overpass-api.de',
  'overpass-api.de',
  'overpass.kumi.systems',
];

function overpassGet(query) {
  const path = '/api/interpreter?data=' + encodeURIComponent(query);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const tryHost = (host) => new Promise((resolve, reject) => {
    const req = https.get(
      // Under load, Overpass can take ~40s to answer even valid queries,
      // so the per-request timeout is generous.
      { hostname: host, path, headers: { 'User-Agent': 'FoodFinder/1.0' }, timeout: 50000 },
      (res) => {
        let body = '';
        res.on('data', (d) => (body += d));
        res.on('end', () => {
          if (res.statusCode === 200) return resolve(body);
          reject(new Error('HTTP ' + res.statusCode));
        });
      }
    );
    req.on('timeout', () => { req.destroy(); reject(new Error('timeout')); });
    req.on('error', (e) => reject(e));
  });
  // z.overpass-api.de intermittently 502s under load but recovers within
  // seconds, so retry each host with spacing before moving to the next.
  return (async () => {
    let lastErr;
    for (const host of OVERPASS_ENDPOINTS) {
      for (let i = 0; i < 2; i++) {
        try {
          return await tryHost(host);
        } catch (e) {
          lastErr = e;
          if (!/HTTP (502|504|429|406)|timeout|hang up|ECONN/i.test(e.message)) throw e;
          await sleep(2000 * (i + 1));
        }
      }
    }
    throw new Error('Overpass unavailable: ' + lastErr.message);
  })();
}

app.get('/api/nearby', (req, res) => {
  const query = req.query.q;
  if (!query || query.length > 2000) return res.status(400).json({ error: 'missing/oversized q' });
  overpassGet(query)
    .then((body) => res.type('json').send(body))
    .catch((e) => res.status(502).json({ error: e.message }));
});

app.get('/api/dishes', (req, res) => {
  res.json(dishes);
});

app.post('/api/recommend', (req, res) => {
  const prefs = req.body || {};
  let results = dishes;

  // Selected cuisines are a hard filter, not a bonus: if the user picked
  // Malaysian, non-Malaysian dishes (Tacos, Banh Mi, ...) must not appear.
  if (prefs.cuisines?.length) {
    results = results.filter((d) => prefs.cuisines.includes(d.cuisine));
  }

  results = results
    .map((dish) => ({ ...dish, score: scoreDish(dish, prefs) }))
    .sort((a, b) => b.score - a.score);

  // Serve only dishes the algorithm actually likes, fallback to top 5 otherwise.
  results = results.filter((d) => d.score > 0).slice(0, 6);
  if (results.length === 0) {
    results = (prefs.cuisines?.length ? results : dishes).slice(0, 5).map((d) => ({ ...d, score: 0 }));
    if (!results.length) {
      // cuisine filter matched nothing — show that cuisine's dishes unranked
      results = dishes.filter((d) => prefs.cuisines.includes(d.cuisine)).slice(0, 5)
        .map((d) => ({ ...d, score: 0 }));
    }
  }
  res.json({ count: results.length, recommendations: results });
});

app.listen(PORT, () => {
  console.log(`Food recommender running at http://localhost:${PORT}`);
});
