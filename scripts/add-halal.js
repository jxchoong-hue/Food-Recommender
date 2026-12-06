/* ====================================================================
   One-off: add a `halal` status to every dish in data/dishes.json.

   Status values:
     'halal'   — no pork/alcohol indicators AND (vegetarian/vegan/pescatarian
                 with halal-permissible seafood). Ingredient-based only — the
                 prototype has no certification records, so we never claim
                 official certification.
     'non-halal' — pork or alcohol appears in the dish's own recorded
                 ingredients/description (verifiable, not assumed).
     'unverified' — contains chicken/beef/other meat whose source and
                 preparation are unknown, so its status cannot be verified.

   Rules deliberately NOT used: cuisine, country of origin, or name style.
   ==================================================================== */
const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', 'data', 'dishes.json');
const dishes = JSON.parse(fs.readFileSync(file, 'utf8'));

// Pork and alcohol indicators — matched against name + description only,
// the same text users see, so the classification is auditable.
const PORK = /pork|bacon|ham\b|chorizo|lard|prosciutto|pancetta|guanciale|salami|pepperoni|char siu|char siew|bak kut|lap cheong|siu yuk|chashu|tonkotsu|sausage|hot dog|bangers|feijoada|samgyeopsal|pork belly|pork ribs|minced[- ]pork|pork-prawn|prawn-pork|shrimp-pork/i;
const ALCOHOL = /red wine|white wine|wine |wine,|coq au vin|beer-battered|beer |mirin|sake\b|rum\b|shaoxing|hua diao|brandy|whisky|whiskey|liqueur|vodka|tequila|cooking wine|rиндк/gi;
const ALCOHOL_STR = /red wine|white wine|wine|coq au vin|beer-battered|beer|mirin|sake\b|rum\b|shaoxing|hua diao|brandy|whisky|whiskey|liqueur|vodka|tequila|cooking wine/i;

// Dishes whose meat content is unverified (chicken/beef/lamb/goat/duck/
// seafood-mixed-meat...) — status 'unverified' rather than guessed.
const MEAT = /\bchicken|beef|lamb|mutton|goat|duck|meat|beef|minced|meatballs|gyoza|dumplings?|wontons?|burger|steak|ribs|kebab|shawarma|satay|ayam|daging|rendang|katsu|yakiniku|teriyaki|yakitori|curry (chicken|beef|lamb|mutton)|tikka|tandoori|butter chicken|masala|biriyani|biryani|nasi (lemak|goreng)|mee|mee goreng|prata|roti|noodle|ramen|udon|donburi|korean|pad (thai|see ew)|som tam|larb|laab|pho|banh|okonomiyaki|takoyaki|tempura|sushi|ramen|shabu|mookata|steamboat|hotpot|bakso|soto|ayam penyet| satay|tandoor/i;

let counts = { 'halal': 0, 'non-halal': 0, 'unverified': 0 };
const changes = [];

for (const dish of dishes) {
  const text = (dish.name + ' ' + dish.description);
  let status;

  if (PORK.test(text) || ALCOHOL_STR.test(text)) {
    status = 'non-halal';
  } else if (dish.vegetarian === true || (dish.diet || []).includes('vegan') || (dish.diet || []).includes('pescatarian')) {
    // no pork/alcohol markers + veg/vegan/pescatarian: ingredients known
    // and halal-permissible (pescatarian here means permissible seafood)
    status = 'halal';
  } else {
    // meat present (or unknown composition): can't verify the meat source
    status = 'unverified';
  }

  if (dish.halal !== status) {
    changes.push({ id: dish.id, name: dish.name, status });
    dish.halal = status;
    counts[status]++;
  } else {
    counts[dish.halal]++;
  }
}

fs.writeFileSync(file, JSON.stringify(dishes, null, 2) + '\n');
console.log('Status counts:', counts);
console.log('\nNon-halal dishes:');
dishes.filter(d => d.halal === 'non-halal').forEach(d => console.log(' -', d.name, '—', d.description));
console.log('\nUnverified sample (first 12):');
dishes.filter(d => d.halal === 'unverified').slice(0, 12).forEach(d => console.log(' -', d.name, '| veg:', d.vegetarian));
