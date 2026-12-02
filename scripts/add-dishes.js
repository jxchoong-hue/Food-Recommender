const fs = require('fs');
const path = require('path');
const dishes = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'dishes.json'), 'utf8'));
const add = [
  // Korean
  { name: 'Bibimbap', cuisine: 'Korean', taste: ['savory', 'spicy', 'umami'], diet: ['gluten-free'], allergens: ['egg', 'soy'], vegetarian: false, spice: 2, mealTypes: ['lunch', 'dinner'], difficulty: 'medium', time: 35, description: 'Mixed rice bowl with seasoned vegetables, egg, and gochujang sauce.' },
  { name: 'Kimchi Jjigae', cuisine: 'Korean', taste: ['spicy', 'savory', 'umami'], diet: [], allergens: ['soy', 'fish'], vegetarian: false, spice: 4, mealTypes: ['dinner'], difficulty: 'easy', time: 30, description: 'Pungent kimchi stew with tofu and pork, bubbling hot.' },
  // Vietnamese
  { name: 'Pho Bo', cuisine: 'Vietnamese', taste: ['savory', 'umami', 'fresh'], diet: ['gluten-free'], allergens: ['fish', 'soy'], vegetarian: false, spice: 1, mealTypes: ['breakfast', 'lunch'], difficulty: 'medium', time: 50, description: 'Fragrant beef noodle soup with star anise broth and fresh herbs.' },
  { name: 'Banh Mi', cuisine: 'Vietnamese', taste: ['savory', 'spicy'], diet: [], allergens: ['gluten', 'egg', 'fish'], vegetarian: false, spice: 2, mealTypes: ['lunch'], difficulty: 'easy', time: 15, description: 'Crispy baguette with pickled vegetables, cilantro, and grilled pork.' },
  // Malaysian
  { name: 'Nasi Lemak', cuisine: 'Malaysian', taste: ['savory', 'spicy'], diet: [], allergens: ['peanuts', 'egg'], vegetarian: false, spice: 3, mealTypes: ['breakfast'], difficulty: 'easy', time: 40, description: 'Coconut rice with sambal, fried anchovies, peanuts, and egg.' },
  { name: 'Laksa', cuisine: 'Malaysian', taste: ['spicy', 'savory', 'umami'], diet: [], allergens: ['shrimp', 'fish', 'egg'], vegetarian: false, spice: 4, mealTypes: ['lunch'], difficulty: 'medium', time: 45, description: 'Creamy curry noodle soup with prawns and fresh herbs.' },
  // Indonesian
  { name: 'Nasi Goreng', cuisine: 'Indonesian', taste: ['savory', 'spicy', 'umami'], diet: [], allergens: ['egg', 'soy'], vegetarian: false, spice: 2, mealTypes: ['breakfast', 'lunch'], difficulty: 'easy', time: 20, description: 'Sweet-spicy fried rice with kecap manis, egg, and krupuk.' },
  { name: 'Gado Gado', cuisine: 'Indonesian', taste: ['savory', 'sweet'], diet: ['vegetarian'], allergens: ['peanuts', 'egg'], vegetarian: true, spice: 1, mealTypes: ['lunch'], difficulty: 'easy', time: 30, description: 'Blanched vegetables and egg in a rich peanut sauce.' },
  // Singaporean
  { name: 'Hainanese Chicken Rice', cuisine: 'Singaporean', taste: ['savory', 'fresh'], diet: ['gluten-free'], allergens: ['soy', 'sesame'], vegetarian: false, spice: 1, mealTypes: ['lunch', 'dinner'], difficulty: 'medium', time: 55, description: 'Poached chicken with silky rice, ginger-scallion sauce, and broth.' },
  { name: 'Char Kway Teow', cuisine: 'Singaporean', taste: ['savory', 'umami'], diet: [], allergens: ['egg', 'fish', 'soy'], vegetarian: false, spice: 1, mealTypes: ['lunch'], difficulty: 'medium', time: 25, description: 'Wok-charred flat noodles with prawns, egg, and sweet soy.' },
  // Filipino
  { name: 'Chicken Adobo', cuisine: 'Filipino', taste: ['savory', 'sour'], diet: [], allergens: ['soy'], vegetarian: false, spice: 0, mealTypes: ['dinner'], difficulty: 'easy', time: 45, description: 'Chicken braised in vinegar, soy, and garlic until tender.' },
  { name: 'Pancit Bihon', cuisine: 'Filipino', taste: ['savory', 'umami'], diet: [], allergens: ['fish', 'soy'], vegetarian: false, spice: 0, mealTypes: ['lunch'], difficulty: 'easy', time: 30, description: 'Stir-fried rice noodles with vegetables and calamansi.' },
  // Taiwanese
  { name: 'Beef Noodle Soup', cuisine: 'Taiwanese', taste: ['savory', 'umami', 'spicy'], diet: [], allergens: ['soy', 'gluten'], vegetarian: false, spice: 2, mealTypes: ['lunch', 'dinner'], difficulty: 'medium', time: 60, description: 'Slow-braised beef in five-spice broth over chewy noodles.' },
  { name: 'Bubble Tea & Popcorn Chicken', cuisine: 'Taiwanese', taste: ['sweet', 'savory'], diet: [], allergens: ['dairy'], vegetarian: false, spice: 1, mealTypes: ['dessert'], difficulty: 'easy', time: 20, description: 'Classic milk tea with tapioca pearls alongside crispy snack chicken.' },
  // Hong Kong
  { name: 'Char Siu Rice', cuisine: 'Hong Kong', taste: ['sweet', 'savory', 'umami'], diet: [], allergens: ['soy'], vegetarian: false, spice: 0, mealTypes: ['lunch', 'dinner'], difficulty: 'medium', time: 50, description: 'Barbecue-glazed pork over rice with chili-oil greens.' },
  { name: 'Dim Sum Selection', cuisine: 'Hong Kong', taste: ['umami', 'savory'], diet: [], allergens: ['shrimp', 'soy', 'sesame'], vegetarian: false, spice: 0, mealTypes: ['breakfast'], difficulty: 'hard', time: 60, description: 'Har gow, siu mai, and dumplings in bamboo steamers.' },
  // Turkish
  { name: 'Chicken Doner Kebab', cuisine: 'Turkish', taste: ['savory', 'umami'], diet: ['egg-free'], allergens: ['gluten'], vegetarian: false, spice: 1, mealTypes: ['lunch', 'dinner'], difficulty: 'medium', time: 35, description: 'Marinated rotisserie chicken in flatbread with garlic yogurt.' },
  { name: 'Baklava', cuisine: 'Turkish', taste: ['sweet'], diet: [], allergens: ['gluten', 'dairy', 'sesame'], vegetarian: true, spice: 0, mealTypes: ['dessert'], difficulty: 'hard', time: 70, description: 'Layers of filo, pistachio, and honey syrup.' },
  // Western Cuisines
  { name: 'Beef Burger', cuisine: 'Western', taste: ['savory', 'umami'], diet: [], allergens: ['gluten', 'dairy', 'egg'], vegetarian: false, spice: 1, mealTypes: ['lunch', 'dinner'], difficulty: 'easy', time: 25, description: 'Juicy flame-grilled patty with cheese, lettuce, and fries.' },
  { name: 'Creamy Mushroom Pasta', cuisine: 'Western', taste: ['savory', 'umami'], diet: ['vegetarian'], allergens: ['gluten', 'dairy'], vegetarian: true, spice: 0, mealTypes: ['lunch', 'dinner'], difficulty: 'easy', time: 25, description: 'Fettuccine in garlic cream sauce with sautéed mushrooms.' },
  // French
  { name: 'Coq au Vin', cuisine: 'French', taste: ['savory', 'umami'], diet: ['egg-free'], allergens: ['dairy'], vegetarian: false, spice: 0, mealTypes: ['dinner'], difficulty: 'hard', time: 90, description: 'Chicken braised in red wine with mushrooms and pearl onions.' },
  { name: 'Creme Brulee', cuisine: 'French', taste: ['sweet'], diet: [], allergens: ['dairy', 'egg'], vegetarian: true, spice: 0, mealTypes: ['dessert'], difficulty: 'medium', time: 45, description: 'Silky vanilla custard under a torched caramel crust.' },
  // British
  { name: 'Fish and Chips', cuisine: 'British', taste: ['savory', 'umami'], diet: [], allergens: ['fish', 'gluten'], vegetarian: false, spice: 0, mealTypes: ['lunch', 'dinner'], difficulty: 'medium', time: 35, description: 'Beer-battered cod with thick chips and mushy peas.' },
  { name: "Shepherd's Pie", cuisine: 'British', taste: ['savory', 'umami'], diet: [], allergens: ['dairy'], vegetarian: false, spice: 0, mealTypes: ['dinner'], difficulty: 'medium', time: 60, description: 'Minced lamb in rich gravy under golden mashed potato.' },
  // Spanish
  { name: 'Paella Valenciana', cuisine: 'Spanish', taste: ['savory', 'umami'], diet: ['gluten-free'], allergens: ['shellfish'], vegetarian: false, spice: 0, mealTypes: ['lunch', 'dinner'], difficulty: 'hard', time: 70, description: 'Saffron rice with chicken, rabbit, and shellfish socarrat.' },
  { name: 'Tortilla Espanola', cuisine: 'Spanish', taste: ['savory'], diet: ['vegetarian', 'gluten-free'], allergens: ['egg'], vegetarian: true, spice: 0, mealTypes: ['breakfast'], difficulty: 'easy', time: 30, description: 'Thick omelette of potatoes and onions, served in wedges.' },
  // German
  { name: 'Pork Schnitzel', cuisine: 'German', taste: ['savory'], diet: [], allergens: ['gluten', 'egg'], vegetarian: false, spice: 0, mealTypes: ['dinner'], difficulty: 'medium', time: 30, description: 'Pounded pork cutlet in crispy breadcrumbs with lemon.' },
  { name: 'Pretzel & Obatzde', cuisine: 'German', taste: ['savory'], diet: ['vegetarian'], allergens: ['gluten', 'dairy'], vegetarian: true, spice: 0, mealTypes: ['breakfast'], difficulty: 'easy', time: 25, description: 'Soft Bavarian pretzel with spiced cheese spread.' },
  // Mediterranean
  { name: 'Grilled Halloumi Bowl', cuisine: 'Mediterranean', taste: ['savory', 'fresh'], diet: ['vegetarian', 'gluten-free'], allergens: ['dairy'], vegetarian: true, spice: 0, mealTypes: ['lunch'], difficulty: 'easy', time: 20, description: 'Seared halloumi with olives, tomato, and lemon oil.' },
  { name: 'Ratatouille', cuisine: 'Mediterranean', taste: ['fresh', 'savory'], diet: ['vegetarian', 'vegan', 'gluten-free'], allergens: [], vegetarian: true, spice: 0, mealTypes: ['dinner'], difficulty: 'medium', time: 50, description: 'Layered summer vegetables braised in tomato and olive oil.' },
  // Portuguese
  { name: 'Bacalhau a Bras', cuisine: 'Portuguese', taste: ['savory', 'umami'], diet: [], allergens: ['fish', 'egg'], vegetarian: false, spice: 0, mealTypes: ['dinner'], difficulty: 'medium', time: 40, description: 'Shredded salt cod with crispy potato matchsticks and egg.' },
  { name: 'Pastel de Nata', cuisine: 'Portuguese', taste: ['sweet'], diet: [], allergens: ['gluten', 'dairy', 'egg'], vegetarian: true, spice: 0, mealTypes: ['dessert', 'breakfast'], difficulty: 'hard', time: 60, description: 'Custard tarts with blistered caramel tops and cinnamon.' },
  // Lebanese
  { name: 'Tabbouleh & Falafel', cuisine: 'Lebanese', taste: ['fresh', 'savory'], diet: ['vegetarian', 'vegan', 'gluten-free'], allergens: [], vegetarian: true, spice: 0, mealTypes: ['lunch'], difficulty: 'easy', time: 30, description: 'Parsley-bulgur salad with crisp herb falafel.' },
  { name: 'Shish Tawook', cuisine: 'Lebanese', taste: ['savory', 'umami'], diet: [], allergens: ['dairy'], vegetarian: false, spice: 1, mealTypes: ['dinner'], difficulty: 'easy', time: 35, description: 'Yogurt-marinated chicken skewers with garlic sauce.' },
  // Persian (Iranian)
  { name: 'Ghormeh Sabzi', cuisine: 'Persian (Iranian)', taste: ['savory', 'umami'], diet: ['gluten-free'], allergens: [], vegetarian: false, spice: 1, mealTypes: ['dinner'], difficulty: 'hard', time: 90, description: 'Herb stew with lamb, kidney beans, and dried lime.' },
  { name: 'Jeweled Rice', cuisine: 'Persian (Iranian)', taste: ['sweet', 'savory'], diet: ['vegetarian', 'gluten-free'], allergens: [], vegetarian: true, spice: 0, mealTypes: ['dinner'], difficulty: 'medium', time: 55, description: 'Saffron rice topped with barberries, pistachio, and orange zest.' },
  // Moroccan
  { name: 'Chicken Tagine', cuisine: 'Moroccan', taste: ['savory', 'sweet'], diet: ['gluten-free'], allergens: [], vegetarian: false, spice: 2, mealTypes: ['dinner'], difficulty: 'medium', time: 65, description: 'Slow-cooked chicken with preserved lemon, olives, and spices.' },
  { name: 'Couscous Royale', cuisine: 'Moroccan', taste: ['savory'], diet: [], allergens: ['gluten'], vegetarian: false, spice: 1, mealTypes: ['lunch'], difficulty: 'medium', time: 55, description: 'Steamed couscous with vegetables and braised meat.' },
  // Ethiopian
  { name: 'Doro Wat', cuisine: 'Ethiopian', taste: ['spicy', 'savory', 'umami'], diet: [], allergens: ['egg'], vegetarian: false, spice: 4, mealTypes: ['dinner'], difficulty: 'medium', time: 75, description: 'Berbere-spiced chicken stew with egg, served on injera.' },
  { name: 'Misir Wat', cuisine: 'Ethiopian', taste: ['spicy', 'savory'], diet: ['vegetarian', 'vegan', 'gluten-free'], allergens: [], vegetarian: true, spice: 3, mealTypes: ['lunch', 'dinner'], difficulty: 'easy', time: 45, description: 'Red lentils simmered in berbere and garlic on injera.' },
  // Brazilian
  { name: 'Feijoada', cuisine: 'Brazilian', taste: ['savory', 'umami'], diet: ['gluten-free'], allergens: [], vegetarian: false, spice: 1, mealTypes: ['lunch', 'dinner'], difficulty: 'hard', time: 120, description: 'Black bean stew with pork, rice, and orange slices.' },
  { name: 'Pao de Queijo', cuisine: 'Brazilian', taste: ['savory'], diet: ['vegetarian', 'gluten-free'], allergens: ['dairy', 'egg'], vegetarian: true, spice: 0, mealTypes: ['breakfast'], difficulty: 'easy', time: 25, description: 'Chewy cassava cheese bread, best warm from the oven.' },
  // Caribbean
  { name: 'Jerk Chicken', cuisine: 'Caribbean', taste: ['spicy', 'savory', 'umami'], diet: ['gluten-free'], allergens: [], vegetarian: false, spice: 5, mealTypes: ['dinner'], difficulty: 'medium', time: 55, description: 'Allspice-and-scotch-bonnet grilled chicken with rice and peas.' },
  { name: 'Rice and Peas', cuisine: 'Caribbean', taste: ['savory', 'fresh'], diet: ['vegetarian', 'vegan', 'gluten-free'], allergens: [], vegetarian: true, spice: 0, mealTypes: ['lunch'], difficulty: 'easy', time: 40, description: 'Coconut rice with kidney beans, thyme, and scallion.' },
  // Australian
  { name: 'Avocado Smash Toast', cuisine: 'Australian', taste: ['fresh', 'savory'], diet: ['vegetarian', 'gluten-free'], allergens: ['gluten', 'dairy'], vegetarian: true, spice: 0, mealTypes: ['breakfast'], difficulty: 'easy', time: 15, description: 'Sourdough with smashed avo, feta, lemon, and chili flakes.' },
  { name: 'Lamingtons', cuisine: 'Australian', taste: ['sweet'], diet: ['vegetarian'], allergens: ['gluten', 'dairy', 'egg'], vegetarian: true, spice: 0, mealTypes: ['dessert'], difficulty: 'easy', time: 40, description: 'Sponge cubes coated in chocolate and desiccated coconut.' },
  // African
  { name: 'Jollof Rice', cuisine: 'African', taste: ['spicy', 'savory', 'umami'], diet: ['vegetarian', 'vegan', 'gluten-free'], allergens: [], vegetarian: true, spice: 3, mealTypes: ['lunch', 'dinner'], difficulty: 'medium', time: 50, description: 'One-pot tomato rice, smoky and rich, West African style.' },
  { name: 'Bobotie', cuisine: 'African', taste: ['savory', 'sweet'], diet: [], allergens: ['egg', 'dairy'], vegetarian: false, spice: 2, mealTypes: ['dinner'], difficulty: 'medium', time: 60, description: 'Cape Malay spiced minced meat bake with custard topping.' },
];
let id = Math.max(...dishes.map((d) => d.id));
add.forEach((d) => dishes.push({ id: ++id, ...d }));
fs.writeFileSync(path.join(__dirname, '..', 'data', 'dishes.json'), JSON.stringify(dishes, null, 2));
console.log('total dishes:', dishes.length);
