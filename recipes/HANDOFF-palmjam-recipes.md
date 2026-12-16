# Handoff: recipe browse + search for palmjam.party

Paste this into the palmjam-party project. Goal: add a **read-only** recipe
browse and search feature to palmjam.party, backed by an existing Cloudflare D1
database. Propose a plan and get approval before changing or deploying anything.

## The data (already built, nothing to scrape or load)

- D1 database: `recipes` (id `c7de44ca-4704-44c3-a9d2-5d94eb413d0f`)
- 1,645 recipes scraped from sixsistersstuff.com (structured data, personal use;
  link back to the source URL rather than republishing full text)
- A dev copy does not exist; treat `recipes` as production and use SELECT only

### Tables

| Table | Purpose | Key columns |
|---|---|---|
| `recipes` | one row per recipe | `id`, `url`, `title`, `total_time_minutes`, `yields`, `image_url`, `source`, `scraped_at` |
| `recipe_ingredients` | ingredients per recipe | `recipe_id`, `ingredient_id`, `raw_text`, `sort_order` |
| `ingredients` | distinct raw ingredient strings | `id`, `name` |
| `instructions` | steps | `recipe_id`, `step_number` (**starts at 0**), `text` |
| `nutrients` | one row per recipe, text values like "273 kcal" | `recipe_id`, `calories`, `protein`, `fat`, ... |
| `recipe_category` | **one primary category per recipe** | `recipe_id` (PK), `category` |
| `ingredient_essential` | maps raw ingredient rows to a canonical ingredient | `id` (= `ingredients.id`), `name`, `ingredient_essence` |

### Categories (`recipe_category.category`, all 1,645 recipes covered)

| Category | Recipes |
|---|---|
| Chicken Dinners | 211 |
| Beef & Pork Dinners | 189 |
| Dips, Sauces & Sides | 183 |
| Desserts: Cookies & Bars | 178 |
| Desserts: Cakes & Pies | 164 |
| Breakfast | 91 |
| Soups, Stews & Chili | 91 |
| Salads | 89 |
| Candy, Treats & Snacks | 79 |
| Mexican & Tex-Mex | 79 |
| Breads & Rolls | 72 |
| Pasta & Noodles | 70 |
| Other | 56 |
| Drinks & Smoothies | 24 |
| Sandwiches & Pizza | 22 |
| Appetizers & Party Food | 18 |
| Seafood | 16 |
| Slow Cooker / Instant Pot / Sheet Pan | 13 |

Categories come from title keywords, so a few recipes are misfiled. Treat them as
good-enough browsing buckets, not ground truth.

### Ingredient search: partial coverage

`ingredient_essential` only covers a few ingredients so far (counts as of this
handoff; eggs may be added later):

| `ingredient_essence` | Raw names mapped |
|---|---|
| ground beef | 37 |
| chicken breast | 138 |

Only about 23% of recipes have any classified ingredient. For the first version,
search should combine title `LIKE` matching with `ingredients.name` / `raw_text`
`LIKE` matching. Use `ingredient_essence` as an optional facet that grows over
time.

## Useful queries

```sql
-- Browse a category
SELECT r.id, r.title, r.total_time_minutes, r.image_url
FROM recipes r JOIN recipe_category c ON c.recipe_id = r.id
WHERE c.category = ?1 ORDER BY r.title LIMIT 24 OFFSET ?2;

-- Category list with counts
SELECT category, count(*) AS n FROM recipe_category GROUP BY 1 ORDER BY n DESC;

-- Text search (title or ingredient text)
SELECT DISTINCT r.id, r.title FROM recipes r
LEFT JOIN recipe_ingredients ri ON ri.recipe_id = r.id
WHERE r.title LIKE ?1 OR ri.raw_text LIKE ?1 LIMIT 24;

-- Recipes by canonical ingredient
SELECT DISTINCT r.id, r.title FROM recipes r
JOIN recipe_ingredients ri ON ri.recipe_id = r.id
JOIN ingredient_essential e ON e.id = ri.ingredient_id
WHERE e.ingredient_essence = ?1;

-- One recipe's detail
SELECT raw_text FROM recipe_ingredients WHERE recipe_id = ?1 ORDER BY sort_order;
SELECT step_number, text FROM instructions WHERE recipe_id = ?1 ORDER BY step_number;
SELECT * FROM nutrients WHERE recipe_id = ?1;
```

## Known gaps

- 145 of 1,645 recipes have no instructions stored.
- Ingredients are raw text ("1 pound lean ground beef"), not parsed into
  quantity/unit/item.
- No tags, cuisine or course fields beyond `recipe_category`; the scraper did not
  keep the source's own category/keyword fields.
- Nutrient values are text with units, not numbers.

## Suggested approach

1. Inspect how palmjam.party is built (framework, existing Worker, routes, styling).
2. Add a D1 binding for the `recipes` database to that Worker (read-only use).
3. Build routes: category list, category page, search, recipe detail with a
   link back to the source URL.
4. Show the plan and a preview before deploying.

## Rules for the session

- Read-only on the `recipes` database. Ask before any write, migration or delete.
- Ask before any deploy, DNS change, or Cloudflare setting change.
- Cloudflare credentials come from the "cloudflare" environment's
  `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Never print or commit them.
- Source of the data pipeline (migrations and scripts): `konanholt/Projects`,
  folder `recipes/`.
