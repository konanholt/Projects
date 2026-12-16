-- One primary category per recipe, for browsing/search.
-- Populated by scripts/categorize-recipes.mjs (keyword match on title).
CREATE TABLE IF NOT EXISTS recipe_category (
  recipe_id INTEGER PRIMARY KEY REFERENCES recipes(id) ON DELETE CASCADE,
  category TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_recipe_category_category ON recipe_category(category);
