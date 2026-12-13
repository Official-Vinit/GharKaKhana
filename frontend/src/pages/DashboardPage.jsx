import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import CookRecipeDialog from "../components/CookRecipeDialog";
import RecipeCard from "../components/RecipeCard";
import { EmptyState, LoadingState, Notice, PageHeading, StatCard } from "../components/PageBits";
import useLoadData from "../hooks/useLoadData";
import { apiRequest } from "../lib/api";

const initialData = { kitchen: [], reminders: { useSoon: [], pastDate: [] }, suggestions: [], shopping: [] };

async function loadDashboard() {
  const [kitchen, reminders, recipeData, shopping] = await Promise.all([
    apiRequest("/kitchen"),
    apiRequest("/kitchen/use-soon"),
    apiRequest("/recipes/suggestions"),
    apiRequest("/shopping"),
  ]);
  return {
    kitchen: kitchen.items,
    reminders,
    suggestions: recipeData.suggestions,
    shopping: shopping.items,
  };
}

function DashboardPage({ user }) {
  const { data, loading, error, reload } = useLoadData(loadDashboard, initialData);
  const [recipeToCook, setRecipeToCook] = useState(null);
  const [actionError, setActionError] = useState("");
  const [message, setMessage] = useState("");
  const isReadyToCook = (recipe) => recipe.ingredientBreakdown?.length > 0 && recipe.ingredientBreakdown.every((item) => item.status === "available");
  const readyRecipes = data.suggestions.filter(isReadyToCook);
  const dashboardRecipes = [...readyRecipes, ...data.suggestions.filter((recipe) => !isReadyToCook(recipe))].slice(0, 3);
  const firstName = user.name.split(" ")[0];

  async function handleCooked(result) {
    setMessage(result.message);
    const refreshed = await reload();
    if (!refreshed) setActionError("The meal was recorded, but the kitchen could not refresh. Reload the page to see the latest amounts.");
  }

  if (loading) return <LoadingState label="Setting the table…" />;

  return (
    <div className="page-stack">
      <Notice error={actionError || error} message={message} />
      <section className="welcome-panel">
        <div className="welcome-copy">
          <p className="eyebrow">A fresh start in your kitchen</p>
          <h2>Namaste, {firstName} <span aria-hidden="true">✦</span></h2>
          <p>Here’s what’s waiting in your kitchen today. Let’s make something lovely.</p>
          <div className="welcome-actions">
            <Link className="button button-primary" to="/recipes">Find a meal <Icon name="arrow" size={17} /></Link>
            <Link className="button button-soft" to="/kitchen">Add groceries</Link>
          </div>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <span className="welcome-sun" />
          <span className="welcome-leaf welcome-leaf-a" />
          <span className="welcome-leaf welcome-leaf-b" />
          <span className="welcome-bowl"><i /><i /><i /></span>
          <span className="welcome-spoon" />
        </div>
      </section>

      <div className="stats-grid">
        <StatCard label="In your kitchen" value={data.kitchen.length} note="items on hand" icon="kitchen" tone="sage" />
        <StatCard label="Use soon" value={data.reminders.useSoon.length} note="dated within 3 days" icon="clock" tone="saffron" />
        <StatCard label="Ready to cook" value={readyRecipes.length} note="recipes with everything" icon="recipes" tone="coral" />
        <StatCard label="On your list" value={data.shopping.length} note="things to pick up" icon="shopping" tone="blue" />
      </div>

      <section className="content-panel">
        <PageHeading
          eyebrow="A gentle nudge"
          title="Use these soon"
          description="A quick reminder based on the dates you entered."
          action={<Link className="inline-link" to="/kitchen">Open kitchen <Icon name="arrow" size={16} /></Link>}
        />
        {data.reminders.useSoon.length === 0 ? (
          <EmptyState title="Nothing needs attention soon" description="Add a use-by date when you store an item and it will show here." icon="check" />
        ) : (
          <div className="use-soon-grid">
            {data.reminders.useSoon.slice(0, 4).map((item) => (
              <div className="use-soon-item" key={item._id}>
                <span className="produce-mark"><Icon name="leaf" size={18} /></span>
                <span><strong>{item.displayName}</strong><small>{item.quantity} {item.unit} · date entered {item.useByDate}</small></span>
                <span className="date-chip">Soon</span>
              </div>
            ))}
          </div>
        )}
        {data.reminders.pastDate.length > 0 && (
          <p className="reminder-note">You also have {data.reminders.pastDate.length} item{data.reminders.pastDate.length === 1 ? "" : "s"} with a past date. Please check each one.</p>
        )}
      </section>

      <section className="content-panel recipe-preview-panel">
        <PageHeading
          eyebrow="Made for what you have"
          title="What shall we make today?"
          description="Recipes are ordered by what you can use and how much is already in your kitchen."
          action={<Link className="inline-link" to="/recipes">See all recipes <Icon name="arrow" size={16} /></Link>}
        />
        {data.suggestions.length === 0 ? (
          <EmptyState title="Your recipe book is ready" description="Seed the recipe collection and meals will appear here." icon="recipes" />
        ) : (
          <div className="recipe-grid">
            {dashboardRecipes.map((recipe) => (
              <RecipeCard
                key={recipe._id}
                recipe={recipe}
                onCook={isReadyToCook(recipe) ? () => {
                  setActionError("");
                  setMessage("");
                  setRecipeToCook(recipe);
                } : undefined}
              />
            ))}
          </div>
        )}
      </section>

      {recipeToCook && <CookRecipeDialog recipe={recipeToCook} onClose={() => setRecipeToCook(null)} onCooked={handleCooked} />}
    </div>
  );
}

export default DashboardPage;
