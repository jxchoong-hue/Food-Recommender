const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '..', 'data', 'dishes.json');
const dishes = JSON.parse(fs.readFileSync(file, 'utf8'));

// Expand every Popular Food Category with more dishes (Malaysian local food,
// Asian, Western, snacks, desserts, drinks). Each carries the full schema so
// the wizard's scoring and the restaurant matching keep working, plus a
// `price` in RM shown on the landing category cards.
const add = [
  // ---------- Malaysian (11 -> 21) ----------
  { name: 'Nasi Goreng Kampung', cuisine: 'Malaysian', taste: ['savory', 'spicy'], diet: [], allergens: ['egg', 'anchovies'], vegetarian: false, spice: 2, mealTypes: ['breakfast', 'lunch', 'dinner'], description: 'Village-style fried rice with kangkung, anchovies, and chili sambal.', categories: [], wiki: 'Nasi goreng', price: 7 },
  { name: 'Mee Rebus', cuisine: 'Malaysian', taste: ['savory', 'sweet'], diet: [], allergens: ['egg', 'soy', 'gluten'], vegetarian: false, spice: 1, mealTypes: ['breakfast', 'lunch'], description: 'Yellow noodles in thick sweet-potato gravy with egg and fried shallots.', categories: [], wiki: 'Mee rebus', price: 7 },
  { name: 'Nasi Kerabu', cuisine: 'Malaysian', taste: ['savory', 'fresh'], diet: [], allergens: ['fish'], vegetarian: false, spice: 2, mealTypes: ['lunch', 'dinner'], description: 'Kelantanese blue-glutinous rice with herbal salad, budu, and fried chicken.', categories: [], wiki: 'Nasi kerabu', price: 10 },
  { name: 'Ayam Percik', cuisine: 'Malaysian', taste: ['spicy', 'savory'], diet: [], allergens: [], vegetarian: false, spice: 3, mealTypes: ['lunch', 'dinner'], description: 'Grilled chicken basted in coconut-chili percik sauce.', categories: ['BBQ / Grill'], wiki: 'Ayam percik', price: 9 },
  { name: 'Murtabak', cuisine: 'Malaysian', taste: ['savory', 'spicy'], diet: [], allergens: ['gluten', 'egg', 'meat'], vegetarian: false, spice: 2, mealTypes: ['dinner'], description: 'Stuffed pan-fried pancake with minced meat, onion, and egg.', categories: [], wiki: 'Murtabak', price: 8 },
  { name: 'Rojak', cuisine: 'Malaysian', taste: ['sweet', 'sour', 'spicy'], diet: ['vegetarian'], allergens: ['peanuts', 'soy'], vegetarian: true, spice: 1, mealTypes: ['snack'], description: 'Fruits and vegetables tossed in sticky prawn-paste dressing with peanuts.', categories: ['Vegetarian'], wiki: 'Rojak', price: 6 },
  { name: 'Nasi Kandar', cuisine: 'Malaysian', taste: ['spicy', 'savory', 'umami'], diet: [], allergens: [], vegetarian: false, spice: 3, mealTypes: ['lunch', 'dinner'], description: 'Rice piled with curries and side dishes, flooded in mixed kuah banjir.', categories: [], wiki: 'Nasi Kandar', price: 12 },
  { name: 'Kuih Lapis', cuisine: 'Malaysian', taste: ['sweet'], diet: ['vegetarian'], allergens: ['dairy'], vegetarian: true, spice: 0, mealTypes: ['dessert', 'snack'], description: 'Steamed rainbow layer cake, soft and coconutty.', categories: ['Vegetarian', 'Desserts'], wiki: 'Kuih lapis', price: 3 },
  { name: 'Teh Tarik', cuisine: 'Malaysian', taste: ['sweet', 'creamy'], diet: ['vegetarian'], allergens: ['dairy'], vegetarian: true, spice: 0, mealTypes: ['breakfast', 'snack'], description: '"Pulled" frothy milk tea, the national drink of Malaysia.', categories: ['Vegetarian', 'Beverages'], wiki: 'Teh tarik', price: 3 },
  { name: 'Ais Kacang', cuisine: 'Malaysian', taste: ['sweet'], diet: ['vegetarian'], allergens: ['peanuts', 'dairy', 'corn'], vegetarian: true, spice: 0, mealTypes: ['dessert', 'snack'], description: 'Shaved-ice mountain with syrup, sweet corn, red beans, and ice cream.', categories: ['Vegetarian', 'Desserts', 'Beverages'], wiki: 'Ais kacang', price: 5 },

  // ---------- Chinese (11 -> 21) ----------
  { name: 'Hainanese Chicken Chop', cuisine: 'Chinese', taste: ['savory'], diet: [], allergens: ['gluten', 'egg', 'dairy'], vegetarian: false, spice: 0, mealTypes: ['dinner'], description: 'Colonial-era classic: breaded chicken chop with gravy and peas.', categories: [], wiki: 'Chicken chop', price: 14 },
  { name: 'Yee Mee Soup', cuisine: 'Chinese', taste: ['savory', 'umami'], diet: [], allergens: ['gluten', 'egg', 'seafood'], vegetarian: false, spice: 1, mealTypes: ['lunch', 'dinner'], description: 'Crispy egg noodles softened in rich pork-prawn broth.', categories: ['Seafood'], wiki: 'Yi mein', price: 9 },
  { name: 'Lou Shu Fan', cuisine: 'Chinese', taste: ['savory', 'umami'], diet: [], allergens: ['gluten', 'soy'], vegetarian: false, spice: 1, mealTypes: ['breakfast', 'lunch'], description: '"Rat tail" short rice noodles, silky in dark soy and minced pork.', categories: [], wiki: 'Silver needle noodles', price: 7 },
  { name: 'Claypot Chicken Rice', cuisine: 'Chinese', taste: ['savory', 'umami'], diet: [], allergens: ['soy'], vegetarian: false, spice: 1, mealTypes: ['dinner'], description: 'Rice slow-cooked in claypot with chicken, mushroom, and salted fish.', categories: [], wiki: 'Claypot rice', price: 11 },
  { name: 'Chee Cheong Fun', cuisine: 'Chinese', taste: ['savory', 'sweet'], diet: [], allergens: ['gluten', 'soy'], vegetarian: false, spice: 0, mealTypes: ['breakfast', 'snack'], description: 'Silky rice noodle rolls drizzled with sweet sauce and sesame.', categories: [], wiki: 'Cheong fun', price: 6 },
  { name: 'Yong Tau Foo', cuisine: 'Chinese', taste: ['savory', 'fresh'], diet: [], allergens: ['soy', 'fish', 'gluten'], vegetarian: false, spice: 1, mealTypes: ['lunch', 'dinner'], description: 'Stuffed tofu, chilies, and vegetables in clear broth with choice noodles.', categories: [], wiki: 'Yong tau foo', price: 9 },
  { name: 'Kai Fan', cuisine: 'Chinese', taste: ['savory'], diet: ['gluten-free'], allergens: ['soy'], vegetarian: false, spice: 0, mealTypes: ['lunch', 'dinner'], description: 'Poached chicken over rice with ginger-scallion oil, the simple classic.', categories: [], wiki: 'Hainanese chicken rice', price: 8 },
  { name: 'Char Hor Fun', cuisine: 'Chinese', taste: ['savory', 'umami'], diet: [], allergens: ['gluten', 'seafood', 'soy'], vegetarian: false, spice: 1, mealTypes: ['dinner'], description: 'Flat noodles topped with silky egg-prawn gravy, wok-smoked underneath.', categories: ['Seafood'], wiki: 'Hor fun', price: 9 },
  { name: 'Hakka Mee', cuisine: 'Chinese', taste: ['savory', 'umami'], diet: [], allergens: ['gluten', 'soy', 'pork'], vegetarian: false, spice: 1, mealTypes: ['lunch', 'dinner'], description: 'Springy noodles tossed in minced-pork soy dressing with spring onion.', categories: [], wiki: 'Hakka noodles', price: 7 },
  { name: 'Tau Fu Fa', cuisine: 'Chinese', taste: ['sweet'], diet: ['vegetarian', 'vegan'], allergens: ['soy'], vegetarian: true, spice: 0, mealTypes: ['dessert', 'snack'], description: 'Warm silken tofu pudding in palm-sugar ginger syrup.', categories: ['Vegetarian', 'Vegan', 'Desserts', 'Beverages'], wiki: 'Douhua', price: 4 },

  // ---------- Japanese (11 -> 19) ----------
  { name: 'Chicken Teriyaki Don', cuisine: 'Japanese', taste: ['sweet', 'savory', 'umami'], diet: [], allergens: ['soy', 'gluten'], vegetarian: false, spice: 0, mealTypes: ['lunch', 'dinner'], description: 'Glazed teriyaki chicken over steamed rice with sesame.', categories: [], wiki: 'Teriyaki', price: 13 },
  { name: 'Unagi Don', cuisine: 'Japanese', taste: ['sweet', 'savory', 'umami'], diet: [], allergens: ['fish', 'soy', 'gluten'], vegetarian: false, spice: 0, mealTypes: ['lunch', 'dinner'], description: 'Grilled eel lacquered in sweet kabayaki sauce over rice.', categories: ['Seafood'], wiki: 'Unadon', price: 22 },
  { name: 'Chicken Katsu Curry', cuisine: 'Japanese', taste: ['savory', 'spicy'], diet: [], allergens: ['gluten', 'egg', 'dairy'], vegetarian: false, spice: 1, mealTypes: ['lunch', 'dinner'], description: 'Crispy cutlet over rice drowned in mild Japanese curry roux.', categories: [], wiki: 'Katsu curry', price: 16 },
  { name: 'Chawanmushi', cuisine: 'Japanese', taste: ['savory', 'umami'], diet: ['gluten-free'], allergens: ['egg', 'seafood'], vegetarian: false, spice: 0, mealTypes: ['snack'], description: 'Silky steamed egg custard with chicken, shrimp, and shiitake.', categories: ['Seafood'], wiki: 'Chawanmushi', price: 8 },
  { name: 'Chicken Yakitori', cuisine: 'Japanese', taste: ['savory', 'sweet', 'umami'], diet: [], allergens: ['soy'], vegetarian: false, spice: 0, mealTypes: ['snack', 'dinner'], description: 'Charcoal-skewered chicken glazed in tare, crisp skin juicy meat.', categories: ['BBQ / Grill'], wiki: 'Yakitori', price: 10 },
  { name: 'Sukiyaki', cuisine: 'Japanese', taste: ['sweet', 'savory', 'umami'], diet: [], allergens: ['soy', 'egg', 'gluten'], vegetarian: false, spice: 0, mealTypes: ['dinner'], description: 'Simmered hotpot of beef slices, tofu, and greens in sweet soy broth.', categories: [], wiki: 'Sukiyaki', price: 25 },
  { name: 'Onigiri', cuisine: 'Japanese', taste: ['savory', 'umami'], diet: [], allergens: ['soy'], vegetarian: false, spice: 0, mealTypes: ['snack', 'lunch'], description: 'Triangle rice ball wrapped in nori with a savoury filling.', categories: [], wiki: 'Onigiri', price: 5 },
  { name: 'Matcha Soft Serve', cuisine: 'Japanese', taste: ['sweet', 'fresh'], diet: ['vegetarian'], allergens: ['dairy'], vegetarian: true, spice: 0, mealTypes: ['dessert', 'snack'], description: 'Creamy green-tea ice cream with a gentle bitter finish.', categories: ['Vegetarian', 'Desserts', 'Beverages'], wiki: 'Matcha', price: 8 },

  // ---------- Korean (11 -> 19) ----------
  { name: 'Kimchi Jjigae (Kimchi Stew)', cuisine: 'Korean', taste: ['spicy', 'sour', 'umami'], diet: [], allergens: ['soy', 'fish'], vegetarian: false, spice: 3, mealTypes: ['lunch', 'dinner'], description: 'Aged-kimchi stew with tofu, pork, and gochugaru broth.', categories: [], wiki: 'Kimchi-jjigae', price: 18 },
  { name: 'Sundubu Jjigae', cuisine: 'Korean', taste: ['spicy', 'savory', 'umami'], diet: [], allergens: ['soy', 'egg', 'seafood'], vegetarian: false, spice: 3, mealTypes: ['lunch', 'dinner'], description: 'Soft tofu stew, still bubbling, with seafood and cracked egg.', categories: ['Seafood'], wiki: 'Sundubu-jjigae', price: 19 },
  { name: 'Kimbap', cuisine: 'Korean', taste: ['savory', 'fresh'], diet: [], allergens: ['egg', 'soy', 'fish'], vegetarian: false, spice: 0, mealTypes: ['snack', 'lunch'], description: 'Korean rice rolls with spinach, egg, pickled radish, and crab stick.', categories: [], wiki: 'Gimbap', price: 10 },
  { name: 'Dakgangjeong', cuisine: 'Korean', taste: ['sweet', 'spicy'], diet: [], allergens: ['gluten', 'soy', 'peanuts'], vegetarian: false, spice: 2, mealTypes: ['snack'], description: 'Double-fried chicken bites glazed in sweet-spicy soy garlic sauce.', categories: ['Fast Food'], wiki: 'Dakgangjeong', price: 14 },
  { name: 'Jajangmyeon', cuisine: 'Korean', taste: ['savory', 'umami'], diet: [], allergens: ['gluten', 'soy'], vegetarian: false, spice: 0, mealTypes: ['lunch', 'dinner'], description: 'Korean-Chinese noodles in glossy black bean paste with pork.', categories: [], wiki: 'Jajangmyeon', price: 15 },
  { name: 'Galbi', cuisine: 'Korean', taste: ['sweet', 'savory', 'umami'], diet: [], allergens: ['soy', 'gluten'], vegetarian: false, spice: 1, mealTypes: ['dinner'], description: 'Marinated short ribs grilled tableside, caramelised and smoky.', categories: ['BBQ / Grill'], wiki: 'Galbi', price: 32 },
  { name: 'Bingsu', cuisine: 'Korean', taste: ['sweet', 'fresh'], diet: ['vegetarian'], allergens: ['dairy', 'gluten'], vegetarian: true, spice: 0, mealTypes: ['dessert'], description: 'Milk-flake shaved ice mountain topped with fruit and condensed milk.', categories: ['Vegetarian', 'Desserts'], wiki: 'Bingsu', price: 16 },
  { name: 'Yuja Tea', cuisine: 'Korean', taste: ['sweet', 'sour'], diet: ['vegetarian', 'vegan'], allergens: [], vegetarian: true, spice: 0, mealTypes: ['snack'], description: 'Hot citron honey tea, soothing and fragrant.', categories: ['Vegetarian', 'Vegan', 'Beverages'], wiki: 'Yuja tea', price: 8 },

  // ---------- Western (22 -> 30) ----------
  { name: 'Aglio e Olio', cuisine: 'Italian', taste: ['savory', 'umami'], diet: ['vegetarian'], allergens: ['gluten'], vegetarian: true, spice: 1, mealTypes: ['lunch', 'dinner'], description: 'Spaghetti in garlic, chili flakes, and good olive oil — five ingredients.', categories: ['Vegetarian'], wiki: 'Aglio e olio', price: 15 },
  { name: 'Margherita Flatbread', cuisine: 'Italian', taste: ['savory', 'fresh'], diet: ['vegetarian'], allergens: ['gluten', 'dairy'], vegetarian: true, spice: 0, mealTypes: ['lunch', 'dinner'], description: 'Thin-crust flatbread with tomato, mozzarella, and basil.', categories: ['Vegetarian', 'Fast Food'], wiki: 'Pizza margherita', price: 16 },
  { name: 'Carbonara Spaghetti', cuisine: 'Italian', taste: ['savory', 'umami'], diet: [], allergens: ['gluten', 'egg', 'dairy'], vegetarian: false, spice: 0, mealTypes: ['dinner'], description: 'Roman classic: egg-yolk cream, pecorino, guanciale, cracked pepper.', categories: [], wiki: 'Carbonara', price: 18 },
  { name: 'Chicken Schnitzel', cuisine: 'German', taste: ['savory'], diet: [], allergens: ['gluten', 'egg'], vegetarian: false, spice: 0, mealTypes: ['lunch', 'dinner'], description: 'Flattened chicken breast in golden breadcrumbs with lemon wedge.', categories: [], wiki: 'Schnitzel', price: 17 },
  { name: 'Fish Burger', cuisine: 'American', taste: ['savory', 'fresh'], diet: [], allergens: ['gluten', 'fish', 'egg'], vegetarian: false, spice: 1, mealTypes: ['lunch', 'dinner'], description: 'Crispy battered fish fillet with tartar sauce in a soft potato bun.', categories: ['Fast Food', 'Seafood'], wiki: 'Fish sandwich', price: 14 },
  { name: 'Grilled Cheese Sandwich', cuisine: 'American', taste: ['savory'], diet: ['vegetarian'], allergens: ['gluten', 'dairy'], vegetarian: true, spice: 0, mealTypes: ['breakfast', 'snack'], description: 'Golden butter-fried sandwich oozing with melted cheese.', categories: ['Vegetarian', 'Fast Food'], wiki: 'Grilled cheese', price: 10 },
  { name: 'Bangers and Mash', cuisine: 'British', taste: ['savory'], diet: [], allergens: [], vegetarian: false, spice: 0, mealTypes: ['dinner'], description: 'Pork sausages over creamy mash with onion gravy.', categories: [], wiki: 'Bangers and mash', price: 18 },
  { name: 'French Onion Soup', cuisine: 'French', taste: ['savory', 'umami', 'sweet'], diet: ['vegetarian'], allergens: ['gluten', 'dairy'], vegetarian: true, spice: 0, mealTypes: ['lunch', 'dinner'], description: 'Caramelised-onion broth under a gratinéed cheese crouton lid.', categories: ['Vegetarian'], wiki: 'French onion soup', price: 14 },
  { name: 'Apple Pie Slice', cuisine: 'American', taste: ['sweet'], diet: ['vegetarian'], allergens: ['gluten', 'dairy'], vegetarian: true, spice: 0, mealTypes: ['dessert', 'snack'], description: 'Flaky double-crust pie with spiced cinnamon apple filling.', categories: ['Vegetarian', 'Desserts'], wiki: 'Apple pie', price: 9 },
  { name: 'Iced Lemon Tea', cuisine: 'Western', taste: ['sweet', 'sour'], diet: ['vegetarian', 'vegan'], allergens: [], vegetarian: true, spice: 0, mealTypes: ['snack'], description: 'Freshly brewed tea over ice with lemon and a touch of syrup.', categories: ['Vegetarian', 'Vegan', 'Beverages'], wiki: 'Iced tea', price: 5 },

  // ---------- Thai (11 -> 18) ----------
  { name: 'Tom Kha Gai', cuisine: 'Thai', taste: ['savory', 'sour'], diet: ['gluten-free'], allergens: ['chicken', 'fish'], vegetarian: false, spice: 2, mealTypes: ['lunch', 'dinner'], description: 'Creamy coconut-galangal soup with chicken and kaffir lime.', categories: [], wiki: 'Tom kha gai', price: 14 },
  { name: 'Khao Pad', cuisine: 'Thai', taste: ['savory'], diet: [], allergens: ['egg', 'fish', 'soy'], vegetarian: false, spice: 1, mealTypes: ['lunch', 'dinner'], description: 'Thai fried rice with basil, cucumber, and lime wedge.', categories: [], wiki: 'Khao pad', price: 11 },
  { name: 'Laab', cuisine: 'Thai', taste: ['spicy', 'sour'], diet: ['gluten-free'], allergens: ['fish'], vegetarian: false, spice: 3, mealTypes: ['lunch', 'dinner'], description: 'Isan minced-meat salad with toasted rice, lime, chili, and mint.', categories: [], wiki: 'Larb', price: 13 },
  { name: 'Khao Man Gai', cuisine: 'Thai', taste: ['savory', 'fresh'], diet: ['gluten-free'], allergens: ['soy'], vegetarian: false, spice: 1, mealTypes: ['lunch', 'dinner'], description: 'Poached chicken with rice cooked in chicken broth and ginger sauce.', categories: [], wiki: 'Khao man kai', price: 10 },
  { name: 'Moo Ping', cuisine: 'Thai', taste: ['sweet', 'savory'], diet: [], allergens: ['soy', 'pork'], vegetarian: false, spice: 1, mealTypes: ['snack'], description: 'Grilled coconut-milk pork skewers with sticky rice and jaew dip.', categories: ['BBQ / Grill'], wiki: 'Moo ping', price: 8 },
  { name: 'Pineapple Fried Rice', cuisine: 'Thai', taste: ['sweet', 'savory'], diet: [], allergens: ['egg', 'fish', 'cashew'], vegetarian: false, spice: 1, mealTypes: ['lunch', 'dinner'], description: 'Curry-scented fried rice served in a pineapple shell with cashews.', categories: [], wiki: 'Thai fried rice', price: 13 },
  { name: 'Khao Niao Mamuang', cuisine: 'Thai', taste: ['sweet'], diet: ['vegetarian', 'vegan', 'gluten-free'], allergens: [], vegetarian: true, spice: 0, mealTypes: ['dessert', 'snack'], description: 'Sweet coconut sticky rice with ripe mango and roasted sesame (mango sticky rice).', categories: ['Vegetarian', 'Vegan', 'Desserts'], wiki: 'Mango sticky rice', price: 9 },
  { name: 'Cha Yen', cuisine: 'Thai', taste: ['sweet', 'creamy'], diet: ['vegetarian'], allergens: ['dairy'], vegetarian: true, spice: 0, mealTypes: ['snack'], description: 'Bold orange Thai iced tea with condensed milk over crushed ice.', categories: ['Vegetarian', 'Beverages'], wiki: 'Thai tea', price: 6 },

  // ---------- Indian (2 -> 10) ----------
  { name: 'Tandoori Chicken', cuisine: 'Indian', taste: ['spicy', 'smoky', 'umami'], diet: ['gluten-free'], allergens: ['dairy'], vegetarian: false, spice: 2, mealTypes: ['dinner'], description: 'Yogurt-marinated chicken roasted red in the tandoor.', categories: ['BBQ / Grill'], wiki: 'Tandoori chicken', price: 15 },
  { name: 'Palak Paneer', cuisine: 'Indian', taste: ['savory', 'umami'], diet: ['vegetarian', 'gluten-free'], allergens: ['dairy'], vegetarian: true, spice: 1, mealTypes: ['lunch', 'dinner'], description: 'Creamed spinach curry with soft paneer cubes.', categories: ['Vegetarian'], wiki: 'Palak paneer', price: 13 },
  { name: 'Nasi Briyani', cuisine: 'Indian', taste: ['savory', 'umami', 'spicy'], diet: [], allergens: [], vegetarian: false, spice: 2, mealTypes: ['lunch', 'dinner'], description: 'Fragrant basmati layered with spiced chicken, cashews, and raisins.', categories: [], wiki: 'Biryani', price: 12 },
  { name: 'Thosai', cuisine: 'Indian', taste: ['sour', 'savory'], diet: ['vegan', 'vegetarian', 'gluten-free'], allergens: [], vegetarian: true, spice: 1, mealTypes: ['breakfast', 'snack'], description: 'Crisp fermented rice-lentil crepe with coconut chutney and sambar.', categories: ['Vegetarian', 'Vegan'], wiki: 'Dosa (food)', price: 6 },
  { name: 'Chapati with Dhal', cuisine: 'Indian', taste: ['savory'], diet: ['vegan', 'vegetarian'], allergens: ['gluten'], vegetarian: true, spice: 0, mealTypes: ['breakfast', 'lunch', 'dinner'], description: 'Whole-wheat flatbread with a bowl of comforting yellow dhal.', categories: ['Vegetarian', 'Vegan'], wiki: 'Chapati', price: 7 },
  { name: 'Murtabak (Indian-Muslim)', cuisine: 'Indian', taste: ['savory', 'spicy'], diet: [], allergens: ['gluten', 'egg', 'meat'], vegetarian: false, spice: 2, mealTypes: ['dinner', 'snack'], description: 'Mamak murtabak stuffed with minced lamb, onion, and egg.', categories: [], wiki: 'Murtabak', price: 9 },
  { name: 'Samosa', cuisine: 'Indian', taste: ['spicy', 'savory'], diet: ['vegan', 'vegetarian'], allergens: ['gluten'], vegetarian: true, spice: 1, mealTypes: ['snack'], description: 'Crispy triangles of spiced potato and pea, deep-fried golden.', categories: ['Vegetarian', 'Vegan', 'Fast Food'], wiki: 'Samosa', price: 4 },
  { name: 'Masala Chai', cuisine: 'Indian', taste: ['sweet', 'spicy'], diet: ['vegetarian'], allergens: ['dairy'], vegetarian: true, spice: 0, mealTypes: ['snack'], description: 'Black tea simmered with cardamom, ginger, and milk.', categories: ['Vegetarian', 'Beverages'], wiki: 'Masala chai', price: 4 },

  // ---------- Fast Food (13 -> 18) ----------
  { name: 'Loaded Cheese Fries', cuisine: 'American', taste: ['savory'], diet: ['vegetarian'], allergens: ['gluten', 'dairy'], vegetarian: true, spice: 1, mealTypes: ['snack'], description: 'Crispy fries buried under molten cheese sauce and bacon bits.', categories: ['Fast Food', 'Vegetarian'], wiki: 'Cheese fries', price: 9 },
  { name: 'Hot Dog', cuisine: 'American', taste: ['savory'], diet: [], allergens: ['gluten'], vegetarian: false, spice: 1, mealTypes: ['lunch', 'snack'], description: 'Grilled sausage in a soft bun with mustard, relish, and onion.', categories: ['Fast Food'], wiki: 'Hot dog', price: 8 },
  { name: 'Popcorn Chicken', cuisine: 'American', taste: ['savory'], diet: [], allergens: ['gluten', 'egg'], vegetarian: false, spice: 1, mealTypes: ['snack'], description: 'Bite-size crispy fried chicken pieces with dip of choice.', categories: ['Fast Food'], wiki: 'Popcorn chicken', price: 10 },
  { name: 'Beef Shawarma Wrap', cuisine: 'Middle Eastern', taste: ['savory', 'umami'], diet: [], allergens: ['gluten', 'dairy', 'sesame'], vegetarian: false, spice: 1, mealTypes: ['lunch', 'dinner'], description: 'Shaved spiced beef in flatbread with garlic sauce and pickles.', categories: ['Fast Food'], wiki: 'Shawarma', price: 12 },
  { name: 'Egg Sandwich', cuisine: 'Japanese', taste: ['savory'], diet: ['vegetarian'], allergens: ['gluten', 'egg', 'dairy'], vegetarian: true, spice: 0, mealTypes: ['breakfast', 'snack'], description: 'Fluffy tamago egg salad in soft milk bread.', categories: ['Fast Food', 'Vegetarian'], wiki: 'Tamago sando', price: 9 },

  // ---------- Desserts (14 -> 20) ----------
  { name: 'Chocolate Lava Cake', cuisine: 'Western', taste: ['sweet'], diet: ['vegetarian'], allergens: ['gluten', 'dairy', 'egg'], vegetarian: true, spice: 0, mealTypes: ['dessert'], description: 'Warm molten-centred chocolate cake, best with ice cream.', categories: ['Vegetarian', 'Desserts'], wiki: 'Molten chocolate cake', price: 15 },
  { name: 'Onde-onde', cuisine: 'Malaysian', taste: ['sweet'], diet: ['vegetarian', 'vegan'], allergens: ['gluten'], vegetarian: true, spice: 0, mealTypes: ['dessert', 'snack'], description: 'Glutinous rice balls filled with gula melaka, rolled in coconut.', categories: ['Vegetarian', 'Vegan', 'Desserts'], wiki: 'Onde-onde', price: 5 },
  { name: 'Pulut Hitam', cuisine: 'Malaysian', taste: ['sweet'], diet: ['vegetarian'], allergens: ['dairy', 'gluten'], vegetarian: true, spice: 0, mealTypes: ['dessert'], description: 'Black glutinous rice pudding with coconut milk and palm sugar.', categories: ['Vegetarian', 'Desserts', 'Beverages'], wiki: 'Bubur pulut hitam', price: 6 },
  { name: 'Banana Split', cuisine: 'American', taste: ['sweet'], diet: ['vegetarian'], allergens: ['dairy', 'gluten', 'peanuts'], vegetarian: true, spice: 0, mealTypes: ['dessert'], description: 'Split banana with three ice-cream scoops, sauce, and nuts.', categories: ['Vegetarian', 'Desserts'], wiki: 'Banana split', price: 12 },
  { name: 'Egg Tart', cuisine: 'Chinese', taste: ['sweet'], diet: ['vegetarian'], allergens: ['gluten', 'dairy', 'egg'], vegetarian: true, spice: 0, mealTypes: ['dessert', 'snack'], description: 'Flaky pastry shell with wobbly smooth egg custard.', categories: ['Vegetarian', 'Desserts', 'Fast Food'], wiki: 'Egg tart', price: 4 },
  { name: 'Kuih Dadar', cuisine: 'Malaysian', taste: ['sweet'], diet: ['vegetarian'], allergens: ['gluten'], vegetarian: true, spice: 0, mealTypes: ['dessert', 'snack'], description: 'Green pandan crepe rolled around sweet grated coconut.', categories: ['Vegetarian', 'Desserts'], wiki: 'Kuih dadar', price: 4 },

  // ---------- Beverages (3 -> 11) ----------
  { name: 'Kopi Ice', cuisine: 'Malaysian', taste: ['sweet', 'creamy'], diet: ['vegetarian'], allergens: ['dairy'], vegetarian: true, spice: 0, mealTypes: ['breakfast', 'snack'], description: 'Traditional kopitiam iced coffee with condensed milk.', categories: ['Vegetarian', 'Beverages'], wiki: 'Kopi (drink)', price: 4 },
  { name: 'Milo Dinosaur', cuisine: 'Malaysian', taste: ['sweet', 'creamy'], diet: ['vegetarian'], allergens: ['dairy', 'soy'], vegetarian: true, spice: 0, mealTypes: ['dessert', 'snack'], description: 'Iced Milo crowned with a heap of undissolved Milo powder.', categories: ['Vegetarian', 'Beverages', 'Desserts'], wiki: 'Milo (drink)', price: 7 },
  { name: 'Barley Ice', cuisine: 'Malaysian', taste: ['sweet', 'fresh'], diet: ['vegetarian', 'vegan'], allergens: [], vegetarian: true, spice: 0, mealTypes: ['snack'], description: 'Chilled pearl-barley drink with winter melon and a lemon slice.', categories: ['Vegetarian', 'Vegan', 'Beverages'], wiki: 'Barley water', price: 4 },
  { name: 'Soya Cincau', cuisine: 'Malaysian', taste: ['sweet'], diet: ['vegan', 'vegetarian'], allergens: ['soy'], vegetarian: true, spice: 0, mealTypes: ['snack'], description: 'Soy milk with grass-jelly cubes, the classic mamak mix.', categories: ['Vegetarian', 'Vegan', 'Beverages'], wiki: 'Soy milk', price: 4 },
  { name: 'Air Bandung', cuisine: 'Malaysian', taste: ['sweet'], diet: ['vegetarian'], allergens: ['dairy'], vegetarian: true, spice: 0, mealTypes: ['snack'], description: 'Rose syrup with evaporated milk over ice — pink and cooling.', categories: ['Vegetarian', 'Beverages'], wiki: 'Bandung (drink)', price: 4 },
  { name: 'Fresh Watermelon Juice', cuisine: 'Malaysian', taste: ['sweet', 'fresh'], diet: ['vegan', 'vegetarian'], allergens: [], vegetarian: true, spice: 0, mealTypes: ['snack'], description: 'Freshly blended watermelon, no added sugar needed.', categories: ['Vegetarian', 'Vegan', 'Beverages'], wiki: 'Watermelon', price: 6 },
  { name: 'Cendol Durian', cuisine: 'Malaysian', taste: ['sweet', 'creamy'], diet: ['vegetarian'], allergens: ['dairy'], vegetarian: true, spice: 0, mealTypes: ['dessert', 'snack'], description: 'Classic cendol crowned with a scoop of pungent durian pulp.', categories: ['Vegetarian', 'Desserts', 'Beverages'], wiki: 'Cendol', price: 8 },
  { name: 'Teh O Ais Limau', cuisine: 'Malaysian', taste: ['sour', 'sweet'], diet: ['vegan', 'vegetarian'], allergens: [], vegetarian: true, spice: 0, mealTypes: ['snack'], description: 'Iced plain tea with fresh lime — the mamak cooler.', categories: ['Vegetarian', 'Vegan', 'Beverages'], wiki: 'Teh tarik', price: 3 },
];

