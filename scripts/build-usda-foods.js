// Builds src/data/usda-foods.json from the USDA SR Legacy CSV download.
// Usage: node build-foods.js <csv folder> <output json>
const fs = require('fs');
const path = require('path');

const [dir, out] = process.argv.slice(2);

function parseCSV(file, onRow) {
  const text = fs.readFileSync(path.join(dir, file), 'utf8');
  let row = [], field = '', q = false, header = null;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; }
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (!header) header = row;
      else if (row.length > 1) onRow(Object.fromEntries(header.map((h, j) => [h, row[j]])));
      row = [];
    } else field += c;
  }
  // The last row, if the file doesn't end with a newline.
  if (field !== '' || row.length) {
    row.push(field);
    if (header && row.length > 1) onRow(Object.fromEntries(header.map((h, j) => [h, row[j]])));
  }
}

// Everyday foods that should rank first in search (names as they appear after cleanup below).
const POPULAR = new Set([
  'Egg, whole, raw, fresh',
  'Egg, whole, cooked, scrambled',
  'Egg, whole, cooked, hard-boiled',
  'Egg, whole, cooked, fried',
  'Egg, white, raw, fresh',
  'Chicken, broilers or fryers, breast, meat only, cooked, roasted',
  'Chicken, broilers or fryers, thigh, meat only, cooked, roasted',
  'Rice, white, long-grain, regular, enriched, cooked',
  'Rice, brown, long-grain, cooked',
  'Bananas, raw',
  'Apples, raw, gala, with skin',
  'Oranges, raw, all commercial varieties',
  'Strawberries, raw',
  'Blueberries, raw',
  'Avocados, raw, all commercial varieties',
  'Broccoli, raw',
  'Broccoli, cooked, boiled, drained, without salt',
  'Spinach, raw',
  'Carrots, raw',
  'Sweet potato, cooked, baked in skin, flesh, without salt',
  'Potatoes, baked, flesh and skin, without salt',
  'Milk, whole, 3.25% milkfat, with added vitamin D',
  'Milk, reduced fat, fluid, 2% milkfat, with added vitamin A and vitamin D',
  'Milk, nonfat, fluid, with added vitamin A and vitamin D (fat free or skim)',
  'Yogurt, Greek, plain, whole milk',
  'Cheese, cheddar',
  'Cheese, cottage, lowfat, 2% milkfat',
  'Butter, salted',
  'Oil, olive, salad or cooking',
  'Peanut butter, smooth style, with salt',
  'Bread, whole-wheat, commercially prepared',
  'Bread, white, commercially prepared (includes soft bread crumbs)',
  'Cereals, oats, regular and quick, not fortified, dry',
  'Cereals, oats, regular and quick, unenriched, cooked with water (includes boiling and microwaving), without salt',
  'Pasta, cooked, enriched, without added salt',
  'Beef, ground, 85% lean meat / 15% fat, patty, cooked, broiled',
  'Beef, ground, 90% lean meat / 10% fat, patty, cooked, broiled',
  'Beef, top sirloin, steak, separable lean and fat, trimmed to 0" fat, all grades, cooked, broiled',
  'Fish, salmon, Atlantic, farmed, cooked, dry heat',
  'Fish, tuna, light, canned in water, drained solids',
  'Turkey, ground, 93% lean, 7% fat, pan-broiled crumbles',
  'Beans, black, mature seeds, cooked, boiled, without salt',
  'Chickpeas (garbanzo beans, bengal gram), mature seeds, cooked, boiled, without salt',
  'Lentils, mature seeds, cooked, boiled, without salt',
  'Nuts, almonds',
  'Tortillas, ready-to-bake or -fry, flour, refrigerated',
  'Honey',
  'Sugars, granulated',
  'Quinoa, cooked',
  'Tofu, raw, firm, prepared with calcium sulfate',
  'Onions, raw',
  'Tomatoes, red, ripe, raw, year round average',
  'Lettuce, cos or romaine, raw',
  'Grapes, red or green (European type, such as Thompson seedless), raw',
  'Pork, fresh, loin, tenderloin, separable lean only, cooked, roasted',
  'Pork, cured, bacon, pre-sliced, cooked, pan-fried',
  'Beverages, coffee, brewed, prepared with tap water',
  'Corn, sweet, yellow, canned, whole kernel, drained solids',
]);

const foods = new Map();
parseCSV('food.csv', (r) => {
  const name = r.description.replace(/\s*\(Includes foods for USDA's Food Distribution Program\)/i, '');
  foods.set(r.fdc_id, { id: +r.fdc_id, name, n: {}, portions: [] });
});

const WANT = { 1008: 'kcal', 1003: 'p', 1005: 'c', 1004: 'f' };
parseCSV('food_nutrient.csv', (r) => {
  const key = WANT[r.nutrient_id];
  const f = foods.get(r.fdc_id);
  if (key && f) f.n[key] = +r.amount;
});

const units = new Map();
parseCSV('measure_unit.csv', (r) => units.set(r.id, r.name));
parseCSV('food_portion.csv', (r) => {
  const f = foods.get(r.fdc_id);
  const g = +r.gram_weight;
  if (!f || !(g > 0)) return;
  const unit = units.get(r.measure_unit_id);
  const parts = [r.amount, unit && unit !== 'undetermined' ? unit : '', r.portion_description || r.modifier];
  const label = parts.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
  if (label) f.portions.push([label, Math.round(g * 10) / 10]);
});

const round1 = (x) => Math.round(x * 10) / 10;
const rows = [];
let skipped = 0;
for (const f of foods.values()) {
  const { kcal, p, c, f: fat } = f.n;
  if (kcal == null || p == null || c == null || fat == null) { skipped++; continue; }
  const popular = POPULAR.has(f.name) ? 1 : 0;
  rows.push([f.id, f.name, Math.round(kcal), round1(p), round1(c), round1(fat), f.portions.slice(0, 6), popular]);
}
rows.sort((a, b) => a[1].localeCompare(b[1]));
fs.writeFileSync(out, JSON.stringify(rows));
const found = new Set(rows.filter((r) => r[7]).map((r) => r[1]));
const missing = [...POPULAR].filter((name) => !found.has(name));
console.log(`foods: ${rows.length}, skipped (missing a value): ${skipped}, bytes: ${fs.statSync(out).size}`);
if (missing.length) console.log('POPULAR names not found:', missing);
