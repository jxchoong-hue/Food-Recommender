# Food Recommender Web Application

**Try it live:** [https://food-recommender-87dz.onrender.com](https://food-recommender-87dz.onrender.com)

A location-aware food discovery platform built for **Jom Bina Hackathon 2026**. FoodFinder matches your tastes, spice level, dietary needs and budget to a curated catalogue of 217 dishes, then points you to real places nearby — from famous restaurants to mamak stalls and roadside warungs — using the **Google Maps Platform Places API** (with an automatic OpenStreetMap fallback when no key is configured).

> **Note:** the live site runs on Render's free tier — after ~15 minutes of inactivity it sleeps, and the first request takes up to ~50 s to wake the server. Everything works identically once awake.

---

## Project Overview

Choosing where or what to eat in Malaysia is surprisingly hard: hundreds of cuisines, unclear dietary options, and generic review sites that don't know what you actually feel like eating today.

FoodFinder solves this with a **preference-based recommendation engine**. Instead of browsing endless listings, users answer a short, visual wizard — cuisines, food types, tastes, diet restrictions, spice level, meal time and budget — and the app's weighted scoring algorithm ranks the best-matching dishes. For each recommendation, it searches real venues within 10 km in Malaysia that plausibly serve that dish and shows them with distances and Google Maps links.

Venue discovery deliberately includes **every food-business size**: the Google Places integration searches all restaurant/café/bakery/dessert types *plus* local-term text searches (mamak, warung, kedai makan, gerai, penjaja, hawker, street food, kopitiam, 咖啡店, 小吃摊) so tiny stalls with zero reviews appear alongside famous restaurants. No minimum rating or review-count filter exists anywhere in the pipeline.

---

## Key Features

### Landing Page (`/`)
- **Hero section** with live dish statistics pulled from the API
- **Hot Deals & Promotions** — clearly labelled demo offers with validity periods and badges
- **Popular Food Categories** — 10 interactive category cards (Malaysian, Chinese, Japanese, Korean, Western, Thai, Indian, Fast Food, Desserts, Beverages) that expand in place to list every dish in that category with photos, spice level and vegetarian markers
- **Location-aware restaurant discovery** — share your GPS location or enter a city/area/postcode manually; two sections (*Highly Rated Nearby* and *Trending & Recommended*) display real venues with rating, review count, cuisine, distance, opening hours, address and Google Maps links
- **Food Map Explorer** — an interactive Leaflet map showing every food place Google Places finds in the chosen radius (1.5 / 3 / 5 / 10 km chips): map markers with info popups (rating, reviews, open-now, hours, directions) are synced both ways with a full place list; "Search this area" re-runs discovery after moving the map; all business sizes included, none filtered by popularity
- **Location persistence** — the selected location is remembered for the session and can be changed or refreshed anytime
- **Informational Terms & Conditions** — all 9 clauses displayed on the page, no acknowledgement gating

### Food Discovery Wizard (`/find`)
- **Three-step preference wizard**: cuisine groups, food categories, taste profile, dietary needs, budget slider (RM), spice level, meal type
- **Hard cuisine filter** — only dishes from the selected cuisines are ever recommended
- **Live recommendation results** with relative match percentages, ranked cards, dish photos and dietary tags
- **Dish details pop-up** — an in-page modal showing the dish's photo, cuisine, description, taste profile, suitable meal times and allergen info (closes via X, outside click, or Escape)
- **Nearby venue suggestions per dish** — real restaurants, mamak stalls, cafés, food courts and food shops within 10 km, matched by cuisine tags, category tags and venue-name keywords, ranked by true (haversine) distance
- **Interactive cursor and ambient effects** — custom cursor with trailing ring, wandering floating food emojis that react to the cursor (gentle attraction, soft repulsion, occasional lazy following), card tilts, sparkles on click, and mouse-following spotlight — all disabled on touch devices and under `prefers-reduced-motion`

### Backend
- **Weighted scoring engine** — cuisine, taste overlap, dietary compatibility (with hard allergen filtering), spice proximity, meal type and category matching
- **Google Places discovery proxy** (`server-places.js`) — Nearby Search across every food Place type plus local-term Text Searches (paginated), deduplicated by Place ID, 10-minute in-memory cache, photo proxy; the API key lives only in the server environment
- **Overpass relay proxy** with server-side result caching (grid-snapped queries defeat GPS jitter; background fetches warm the cache) — used as the automatic fallback when no Google key is configured
- **Nominatim geocoding proxies** for manual location search and reverse location labels
- Every recommendation and venue comes from real data — no fabricated ratings, reviews or restaurants; where a Google place has no rating, the UI says "No rating yet" instead of inventing one

---

## Technologies Used

| Layer | Technology |
|---|---|
| Backend | Node.js, Express 4 |
| Frontend | Vanilla HTML, CSS, JavaScript (no framework) |
| Restaurant/venue data | Google Maps Platform Places API (New) — Nearby + Text Search, server-side key; OpenStreetMap Overpass fallback |
| Map display | Leaflet with OpenStreetMap tiles |
| Geocoding | OpenStreetMap Nominatim (forward and reverse) |
| Food photos | Google Places photos (proxied) and Wikimedia REST API |
| Maps links | Google Maps URL API (Place-ID links for Google venues) |
| Package manager | npm |

---

## How It Works

1. **Arrive** — the landing page loads, showing promotions, categories and (once a location is set) real nearby restaurants.
2. **Pick a location** — allow GPS access or type a city/area/postcode; the app remembers it for the session.
3. **Start the wizard** — "Find My Food" opens a three-step preference flow: cuisines and food types, tastes and dietary needs, then budget, spice level and meal type.
4. **Get matched** — the Express backend scores every dish in the 217-dish catalogue against the preferences with a weighted algorithm, applies the cuisine hard filter, and returns the top 10.
5. **See results** — ranked dish cards show match percentages, photos, descriptions and dietary tags; "View Details" opens an in-page modal with the full profile.
6. **Find it nearby** — with a shared location, each dish card lists up to five real venues within 10 km in Malaysia that plausibly serve that dish, with distance, venue type and a Google Maps link.

---

## Project Structure

```
food-recommender/
├── server.js               # Express server: routes, scoring engine,
│                           #   Overpass relay proxy, geocode proxies,
│                           #   Google Places proxy routes
├── server-places.js        # Google Maps Platform Places API (New):
│                           #   Nearby type groups + local-term text
│                           #   searches, Place-ID dedupe, cache, photo proxy
├── package.json            # npm manifest (Express dependency, start script)
├── data/
│   └── dishes.json         # 217-dish catalogue (cuisine, taste, diet,
│                           #   allergens, spice, meal types, price, wiki link)
├── public/                 # Static files served by Express
│   ├── landing.html        # Landing page (/) — hero, promos, categories,
│   │                       #   location picker, Food Map Explorer,
│   │                       #   nearby restaurant sections
│   ├── index.html          # Food discovery wizard (/find) — preference steps,
│   │                       #   results, dish modal, venue matching
│   └── effects.js          # Shared ambient effects — interactive cursor and
│                           #   floating food emoji physics
└── scripts/                # One-off seed scripts used to build dishes.json
    ├── add-dishes.js       #   (v1, v2, v3), add-categories.js,
    └── ...                 #   add-wiki-names.js, make-mochi-*.js
```

---

## Installation and Setup

**Prerequisites:** [Node.js](https://nodejs.org/) 18 or newer (LTS recommended).

```bash
# 1. Clone the repository
git clone https://github.com/jxchoong-hue/Food-Recommender.git
cd Food-Recommender

# 2. Install dependencies
npm install

# 3. (Optional) configure the Google Maps Platform API key
#    Create a .env file in the project root:
#        GOOGLE_MAPS_API_KEY=your-key-here
#    Enable the "Places API (New)" on the key in Google Cloud Console.
#    Without a key, the site automatically uses OpenStreetMap instead.

# 4. Start the server
npm start
```

The app runs at **http://localhost:3000**. Without a Google key, no other configuration is needed. With a key, the Google Places API is billed per request by Google — the server caches each area for 10 minutes and never exposes the key to the browser.

---

## Live Deployment

The application is deployed on **Render** (Singapore region, free tier) and is publicly available at:

**https://food-recommender-87dz.onrender.com**

- The deployment auto-updates from this repository's `main` branch (`render.yaml` at the project root configures the service: `npm install` build, `npm start` run, `/api/dishes` health check).
- No environment variables are set on the live instance, so venue discovery runs in OpenStreetMap mode; adding `GOOGLE_MAPS_API_KEY` as a Render secret switches it to Google Places data without any code changes.
- Free-tier instances sleep after ~15 minutes idle — the first page load after a pause can take up to ~50 s while the server wakes.

---

## Usage Guide

- **Finding food:** open `/find`, step through the wizard selecting any combination of preferences, then press **Find My Food**. Use **Reset Filters** to start over, or **Change my preferences** from the results view.
- **Dish details:** on any result card, press **View Details** to open the pop-up; close it with the X button, clicking outside, or the Escape key.
- **Nearby restaurants:** when the browser asks for location, allow it (or enter a location manually on the landing page). Each recommendation then lists real venues nearby with distances — click **Open in Maps** for directions.
- **Browsing by category:** on the landing page, tap any category card to expand its full dish list without leaving the page.
- **Food Map Explorer:** scroll to the map section, pick a radius chip (1.5–10 km), and every food place in the circle appears as a marker and card. Move the map and press **Search this area** to discover a new neighbourhood. Clicking a card flies to its marker; clicking a marker highlights its card.
- **Tips:** venue data comes from Google Places (fast, includes small stalls) when a key is configured; otherwise OpenStreetMap, whose first search for a new area can take up to ~30 s (repeat searches return instantly from the cache). Location sharing works best on GPS-equipped devices; desktop accuracy depends on the browser.

---

## Screenshots

| Landing page | Food discovery wizard |
|---|---|
| _placeholder — homepage hero and categories_ | _placeholder — preference steps_ |

| Food matches | Dish details pop-up |
|---|---|
| _placeholder — ranked recommendations_ | _placeholder — dish detail modal_ |

_Screenshots to be added._

---

## Team Members

| Name | Role |
|---|---|
| CHOONG JIA XIN | Team Leader |
| LEE YET YON    | Team Member |

---

## Future Improvements

- Opening-hours-aware suggestions ("open now for dinner")
- User accounts and saved preference profiles across sessions
- Machine-learning recommendations that learn from accepted or dismissed suggestions
- Price-aware scoring using the dish price data already in the catalogue
- Direct integration with food-delivery platforms for ordering
- Progressive Web App support for offline browsing of the dish catalogue

---

## Acknowledgements

- **[Google Maps Platform](https://developers.google.com/maps)** — Places API (New) for food-place discovery and photos, with attribution displayed on the map
- **[OpenStreetMap](https://www.openstreetmap.org/copyright)** and the **Overpass API** — fallback venue data and map tiles, under ODbL
- **[Nominatim](https://nominatim.org/)** — geocoding for manual location entry and reverse location labels
- **[Wikimedia REST API](https://www.mediawiki.org/wiki/Wikipedia_API)** — free food photography via Wikipedia thumbnails
- **[Leaflet](https://leafletjs.com/)** — the interactive map
- **[Express](https://expressjs.com/)** — web server framework
- Built for **Jom Bina Hackathon 2026**
