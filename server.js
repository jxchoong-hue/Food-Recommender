const express = require('express');
const path = require('path');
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

app.get('/api/dishes', (req, res) => {
  res.json(dishes);
});

app.post('/api/recommend', (req, res) => {
  const prefs = req.body || {};
  let results = dishes
    .map((dish) => ({ ...dish, score: scoreDish(dish, prefs) }))
    .sort((a, b) => b.score - a.score);

  // Serve only dishes the algorithm actually likes, fallback to top 5 otherwise.
  results = results.filter((d) => d.score > 0).slice(0, 6);
  if (results.length === 0) {
    results = dishes.slice(0, 5).map((d) => ({ ...d, score: 0 }));
  }
  res.json({ count: results.length, recommendations: results });
});

app.listen(PORT, () => {
  console.log(`Food recommender running at http://localhost:${PORT}`);
});
