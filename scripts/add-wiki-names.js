// Add Wikipedia article titles to dishes so the UI can fetch a photo per dish
// with a single exact REST call (replacing the multi-step search fallback).
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '..', 'data', 'dishes.json');
const dishes = JSON.parse(fs.readFileSync(file, 'utf8'));

// dish name -> Wikipedia article title with a photo
const WIKI = {
  'Pad Thai': 'Pad thai',
  'Margherita Pizza': 'Pizza margherita',
  'Sushi Platter': 'Sushi',
  'Chicken Tikka Masala': 'Chicken tikka masala',
  'Vegetable Stir Fry': 'Stir frying',
  'Beef Tacos': 'Taco',
  'Greek Salad': 'Greek salad',
  'French Toast': 'French toast',
  'Ramen Bowl': 'Ramen',
  'Mango Sticky Rice': 'Mango sticky rice',
  'Hummus & Pita Plate': 'Hummus',
  'Spaghetti Carbonara': 'Carbonara',
  'Vegetarian Sushi Rolls': 'Sushi',
  'Butter Chicken': 'Butter chicken',
  'Caprese Sandwich': 'Caprese salad',
  'Tom Yum Soup': 'Tom yum',
  'Veggie Breakfast Burrito': 'Breakfast burrito',
  'Tofu Buddha Bowl': 'Buddha bowl',
  'Bibimbap': 'Bibimbap',
  'Kimchi Jjigae': 'Kimchi-jjigae',
  'Pho Bo': 'Pho',
  'Banh Mi': 'Bánh mì',
  'Nasi Lemak': 'Nasi lemak',
  'Laksa': 'Laksa',
  'Nasi Goreng': 'Nasi goreng',
  'Gado Gado': 'Gado-gado',
  'Hainanese Chicken Rice': 'Hainanese chicken rice',
  'Char Kway Teow': 'Char kway teow',
  'Chicken Adobo': 'Adobo',
  'Pancit Bihon': 'Pancit',
  'Beef Noodle Soup': 'Beef noodle soup',
  'Bubble Tea & Popcorn Chicken': 'Bubble tea',
  'Char Siu Rice': 'Char siu',
  'Dim Sum Selection': 'Dim sum',
  'Chicken Doner Kebab': 'Döner kebab',
  'Baklava': 'Baklava',
  'Beef Burger': 'Hamburger',
  'Creamy Mushroom Pasta': 'Fettuccine Alfredo',
  'Coq au Vin': 'Coq au vin',
  'Creme Brulee': 'Crème brûlée',
  'Fish and Chips': 'Fish and chips',
  "Shepherd's Pie": 'Cottage pie',
  'Paella Valenciana': 'Paella',
  'Tortilla Espanola': 'Spanish omelette',
  'Pork Schnitzel': 'Schnitzel',
  'Pretzel & Obatzde': 'Brezel',
  'Grilled Halloumi Bowl': 'Halloumi',
  'Ratatouille': 'Ratatouille',
  'Bacalhau a Bras': 'Bacalhau à Brás',
  'Pastel de Nata': 'Pastel de nata',
  'Tabbouleh & Falafel': 'Falafel',
  'Shish Tawook': 'Shish taouk',
  'Ghormeh Sabzi': 'Ghormeh sabzi',
  'Jeweled Rice': 'Jujeh kabab',
  'Chicken Tagine': 'Tagine',
  'Couscous Royale': 'Couscous',
  'Doro Wat': 'Doro wat',
  'Misir Wat': 'Wat (food)',
  'Feijoada': 'Feijoada',
  'Pao de Queijo': 'Pão de queijo',
  'Jerk Chicken': 'Jerk chicken',
  'Rice and Peas': 'Rice and peas',
  'Avocado Smash Toast': 'Avocado toast',
  'Lamingtons': 'Lamington (cake)',
  'Jollof Rice': 'Jollof rice',
  'Bobotie': 'Bobotie',
  'Ribeye Steak': 'Rib eye steak',
  'Chicken Chop': 'Chicken chop',
  'Grilled Salmon Steak': 'Salmon as food',
  'BBQ Mixed Grill Platter': 'Barbecue',
  'Shabu-Shabu Buffet': 'Shabu-shabu',
  'International Buffet Dinner': 'Buffet',
  'Crispy Fried Chicken': 'Fried chicken',
  'Lobster Roll': 'Lobster roll',
};

let tagged = 0, missing = [];
dishes.forEach((d) => {
  if (WIKI[d.name]) { d.wiki = WIKI[d.name]; tagged++; }
  else missing.push(d.name);
});
fs.writeFileSync(file, JSON.stringify(dishes, null, 2));
console.log('tagged:', tagged, '/', dishes.length, '\nmissing:', missing.join(', ') || 'none');
