const express = require('express');
const path = require('path');
const https = require('https');
const fs = require('fs');
const places = require('./server-places');
const dishes = require('./data/dishes');

// .env support without a dependency: KEY=VALUE lines, comments with #
(function loadEnv() {
  try {
    const raw = fs.readFileSync(path.join(__dirname, '.env'), 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (!m || line.trim().startsWith('#')) continue;
      if (!(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  } catch { /* no .env file: fine */ }
})();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// The landing page is the app's front door; the preference wizard it links to
// lives at /find. Registered BEFORE express.static — otherwise the static
// middleware's default index serves index.html for "/" and these never run.
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'landing.html')));
app.get('/find', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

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
//
// Endpoint pool (ordered by observed health; live-probed 2026-12):
//   - private.coffee: fast (~1-2s) and reliable, but REQUIRES POST (GET
//     answers an HTML error page), and returns [out:json] bodies that may
//     carry an XML prolog before the JSON — both handled below.
//   - overpass-api.de: the official instance; fine, but 502s for long
//     stretches under load.
//   - z.overpass-api.de: mirror of the official; currently 502-heavy.
//   - kumi.systems: kept last — its backend has intermittent DB outages
//     ("osm3s_osm_base" socket errors); still worth one attempt.
// Endpoints are tried ONE AT A TIME in order (never queried in parallel —
// the public instances' fair-use policy asks for exactly that).
const OVERPASS_ENDPOINTS = [
  'overpass.private.coffee',
  'overpass-api.de',
  'z.overpass-api.de',
  'overpass.kumi.systems',
];

// Validate an Overpass body: 200 + parses as JSON. [out:json] responses may
// legitimately start with an XML prolog, so locate the JSON instead of
// requiring the body to start with '{'. HTML/XML error pages contain no
// parseable JSON object and are rejected.
function parseOverpassBody(body) {
  const idx = body.indexOf('{');
  if (idx < 0) return null;
  try { return JSON.parse(body.slice(idx)); } catch { return null; }
}

// Short-term health tracking: an endpoint that just failed is deprioritised
// for a cool-off window, so bursts of requests don't hammer a struggling
// instance (fair-use friendly). Also caps retries so nothing loops forever.
const endpointCooldown = new Map(); // host -> ms-until-eligible
const COOLDOWN_MS = 20 * 1000;

function overpassGet(query, budgetMs = 50000) {
  const deadline = Date.now() + budgetMs;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const payload = 'data=' + encodeURIComponent(query);

  const tryHost = (host) => new Promise((resolve, reject) => {
    const remaining = deadline - Date.now();
    if (remaining <= 0) return reject(new Error('timeout'));
    // POST (not GET): the official endpoint accepts both, private.coffee
    // only POST, and POST avoids URL-length limits for larger queries.
    const req = https.request(
      { hostname: host, path: '/api/interpreter', method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'FoodFinder/1.0 (Jom Bina Hackathon food-recommender)' },
        timeout: Math.min(remaining, 45000) },
      (res) => {
        let body = '';
        res.on('data', (d) => (body += d));
        res.on('end', () => {
          if (res.statusCode === 200 && parseOverpassBody(body)) return resolve(body);
          reject(new Error('HTTP ' + res.statusCode + (body ? ' (error body)' : '')));
        });
      }
    );
    req.on('timeout', () => { req.destroy(); reject(new Error('timeout')); });
    req.on('error', (e) => reject(e));
    req.end(payload);
  });

  return (async () => {
    let lastErr;
    // max attempts across the whole pool: prevents infinite retry loops
    let attempts = 0;
    const ordered = [...OVERPASS_ENDPOINTS].sort((a, b) =>
      (endpointCooldown.get(a) || 0) - (endpointCooldown.get(b) || 0));
    for (const host of ordered) {
      // per-host: 2 tries with exponential backoff (2s, 4s), then next host
      for (let i = 0; i < 2; i++) {
        if (Date.now() >= deadline || attempts >= 6) break;
        attempts++;
        // skip a host that is cooling off, unless every host is (then the
        // fresh order still applies — better one slow try than nothing)
        if (endpointCooldown.get(host) > Date.now() && i === 0) continue;
        try {
          const body = await tryHost(host);
          endpointCooldown.delete(host); // healthy again
          return body;
        } catch (e) {
          lastErr = e;
          endpointCooldown.set(host, Date.now() + COOLDOWN_MS);
          if (!/HTTP (502|503|504|429|406)|timeout|hang up|ECONN|error body/i.test(e.message)) throw e;
          await sleep(2000 * Math.pow(2, i)); // exponential: 2s, 4s
        }
      }
    }
    throw new Error('Overpass unavailable: ' + (lastErr ? lastErr.message : 'budget exhausted'));
  })();
}

