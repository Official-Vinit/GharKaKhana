import { useCallback, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Icon from "../components/Icon";
import ActionButton from "../components/ActionButton";
import { LoadingState, Notice } from "../components/PageBits";
import useLoadData from "../hooks/useLoadData";
import { apiRequest } from "../lib/api";

const initialData = { recipe: null, match: null };

function RecipeDetailPage() {
  const { recipeId } = useParams();
  const [message, setMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [addingMissing, setAddingMissing] = useState(false);
  const loadRecipe = useCallback(() => apiRequest(`/recipes/${recipeId}`), [recipeId]);
  const { data, loading, error } = useLoadData(loadRecipe, initialData);

  async function addMissing() {
    setMessage("");
    setActionError("");
    setAddingMissing(true);
    try {
      const result = await apiRequest(`/recipes/${recipeId}/shopping`, { method: "POST" });
      setMessage(result.message);
    } catch (requestError) {
      setActionError(requestError.message);
    } finally {
      setAddingMissing(false);
    }
  }

  if (loading) return <LoadingState label="Laying out the recipe…" />;
  if (error || !data.recipe) return <div className="page-stack"><Notice error={error || "Recipe not found."} /><Link className="back-link" to="/recipes">← Back to recipes</Link></div>;

  const { recipe, match } = data;
  const availableCount = match.ingredientBreakdown.filter((item) => item.status === "available").length;
  const missingCount = match.ingredientBreakdown.filter((item) => item.status === "missing" || item.status === "insufficient").length;

  return (
    <div className="page-stack">
      <Link className="back-link" to="/recipes">← All recipes</Link>
      <section className={`recipe-hero recipe-hero-${recipe.dietTag}`}>
        <div className="recipe-hero-copy">
          <p className="eyebrow">{recipe.region} · {recipe.mealType}</p>
          <h2>{recipe.title}</h2>
          <p>{recipe.description}</p>
          <div className="recipe-hero-meta"><span><Icon name="clock" size={17} /> {recipe.prepTimeMinutes} min prep</span><span>{recipe.cookTimeMinutes} min cook</span><span>Serves {recipe.servings}</span></div>
        </div>
        <div className="recipe-score-card"><span>Kitchen match</span><strong>{match.availableQuantityPercent}%</strong><small>{availableCount} of {recipe.ingredients.length} ingredients ready</small></div>
      </section>

      <Notice error={actionError} message={message} />

      <div className="recipe-detail-grid">
        <section className="content-panel ingredient-panel">
          <div className="section-title-row"><div><p className="eyebrow">At a glance</p><h3>Ingredients</h3></div><span className="quiet-count">{missingCount ? `${missingCount} to pick up` : "All set"}</span></div>
          <ul className="ingredient-status-list">
            {match.ingredientBreakdown.map((item, index) => (
              <li className="ingredient-status-row" key={`${item.displayName}-${index}`}>
                <span className={`status-check status-${item.status}`}>{item.status === "available" ? <Icon name="check" size={16} /> : item.status === "quantity-check" ? "?" : "·"}</span>
                <span className="ingredient-status-name"><strong>{item.displayName}</strong><small>Need {item.quantity} {item.unit}</small></span>
                <span className={`status-copy status-copy-${item.status}`}>
                  {item.status === "available" && "In your kitchen"}
                  {item.status === "missing" && `Missing ${item.missingQuantity} ${item.unit}`}
                  {item.status === "insufficient" && `Need ${item.missingQuantity} more ${item.unit}`}
                  {item.status === "quantity-check" && "Check quantity"}
                </span>
              </li>
            ))}
          </ul>
          <ActionButton className="button button-primary full-button" type="button" onClick={addMissing} loading={addingMissing} loadingLabel="Updating shopping list…" disabled={missingCount === 0 || addingMissing}>
            <>Add missing amounts to shopping list <Icon name="arrow" size={17} /></>
          </ActionButton>
          {missingCount === 0 && <p className="helper-note">You have everything this recipe needs.</p>}
          {match.ingredientBreakdown.some((item) => item.status === "quantity-check") && <p className="helper-note">Some units could not be compared safely. Please check those quantities yourself.</p>}
        </section>

        <section className="content-panel instructions-panel">
          <p className="eyebrow">Let’s cook</p>
          <h3>Method</h3>
          <ol className="instruction-list">
            {recipe.instructions.map((step, index) => <li key={index}><span>{String(index + 1).padStart(2, "0")}</span><p>{step}</p></li>)}
          </ol>
        </section>
      </div>
    </div>
  );
}

export default RecipeDetailPage;
