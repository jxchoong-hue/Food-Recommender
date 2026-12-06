/* Google Maps Platform Places API (New) integration.
   Discovers food businesses of every size — chains to roadside stalls — by
   combining:
     1. Nearby Search (New) across ALL food-related Place types, in chunks
        of up to 50 includedTypes (Nearby has no pagination, so covering
        every type is how small businesses are found).
     2. Text Search (New) with Malaysian local food terms (mamak, warung,
        kedai makan, gerai, penjaja, ...) in English, BM and Chinese,
        using pageToken pagination (up to 60 results per term).
   Results are deduplicated by Place ID and NEVER filtered by rating,
   review count or popularity — a stall with 0 reviews is as includable
   as a famous restaurant.

   The API key lives only in this server process (GOOGLE_MAPS_API_KEY env
   var, or .env file) — it is never sent to the browser. Responses are
   cached per area for 10 minutes and hold only the fields Google's terms
   allow (IDs, coordinates, contact, opening hours text); place photos
   are referenced by photo name and fetched fresh by the client, and the
   cache never persists to disk. */

const https = require('https');
const http = require('http');

const PLACES_HOST = process.env.PLACES_API_HOST || 'places.googleapis.com';
// Local mock hosts (plain HTTP, custom port) are used only for testing.
const PLACES_PORT = Number(process.env.PLACES_API_PORT) || (PLACES_HOST === 'places.googleapis.com' ? 443 : 8098);
const PLACES_SECURE = PLACES_PORT === 443;

// Every food-place type listed in Google's Table A (Places API New):
// https://developers.google.com/maps/documentation/places/web-service/place-types
const FOOD_TYPE_GROUPS = [
  // restaurants & general eating places
  ['restaurant', 'bar', 'bar_and_grill', 'barbecue_restaurant', 'buffet_restaurant', 'cafeteria'],
  // cuisines A–C
  ['american_restaurant', 'chinese_restaurant', 'coffee_shop', 'fast_food_restaurant', 'french_restaurant', 'greek_restaurant', 'hamburger_restaurant', 'indian_restaurant', 'indonesian_restaurant', 'italian_restaurant', 'japanese_restaurant', 'korean_restaurant'],
  ['lebanese_restaurant', 'malaysian_restaurant', 'mediterranean_restaurant', 'mexican_restaurant', 'middle_eastern_restaurant', 'noodle_restaurant', 'pizza_restaurant', 'ramen_restaurant', 'seafood_restaurant', 'spanish_restaurant', 'steak_house', 'sushi_restaurant', 'thai_restaurant', 'turkish_restaurant', 'vegan_restaurant', 'vegetarian_restaurant', 'vietnamese_restaurant'],
  // cafes, desserts, bakeries, drinks
  ['cafe', 'bakery', 'pastry_shop', 'dessert_shop', 'ice_cream_shop', 'donut_shop', 'juice_shop', 'bubble_tea_store', 'coffee_shop', 'tea_house', 'juice_shop'],
  // small & street food: markets, stalls, trucks, courts
  ['food_court', 'food_truck', 'grocery_store', 'supermarket', 'convenience_store', 'farmers_market', 'market'],
];

// Local Malaysian food-business search terms (en/ms/zh). Text Search
// catches places whose type tagging is thin but whose name says what
// they are — the classic case for mamak stalls and warungs.
const LOCAL_SEARCH_TERMS = [
  'mamak', 'warung', 'kedai makan', 'gerai makanan', 'gerai makan', 'penjaja',
  'food stall', 'street food', 'hawker food', 'hawker', 'nasi lemak',
  'kedai kopi', 'kopitiam', '咖啡店', '小吃摊', '美食中心',
];