// Venue result cache: Overpass takes 30-40s per real query, far beyond the
// user-facing 3s budget. Successful responses (and the query in flight) are
// cached here so repeat searches for the same area return instantly; a slow
// full-budget background fetch keeps the cache warm.
// Stale-while-error: entries past their TTL are kept (not deleted) and are
// served with { __stale: true } ONLY when every Overpass endpoint fails —
// real, slightly old venues beat an empty screen during outages.
const venueCache = new Map(); // cacheKey -> Promise<body>
const VENUE_CACHE_TTL = 30 * 60 * 1000; // 30 minutes: venue sets barely change,
// keys are grid-snapped per ~5.5 km cell, and one warm entry now serves BOTH
// the landing sections and the /find wizard for the same area
const VENUE_CACHE_STALE_MAX = 6 * 60 * 60 * 1000; // serve stale up to 6h
const venueCacheAt = new Map(); // cacheKey -> timestamp
const venueCacheFailed = new Set(); // keys whose fresh fetch currently fails

// Cache key: the query's bounding boxes, normalized. Whitespace/indentation
// differences between otherwise identical queries must not split the cache.
function venueCacheKey(query) {
  const boxes = [...query.matchAll(/\((-?[\d.]+),(-?[\d.]+),(-?[\d.]+),(-?[\d.]+)\)/g)]
    .map((m) => m.slice(1, 5).map(Number));
  if (!boxes.length) return query; // no bbox -> fall back to raw query text
  return boxes.map((b) => b.join(',')).sort().join('|');
}

