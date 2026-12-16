// Assign each recipe one primary category based on keywords in its title and
// emit idempotent SQL to populate recipe_category.
//
// Input is the JSON `wrangler d1 execute ... --json` produces for:
//   SELECT id, title FROM recipes
//
// Usage: node categorize-recipes.mjs titles.json categories.sql
//
// Categories are tried in order and the FIRST match wins, so more specific
// categories come before broad ones. Titles that match nothing get "Other".
import { readFileSync, writeFileSync } from "node:fs";

export const CATEGORIES = [
  ["Drinks & Smoothies", /smoothie|lemonade|punch|\bdrink|cocktail|mocktail|shake\b|slush|cider|cocoa|\btea\b|coffee|latte|margarita|sangria|float\b|refresher|milkshake/i],
  ["Soups, Stews & Chili", /soup|chowder|\bstew|chili\b|bisque|broth/i],
  ["Salads", /salad|slaw/i],
  ["Breakfast", /breakfast|pancake|waffle|french toast|omelet|frittata|oatmeal|granola|scramble|muffin|scone|crepe|biscuits and gravy|brunch|cinnamon roll|poached egg|skillet recipe/i],
  ["Breads & Rolls", /\bbread\b|\brolls?\b|focaccia|cornbread|breadsticks|naan|pretzel|bagel/i],
  ["Desserts: Cookies & Bars", /cookie|brownie|blondie|\bbars?\b|snickerdoodle|macaroon|squares?\b|whoopie|moon pie/i],
  ["Desserts: Cakes & Pies", /\bcake|cupcake|\bpie\b|cheesecake|cobbler|crisp\b|tart\b|trifle|pudding|cream puff|danish|donut|doughnut|churro|empanada|raspberry fool/i],
  ["Candy, Treats & Snacks", /fudge|candy|truffle|bark\b|caramel|popcorn|snack mix|chex mix|muddy buddies|puppy chow|rice krispie|marshmallow|lollipop|trail mix|energy bite|bites\b|popsicle|ice cream|frozen yogurt|dole whip|dessert|treat|clusters?\b|toffee|divinity|dulce de leche|christmas crack|almonds|monster munch|jelly\b/i],
  ["Dips, Sauces & Sides", /\bdip\b|salsa|sauce|dressing|hummus|guacamole|spread|marinade|rub\b|seasoning|gravy|potatoes|rice\b|beans|coleslaw|side dish|vegetables|veggie|corn\b|fries|wedges|onion rings|asparagus|aioli/i],
  ["Pasta & Noodles", /pasta|spaghetti|lasagna|mac and cheese|macaroni|fettuccine|alfredo|ravioli|noodle|ziti|tortellini|lo mein|chow mein/i],
  ["Mexican & Tex-Mex", /taco|burrito|enchilada|fajita|quesadilla|nachos?\b|tamale|taquito|chimichanga/i],
  ["Chicken Dinners", /chicken|wings\b|turkey/i],
  ["Beef & Pork Dinners", /beef|pork|steak|meatball|meatloaf|sausage|bacon|ham\b|burger|brisket|ribs?\b|hot dog|sloppy joe|roast|casserole/i],
  ["Seafood", /salmon|shrimp|fish\b|tuna|crab|cod\b|tilapia|scallop/i],
  ["Sandwiches & Pizza", /sandwich|pizza|wrap\b|panini|sub\b|slider|calzone|stromboli/i],
  ["Slow Cooker / Instant Pot / Sheet Pan", /slow cooker|crock pot|crockpot|instant pot|pressure cooker|sheet pan|air fryer|one pot|one-pot/i],
  ["Appetizers & Party Food", /appetizer|party|pinwheel|stuffed|poppers|jalape|bruschetta|deviled|cheese ?ball|charcuterie|skewer|cheese sticks|pigs in a blanket|wontons?/i],
];

export function categorize(title) {
  for (const [name, re] of CATEGORIES) if (re.test(title)) return name;
  return "Other";
}

function sqlStr(v) {
  return "'" + String(v).replace(/'/g, "''") + "'";
}

function main(inPath, outPath) {
  const rows = JSON.parse(readFileSync(inPath, "utf-8"))[0].results;
  const counts = {};
  const lines = rows.map((r) => {
    const cat = categorize(r.title);
    counts[cat] = (counts[cat] || 0) + 1;
    return (
      `INSERT INTO recipe_category (recipe_id, category) VALUES (${Number(r.id)}, ${sqlStr(cat)}) ` +
      `ON CONFLICT(recipe_id) DO UPDATE SET category=excluded.category;`
    );
  });
  writeFileSync(outPath, lines.join("\n"));
  console.log(`Categorized ${rows.length} recipes:`);
  for (const [c, n] of Object.entries(counts).sort((a, b) => b[1] - a[1])) console.log(`  ${n}\t${c}`);
  console.log(`Wrote SQL to ${outPath}`);
}

const [inPath, outPath] = process.argv.slice(2);
if (inPath && outPath) main(inPath, outPath);
