import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { EmptyState, LoadingState, PageHeading } from "../components/PageBits";
import RecipeCard from "../components/RecipeCard";
import useLoadData from "../hooks/useLoadData";
import { apiRequest } from "../lib/api";

const initialData = { suggestions: [] };

async function loadRecipes() {
  return apiRequest("/recipes/suggestions");
}

function RecipesPage() {
  const { data, loading, error } = useLoadData(loadRecipes, initialData);
  const [search, setSearch] = useState("");
  const [mealType, setMealType] = useState("");
  const recipes = useMemo(() => {
    const query = search.trim().toLowerCase();
    return data.suggestions.filter((recipe) => {
      const matchesQuery = !query || `${recipe.title} ${recipe.description} ${recipe.region}`.toLowerCase().includes(query);
      return matchesQuery && (!mealType || recipe.mealType === mealType);
    });
  }, [data.suggestions, search, mealType]);

  if (loading) return <LoadingState label="Opening the recipe book…" />;

  return (
    <div className="page-stack">
      <PageHeading
        eyebrow="Recipes for your table"
        title="What sounds good today?"
        description="Simple Indian home-style meals, ranked by what’s already in your kitchen."
      />
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      <section className="recipe-filters">
        <label className="search-field recipe-search"><span className="sr-only">Search recipes</span><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></svg><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search a dish or region" /></label>
        <label className="filter-select" htmlFor="recipe-meal-filter"><span>Meal</span><select id="recipe-meal-filter" value={mealType} onChange={(event) => setMealType(event.target.value)}><option value="">All meals</option><option value="breakfast">Breakfast</option><option value="lunch">Lunch</option><option value="dinner">Dinner</option><option value="snack">Snack</option></select></label>
        <p className="result-count">{recipes.length} recipe{recipes.length === 1 ? "" : "s"}</p>
      </section>

      {recipes.length === 0 ? (
        <EmptyState title="No recipes found" description="Try another search or meal type. More recipes can be added to the curated collection." icon="recipes" />
      ) : (
        <div className="recipe-grid recipe-grid-large">
          {recipes.map((recipe) => <RecipeCard key={recipe._id} recipe={recipe} />)}
        </div>
      )}
      <p className="recipe-footnote">Ingredient matches use the catalog’s fixed units. Items with an uncertain quantity are shown on the recipe page for you to check.</p>
      <Link className="back-link" to="/">← Back to overview</Link>
    </div>
  );
}

export default RecipesPage;