function requestJson(method, path, body, headers, timeoutMs) {
  const lib = PLACES_SECURE ? https : http;
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = lib.request(
      {
        hostname: PLACES_HOST,
        port: PLACES_PORT,
        path,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
          ...headers,
        },
        timeout: timeoutMs,
      },
      (res) => {
        let raw = '';
        res.on('data', (d) => (raw += d));
        res.on('end', () => {
          let parsed = null;
          try { parsed = JSON.parse(raw); } catch { /* non-JSON error page */ }
          if (res.statusCode >= 200 && res.statusCode < 300 && parsed) return resolve(parsed);
          const detail = parsed?.error?.message || raw.slice(0, 200);
          const err = new Error(`Places API ${res.statusCode}: ${detail}`);
          err.status = res.statusCode;
          reject(err);
        });
      }
    );
    req.on('timeout', () => { req.destroy(); reject(new Error('Places API timeout')); });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

// normalize a Google Place (New) into our compact venue shape.
// Fields present in the response are passed through verbatim; missing
// fields stay undefined — never fabricated.
function toVenue(p, originLat, originLon) {
  const lat = p.location?.latitude;
  const lon = p.location?.longitude;
  const venue = {
    id: p.id,                      // Google Place ID — dedupe key
    name: p.displayName?.text || p.name || '',
    primaryType: p.primaryTypeDisplayName?.text || p.primaryType || '',
    types: p.types || [],
    address: p.formattedAddress || '',
    rating: p.rating,              // may be undefined — that's fine
    reviewCount: p.userRatingCount,
    phone: p.nationalPhoneNumber || p.internationalPhoneNumber || '',
    website: p.websiteUri || '',
    hours: p.regularOpeningHours?.weekdayDescriptions
      ? p.regularOpeningHours.weekdayDescriptions.join(' · ') : '',
    openNow: p.regularOpeningHours?.openNow,
    lat, lon,
    photoRef: p.photos?.[0]?.name || '',   // photo "places/PHOTO_..." reference
    source: 'google',
  };
  if (typeof lat === 'number' && typeof lon === 'number' && originLat != null) {
    const R = 6371000, rad = Math.PI / 180;
    const dLat = (lat - originLat) * rad, dLon = (lon - originLon) * rad;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(originLat * rad) * Math.cos(lat * rad) * Math.sin(dLon / 2) ** 2;
    venue.distance = Math.round(2 * R * Math.asin(Math.sqrt(a)));
  }
  return venue;
}

const NEARBY_FIELDS = [
  'places.id', 'places.displayName', 'places.types', 'places.primaryTypeDisplayName',
  'places.formattedAddress', 'places.location', 'places.rating', 'places.userRatingCount',
  'places.nationalPhoneNumber', 'places.websiteUri', 'places.regularOpeningHours',
  'places.photos', 'places.priceLevel', 'places.priceRange',
].join(',');
const TEXT_FIELDS = NEARBY_FIELDS;

// In-memory cache per search area, 10-minute TTL (short, per Google's
// data-storage limits for Places content).
const cache = new Map(); // key -> { at, json }
const TTL = 10 * 60 * 1000;
let searchCount = 0;     // cheap quota visibility for logs

async function nearbySearch(apiKey, lat, lon, radius, typeGroup) {
  return requestJson(
    'POST',
    '/v1/places:searchNearby',
    {
      includedTypes: typeGroup,
      maxResultCount: 20,            // Nearby (New) max per call
      locationRestriction: {
        circle: { center: { latitude: lat, longitude: lon }, radius },
      },
    },
    { 'X-Goog-Api-Key': apiKey, 'X-Goog-FieldMask': NEARBY_FIELDS },
    12000
  );
}

async function textSearch(apiKey, query, lat, lon, radius) {
  const out = [];
  const headers = { 'X-Goog-Api-Key': apiKey, 'X-Goog-FieldMask': TEXT_FIELDS };
  const first = await requestJson('POST', '/v1/places:searchText',
    {
      textQuery: query,
      maxResultCount: 20,
      locationBias: { circle: { center: { latitude: lat, longitude: lon }, radius } },
    }, headers, 12000);
  out.push(first);
  // Text Search (New) supports up to 3 pages total per query
  let token = first.nextPageToken;
  while (token) {
    try {
      const next = await requestJson('POST', '/v1/places:searchText',
        { textQuery: query, pageToken: token }, headers, 12000);
      out.push(next);
      token = next.nextPageToken;
    } catch { break; }               // pagination failure: keep what we have
  }
  return out;
}