app.get('/api/nearby', (req, res) => {
  const query = req.query.q;
  const budget = Math.min(Number(req.query.budget) || 50000, 50000);
  if (!query || query.length > 2000) return res.status(400).json({ error: 'missing/oversized q' });
  const key = venueCacheKey(query);
  const cachedAt = venueCacheAt.get(key);
  const fresh = cachedAt && Date.now() - cachedAt < VENUE_CACHE_TTL;
  if (cachedAt && fresh) {
    // only serve from cache when there IS a live entry: a failed fetch drops
    // the promise but the placeholder timestamp can outlive it — fall through
    // to a live retry instead of crashing on .then of undefined
    const entry = venueCache.get(key);
    if (entry) {
      entry.then((body) => res.type('json').send(body))
        .catch(() => res.status(502).json({ error: 'cache entry failed' }));
      return;
    }
  }
  // Start (or reuse) a full-budget fetch that outlives this request: even when
  // the caller times out at 3s, the result lands in the cache for next time.
  // A failed fetch marks the key (stale serving) and drops the dead promise
  // so the NEXT request retries live instead of reusing the failure.
  const expired = cachedAt && Date.now() - cachedAt >= VENUE_CACHE_TTL;
  if (!venueCache.has(key) || venueCacheFailed.has(key) || expired) {
    venueCacheFailed.delete(key);
    const fetchPromise = overpassGet(query, 50000)
      .then((body) => {
        venueCacheFailed.delete(key);
        // keep the successful body around (also past TTL, for stale serving);
        // only evict once it is far too old to be trustworthy
        setTimeout(() => { venueCache.delete(key); venueCacheAt.delete(key); }, VENUE_CACHE_STALE_MAX);
        return body;
      })
      .catch((e) => {
        venueCacheFailed.add(key);
        venueCache.delete(key); // dead promise: next request retries
        venueCacheAt.delete(key); // drop the placeholder timestamp too — a
        // "fresh-looking" timestamp with no cache entry is a poisoned state:
        // the next request would take the serve-from-cache branch and crash
        // on .then(undefined) before the guard was added
        throw e;
      });
    venueCache.set(key, fetchPromise);
    if (!cachedAt) venueCacheAt.set(key, Date.now()); // placeholder until success refreshes it
  }
  venueCacheAt.set(key, Date.now());
  // Respond within the caller's budget if the fetch finishes in time;
  // otherwise the client times out and later hits the (now warm) cache.
  let settled = false;
  const timer = setTimeout(() => {
    if (settled) return;
    settled = true;
    // All endpoints busy: serve the last good body, flagged stale via the
    // X-Cached-Data header (frontend shows a "cached data" notice) — real,
    // slightly old venues beat an empty screen during outages.
    const stale = venueStale.get(key);
    if (stale) return res.type('json').set('X-Cached-Data', 'stale').send(stale);
    res.status(502).json({ error: 'budget exhausted' });
  }, budget);
  venueCache.get(key)
    .then((body) => {
      if (settled) return;
      settled = true; clearTimeout(timer);
      venueStale.set(key, body); // remember last good body for stale serving
      res.type('json').send(body);
    })
    .catch((e) => {
      if (settled) return;
      settled = true; clearTimeout(timer);
      const stale = venueStale.get(key);
      if (stale) return res.type('json').set('X-Cached-Data', 'stale').send(stale); // stale-while-error
      res.status(502).json({ error: e.message });
    });
});

// last-known-good bodies for stale-while-error serving (bounded)
const venueStale = new Map(); // cacheKey -> body (JSON string)

// Geocoding proxy for manual location entry / reverse location labels.
// Nominatim (OpenStreetMap) requires a User-Agent and is rate-limited to
// ~1 req/s, so keep requests minimal — the frontend caches per session.
function nominatim(pathAndQuery) {
  return new Promise((resolve, reject) => {
    const req = https.get(
      { hostname: 'nominatim.openstreetmap.org', path: pathAndQuery,
        headers: { 'User-Agent': 'FoodFinder/1.0 (hackathon demo)', 'Accept': 'application/json' },
        timeout: 10000 },
      (res) => {
        let body = '';
        res.on('data', (d) => (body += d));
        res.on('end', () => {
          // search returns [...], reverse returns {...} — both are valid JSON
          if (res.statusCode === 200 && body.trimStart().startsWith('[')) return resolve(body);
          if (res.statusCode === 200 && body.trimStart().startsWith('{') && !body.includes('"error"')) return resolve(body);
          reject(new Error('nominatim HTTP ' + res.statusCode));
        });
      }
    );
    req.on('timeout', () => { req.destroy(); reject(new Error('timeout')); });
    req.on('error', reject);
  });
}

// Forward geocode: ?q=Kuala Lumpur -> [{ lat, lon, label }]
app.get('/api/geocode', (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q || q.length > 200) return res.status(400).json({ error: 'missing/oversized q' });
  nominatim('/search?format=json&limit=5&countrycodes=my&q=' + encodeURIComponent(q))
    .then((body) => res.type('json').send(body))
    .catch((e) => res.status(502).json({ error: e.message }));
});

// Reverse geocode: ?lat=..&lon=.. -> { address } for "Showing near X"
app.get('/api/geocode/reverse', (req, res) => {
  const lat = Number(req.query.lat), lon = Number(req.query.lon);
  if (!isFinite(lat) || !isFinite(lon)) return res.status(400).json({ error: 'bad coords' });
  nominatim(`/reverse?format=json&zoom=14&lat=${lat}&lon=${lon}`)
    .then((body) => res.type('json').send(body))
    .catch((e) => res.status(502).json({ error: e.message }));
});

