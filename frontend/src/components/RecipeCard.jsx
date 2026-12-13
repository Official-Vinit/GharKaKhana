import { Link } from "react-router-dom";
import Icon from "./Icon";
import ActionButton from "./ActionButton";

function RecipeCard({ recipe, compact = false, onCook, cooking = false }) {
  const ready = recipe.ingredientBreakdown?.length > 0 && recipe.ingredientBreakdown.every((item) => item.status === "available");
  const dietLabel = {
    veg: "Vegetarian",
    egg: "Eggetarian",
    "non-veg": "Non-vegetarian",
  }[recipe.dietTag] || "Recipe";

  return (
    <article className={`recipe-card${compact ? " recipe-card-compact" : ""}`}>
      <div className={`recipe-art recipe-art-${recipe.dietTag}`} aria-hidden="true">
        <span className="recipe-art-stamp"><Icon name="leaf" size={20} /></span>
        <span className="recipe-art-line" />
        <span className="recipe-art-name">Ghar ka<br />swad</span>
      </div>
      <div className="recipe-card-body">
        <div className="recipe-card-topline">
          <span className={`diet-label diet-${recipe.dietTag}`}>{dietLabel}</span>
          <span className="match-score">{recipe.availableQuantityPercent ?? 0}% match</span>
        </div>
        <h3>{recipe.title}</h3>
        {!compact && <p className="recipe-description">{recipe.description}</p>}
        <div className="recipe-meta">
          <span><Icon name="clock" size={15} /> {recipe.prepTimeMinutes + recipe.cookTimeMinutes} min</span>
          <span>{recipe.region}</span>
        </div>
        <Link className="recipe-link" to={`/recipes/${recipe._id}`}>
          View recipe <Icon name="arrow" size={16} />
        </Link>
        {ready && onCook && (
          <ActionButton
            className="button button-soft button-small recipe-cook-button"
            type="button"
            onClick={onCook}
            loading={cooking}
            loadingLabel="Preparing…"
          >
            Make this meal
          </ActionButton>
        )}
      </div>
      <div className={`recipe-ready-bar${ready ? " ready" : ""}`} style={{ width: `${recipe.availableQuantityPercent ?? 0}%` }} />
    </article>
  );
}

export default RecipeCard;
