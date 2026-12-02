const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '..', 'data', 'dishes.json');
const dishes = JSON.parse(fs.readFileSync(file, 'utf8'));

// category tags by dish id
const CATS = {
  1: [],                                   // Pad Thai
  2: ['Fast Food'],                        // Margherita Pizza
  3: ['Seafood'],                          // Sushi Platter
  4: [],                                   // Chicken Tikka Masala
  5: ['Vegetarian', 'Vegan'],              // Vegetable Stir Fry
  6: ['Fast Food'],                        // Beef Tacos
  7: ['Vegetarian'],                       // Greek Salad
  8: ['Fast Food'],                        // French Toast
  9: [],                                   // Ramen Bowl
  10: ['Vegan', 'Vegetarian'],             // Mango Sticky Rice
  11: ['Vegetarian', 'Vegan'],             // Hummus & Pita Plate
  12: [],                                  // Carbonara
  13: ['Vegetarian', 'Vegan'],             // Vegetarian Sushi Rolls
  14: [],                                  // Butter Chicken
  15: ['Vegetarian'],                      // Caprese Sandwich
  16: ['Seafood'],                         // Tom Yum Soup
  17: ['Vegetarian'],                      // Veggie Breakfast Burrito
  18: ['Vegetarian', 'Vegan'],             // Tofu Buddha Bowl (Fusion -> category too)
  19: [], 20: [], 21: [],                  // Bibimbap, Kimchi Jjigae, Pho Bo
  22: ['Fast Food'],                       // Banh Mi
  23: [],                                  // Nasi Lemak
  24: ['Seafood'],                         // Laksa
  25: [],                                  // Nasi Goreng
  26: ['Vegetarian'],                      // Gado Gado
  27: [], 28: ['Seafood'], 29: [], 30: [], // Hainanese, Char Kway Teow, Adobo, Pancit
  31: [],                                  // Beef Noodle Soup
  32: ['Fast Food'],                       // Bubble Tea & Popcorn Chicken
  33: ['BBQ / Grill'],                     // Char Siu Rice
  34: ['Seafood'],                         // Dim Sum Selection
  35: ['Fast Food', 'BBQ / Grill'],        // Chicken Doner Kebab
  36: [],                                  // Baklava
  37: ['Fast Food'],                       // Beef Burger
  38: ['Vegetarian'],                      // Creamy Mushroom Pasta
  39: [],                                  // Coq au Vin
  40: [],                                  // Creme Brulee
  41: ['Seafood', 'Fast Food'],            // Fish and Chips
  42: [],                                  // Shepherd's Pie
  43: ['Seafood'],                         // Paella Valenciana
  44: ['Vegetarian'],                      // Tortilla Espanola
  45: [],                                  // Pork Schnitzel
  46: ['Vegetarian'],                      // Pretzel & Obatzde
  47: ['Vegetarian'],                      // Grilled Halloumi Bowl
  48: ['Vegetarian', 'Vegan'],             // Ratatouille
  49: ['Seafood'],                         // Bacalhau a Bras
  50: [],                                  // Pastel de Nata
  51: ['Vegetarian', 'Vegan'],             // Tabbouleh & Falafel
  52: ['BBQ / Grill'],                     // Shish Tawook
  53: [], 54: ['Vegetarian'], 55: [],      // Ghormeh Sabzi, Jeweled Rice, Chicken Tagine
  56: [], 57: [],                          // Couscous Royale, Doro Wat
  58: ['Vegetarian', 'Vegan'],             // Misir Wat
  59: [],                                  // Feijoada
  60: ['Vegetarian'],                      // Pao de Queijo
  61: ['BBQ / Grill'],                     // Jerk Chicken
  62: ['Vegetarian', 'Vegan'],             // Rice and Peas
  63: ['Vegetarian'],                      // Avocado Smash Toast
  64: [],                                  // Lamingtons
  65: ['Vegetarian', 'Vegan'],             // Jollof Rice
  66: [],                                  // Bobotie
};

dishes.forEach((d) => { d.categories = CATS[d.id] || []; });

const add = [
  { name: 'Ribeye Steak', cuisine: 'Western', taste: ['savory', 'umami'], diet: [], allergens: [], vegetarian: false, spice: 0, mealTypes: ['dinner'], difficulty: 'medium', time: 30, categories: ['Steakhouse', 'BBQ / Grill'], description: 'Flame-grilled ribeye with charred crust and garlic butter.' },
  { name: 'Chicken Chop', cuisine: 'Western', taste: ['savory'], diet: [], allergens: ['gluten', 'egg'], vegetarian: false, spice: 0, mealTypes: ['dinner'], difficulty: 'easy', time: 30, categories: ['Steakhouse'], description: 'Pan-seared chicken chop with mushroom sauce and fries.' },
  { name: 'Grilled Salmon Steak', cuisine: 'Fusion', taste: ['savory', 'umami', 'fresh'], diet: ['gluten-free'], allergens: ['fish'], vegetarian: false, spice: 0, mealTypes: ['dinner'], difficulty: 'easy', time: 25, categories: ['Seafood', 'BBQ / Grill', 'Steakhouse'], description: 'Char-grilled salmon with lemon herb drizzle and greens.' },
  { name: 'BBQ Mixed Grill Platter', cuisine: 'BBQ / Grill', taste: ['savory', 'umami'], diet: [], allergens: [], vegetarian: false, spice: 1, mealTypes: ['dinner'], difficulty: 'medium', time: 50, categories: ['BBQ / Grill', 'Steakhouse'], description: 'Smoky platter of grilled meats and vegetables over charcoal.' },
  { name: 'Shabu-Shabu Buffet', cuisine: 'Japanese', taste: ['savory', 'umami', 'fresh'], diet: [], allergens: ['soy', 'fish'], vegetarian: false, spice: 0, mealTypes: ['dinner'], difficulty: 'easy', time: 60, categories: ['Buffet'], description: 'Hotpot buffet with paper-thin beef, vegetables, and dipping sauces.' },
  { name: 'International Buffet Dinner', cuisine: 'Fusion', taste: ['savory', 'sweet'], diet: [], allergens: [], vegetarian: false, spice: 1, mealTypes: ['dinner'], difficulty: 'easy', time: 90, categories: ['Buffet'], description: 'All-you-can-eat spread of live stations, seafood, and desserts.' },
  { name: 'Crispy Fried Chicken', cuisine: 'American', taste: ['savory', 'umami'], diet: [], allergens: ['gluten', 'egg'], vegetarian: false, spice: 1, mealTypes: ['lunch', 'dinner'], difficulty: 'easy', time: 35, categories: ['Fast Food'], description: 'Golden buttermilk-brined fried chicken with crunchy crust.' },
  { name: 'Lobster Roll', cuisine: 'American', taste: ['savory', 'sweet'], diet: [], allergens: ['shellfish', 'gluten', 'dairy'], vegetarian: false, spice: 0, mealTypes: ['lunch'], difficulty: 'medium', time: 30, categories: ['Seafood', 'Fast Food'], description: 'Buttered brioche piled with chilled lobster salad.' },
];
let id = Math.max(...dishes.map((d) => d.id));
add.forEach((d) => dishes.push({ id: ++id, ...d }));

fs.writeFileSync(file, JSON.stringify(dishes, null, 2));
const counts = {};
dishes.forEach((d) => (d.categories || []).forEach((c) => (counts[c] = (counts[c] || 0) + 1)));
console.log('total dishes:', dishes.length, '\ncategory counts:', counts);