// ---------- Google Maps Platform Places API (New) ----------
// The API key stays server-side (env var / .env) and is never sent to the
// browser; the frontend only talks to these routes. When no key is
// configured the frontend automatically falls back to OpenStreetMap.
app.get('/api/places/config', (req, res) => {
  res.json({ google: places.hasKey() });
});

// Food-place discovery: Nearby type groups + local-term Text Searches,
// deduplicated by Google Place ID, no rating/review filters, cached 10
// minutes per area. lat/lon/radius(m) required; radius capped at 50 km.
app.get('/api/places/search', async (req, res) => {
  if (!places.hasKey()) return res.status(503).json({ error: 'Google Places not configured — using OpenStreetMap' });
  const lat = Number(req.query.lat), lon = Number(req.query.lon);
  const radius = Math.min(Math.max(Number(req.query.radius) || 3000, 500), 50000);
  if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return res.status(400).json({ error: 'bad coordinates' });
  }
  try {
    const json = await places.cachedDiscover(lat, lon, radius, process.env.GOOGLE_MAPS_API_KEY);
    res.json(json);
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
});

// Place photo proxy — streams photos without exposing the API key.
app.get('/api/place-photo', (req, res) => {
  const name = String(req.query.name || '');
  if (!places.hasKey() || !/^places\/[A-Za-z0-9_-]+\/photos\/[A-Za-z0-9_-]+$/.test(name)) {
    return res.status(400).json({ error: 'bad photo name' });
  }
  const width = Math.min(Number(req.query.w) || 400, 800);
  places.placePhoto(process.env.GOOGLE_MAPS_API_KEY, name, width, res);
});

app.get('/api/dishes', (req, res) => {
  let list = dishes;
  const halal = req.query.halal;
  if (halal === 'halal') list = list.filter((d) => d.halal === 'halal');
  else if (halal === 'non-halal') list = list.filter((d) => d.halal === 'non-halal');
  res.json(list);
});

app.post('/api/recommend', (req, res) => {
  const prefs = req.body || {};
  let results = dishes;

  // Halal preference is a hard filter, like selected cuisines.
  if (prefs.halal === 'halal') {
    results = results.filter((d) => d.halal === 'halal');
  } else if (prefs.halal === 'non-halal') {
    results = results.filter((d) => d.halal === 'non-halal');
  }

  // Selected cuisines are a hard filter, not a bonus: if the user picked
  // Malaysian, non-Malaysian dishes (Tacos, Banh Mi, ...) must not appear.
  if (prefs.cuisines?.length) {
    results = results.filter((d) => prefs.cuisines.includes(d.cuisine));
  }

  results = results
    .map((dish) => ({ ...dish, score: scoreDish(dish, prefs) }))
    .sort((a, b) => b.score - a.score);

  // Serve dishes the algorithm actually likes, padded up to a minimum of 10
  // with the next-best dishes from the (already cuisine-filtered) pool.
  const scored = results.filter((d) => d.score > 0);
  const extras = results
    .filter((d) => d.score === 0 && !scored.some((s) => s.name === d.name))
    .map((d) => ({ ...d, score: 0 }));
  results = scored.concat(extras).slice(0, 10);
  res.json({ count: results.length, recommendations: results });
});

module.exports = { venueCache, venueCacheAt, venueStale, venueCacheFailed, VENUE_CACHE_TTL, overpassGet };
app.listen(PORT, () => {
  // Production hosts (Render etc.) front the app with a proxy; the OS-assigned
  // port is an internal detail, so log it without a hostname that could be
  // mistaken for the public URL.
  console.log(`Food recommender running on port ${PORT} (assigned ${process.env.PORT ? 'by host' : 'locally'})`);
});