/**
 * Discover food places around a location.
 * Returns { places, partial, error } — partial=true when some sub-searches
 * failed (quota/network) so the client can still show what arrived.
 */
async function discoverFoodPlaces(lat, lon, radius, apiKey) {
  const results = new Map();         // Place ID -> venue
  let failures = 0;

  const addPage = (page, oLat, oLon) => {
    for (const p of page.places || []) {
      if (!p.id || results.has(p.id)) continue;
      const v = toVenue(p, oLat, oLon);
      if (v.name && v.name.trim()) results.set(p.id, v);
    }
  };

  // 1) Nearby type-group searches (each covers up to 50 types at once)
  for (const group of FOOD_TYPE_GROUPS) {
    searchCount++;
    try {
      const page = await nearbySearch(apiKey, lat, lon, radius, group);
      addPage(page, lat, lon);
    } catch (e) {
      failures++;
      if (e.status === 403 || e.status === 429) { // key/quota: stop early
        return { places: [...results.values()], partial: true, error: e.message };
      }
    }
  }

  // 2) Local-term Text Searches — the mamak/warung/stall catchment
  for (const term of LOCAL_SEARCH_TERMS) {
    searchCount++;
    try {
      const pages = await textSearch(apiKey, term, lat, lon, radius);
      pages.forEach((page) => addPage(page, lat, lon));
    } catch (e) {
      failures++;
      if (e.status === 403) break;   // invalid key: no point continuing
    }
  }

  return {
    places: [...results.values()],
    partial: failures > 0,
    error: failures ? `${failures} sub-search(es) failed` : null,
  };
}

function cacheKey(lat, lon, radius) {
  // Snap to ~100m grid: GPS jitter must not split the cache.
  return `${(Math.round(lat * 1000) / 1000).toFixed(3)},${(Math.round(lon * 1000) / 1000).toFixed(3)},${radius}`;
}

function cachedDiscover(lat, lon, radius, apiKey) {
  const key = cacheKey(lat, lon, radius);
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return Promise.resolve(hit.json);
  const p = discoverFoodPlaces(lat, lon, radius, apiKey)
    .then((json) => {
      cache.set(key, { at: Date.now(), json });
      return json;
    })
    .catch((e) => {
      cache.delete(key);
      throw e;
    });
  // in-flight dedupe: concurrent identical requests share one fetch
  cache.set(key, { at: Date.now(), promise: p });
  return p;
}

// Photo proxy: streams a place photo to the client without exposing the
// API key. Google's terms allow displaying photos in-app; the client
// only ever sees /api/place-photo?name=... URLs.
function placePhoto(apiKey, photoName, maxWidth, res) {
  const lib = PLACES_SECURE ? https : http;
  const path = `/v1/${photoName}/media?maxHeightPx=${maxWidth || 400}&maxWidthPx=${maxWidth || 400}`;
  const upstream = lib.request(
    { hostname: PLACES_HOST, port: PLACES_PORT, path, headers: { 'X-Goog-Api-Key': apiKey }, timeout: 10000 },
    (up) => {
      res.writeHead(up.statusCode, {
        'Content-Type': up.headers['content-type'] || 'image/jpeg',
        'Cache-Control': 'public, max-age=600', // 10 min, same as data cache
      });
      up.pipe(res);
    }
  );
  upstream.on('timeout', () => { upstream.destroy(); if (!res.headersSent) res.status(502).end(); });
  upstream.on('error', () => { if (!res.headersSent) res.status(502).end(); });
  upstream.end();
}

module.exports = {
  discoverFoodPlaces,
  cachedDiscover,
  placePhoto,
  hasKey: () => Boolean(process.env.GOOGLE_MAPS_API_KEY),
  searchCount: () => searchCount,
  FOOD_TYPE_GROUPS,
  LOCAL_SEARCH_TERMS,
};
