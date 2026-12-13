import { useEffect, useRef, useState } from "react";
import ActionButton from "./ActionButton";
import { Notice } from "./PageBits";
import { apiRequest } from "../lib/api";

function CookRecipeDialog({ recipe, onClose, onCooked }) {
  const [cooking, setCooking] = useState(false);
  const [error, setError] = useState("");
  const dialogRef = useRef(null);
  const closeRef = useRef(onClose);
  const cookingRef = useRef(false);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    dialogRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape" && !cookingRef.current) {
        closeRef.current();
        return;
      }
      if (event.key === "Tab") {
        const focusable = dialogRef.current?.querySelectorAll("button:not(:disabled), [href], input:not(:disabled), [tabindex]:not([tabindex='-1'])");
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, []);

  async function confirmCook() {
    if (cookingRef.current) return;
    cookingRef.current = true;
    setCooking(true);
    setError("");

    try {
      const result = await apiRequest(`/recipes/${recipe._id}/cook`, { method: "POST" });
      await onCooked(result);
      cookingRef.current = false;
      setCooking(false);
      closeRef.current();
    } catch (requestError) {
      cookingRef.current = false;
      setCooking(false);
      setError(requestError.message);
    }
  }

  return (
    <div className="cook-dialog-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !cookingRef.current) closeRef.current();
    }}>
      <section className="cook-dialog" ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="cook-dialog-title">
        <div className="cook-dialog-heading">
          <div>
            <p className="eyebrow">Ready from your kitchen</p>
            <h2 id="cook-dialog-title">Make {recipe.title}?</h2>
          </div>
          <button className="icon-button" type="button" onClick={() => closeRef.current()} disabled={cooking} aria-label="Close confirmation">✕</button>
        </div>
        <p className="cook-dialog-copy">After you confirm, these amounts will be deducted from your kitchen. We’ll recheck your latest quantities before saving.</p>
        <ul className="cook-ingredient-list">
          {recipe.ingredients.map((ingredient, index) => (
            <li key={`${ingredient.displayName}-${index}`}>
              <span>{ingredient.displayName}</span>
              <strong>{ingredient.quantity} {ingredient.unit}</strong>
            </li>
          ))}
        </ul>
        {error && <Notice error={error} />}
        <div className="cook-dialog-actions">
          <ActionButton className="button button-quiet" type="button" onClick={() => closeRef.current()} disabled={cooking}>Cancel</ActionButton>
          <ActionButton type="button" onClick={confirmCook} loading={cooking} loadingLabel="Updating kitchen…">
            Yes, I made it
          </ActionButton>
        </div>
      </section>
    </div>
  );
}

export default CookRecipeDialog;