// guard runs BEFORE pushing: snapshot the existing names, then verify no new
// dish duplicates them or each other. Two pre-existing pairs in the original
// data (two Char Kway Teow, two Mango Sticky Rice) are left untouched.
const preexisting = new Set(dishes.map((d) => d.name.toLowerCase()));
const seenNew = new Set();
const dupes = [];
add.forEach((d) => {
  const n = d.name.toLowerCase();
  if (preexisting.has(n) || seenNew.has(n)) dupes.push(d.name);
  seenNew.add(n);
});
if (dupes.length) {
  console.error('DUPLICATE NEW DISHES:', dupes);
  process.exit(1);
}

let id = Math.max(...dishes.map((d) => d.id));
add.forEach((d) => dishes.push({ id: ++id, ...d }));

fs.writeFileSync(file, JSON.stringify(dishes, null, 2));

// report per category counts for the landing page matchers
const CATEGORY_MATCHERS = {
  Malaysian: (d) => d.cuisine === 'Malaysian',
  Chinese: (d) => d.cuisine === 'Chinese',
  Japanese: (d) => d.cuisine === 'Japanese',
  Korean: (d) => d.cuisine === 'Korean',
  Western: (d) => /Western|American|British|Australian|French|Italian|German|Portuguese|Spanish/.test(d.cuisine),
  Thai: (d) => d.cuisine === 'Thai',
  Indian: (d) => d.cuisine === 'Indian',
  'Fast Food': (d) => (d.categories || []).includes('Fast Food'),
  Desserts: (d) => (d.mealTypes || []).includes('dessert'),
  Beverages: (d) => /Bubble Tea|Cendol|Ice Kacang/.test(d.name),
};
console.log('total dishes:', dishes.length);
Object.entries(CATEGORY_MATCHERS).forEach(([k, m]) =>
  console.log(' ' + k + ':', new Set(dishes.filter(m).map((d) => d.name)).size));
console.log('new Beverages matcher (Beverages category):',
  new Set(dishes.filter((d) => (d.categories || []).includes('Beverages')).map((d) => d.name)).size);
