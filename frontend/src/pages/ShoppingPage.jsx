import { useState } from "react";
import Icon from "../components/Icon";
import ActionButton from "../components/ActionButton";
import { EmptyState, LoadingState, Notice, PageHeading, UnitField } from "../components/PageBits";
import useLoadData from "../hooks/useLoadData";
import { apiRequest } from "../lib/api";

const initialData = { ingredients: [], items: [] };

async function loadShopping() {
  const [catalog, list] = await Promise.all([apiRequest("/ingredients"), apiRequest("/shopping")]);
  return { ingredients: catalog.ingredients, items: list.items };
}

function ShoppingPage() {
  const { data, loading, error, reload, setError } = useLoadData(loadShopping, initialData);
  const [displayName, setDisplayName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [quantityEdits, setQuantityEdits] = useState({});
  const [message, setMessage] = useState("");
  const [busyAction, setBusyAction] = useState("");
  const selected = data.ingredients.find((item) => item.displayName === displayName);
  const remainingCount = data.items.filter((item) => !item.checked).length;

  async function perform(action, successText, actionId) {
    setError("");
    setMessage("");
    setBusyAction(actionId);
    try {
      await action();
      await reload();
      setMessage(successText);
      return true;
    } catch (actionError) {
      setError(actionError.message);
      return false;
    } finally {
      setBusyAction("");
    }
  }

  async function addItem(event) {
    event.preventDefault();
    const saved = await perform(
      () => apiRequest("/shopping/items", {
        method: "POST",
        body: JSON.stringify({ displayName, quantity: Number(quantity) }),
      }),
      "Added to your shopping list.",
      "add"
    );
    if (saved) {
      setDisplayName("");
      setQuantity("");
    }
  }

  async function toggleItem(item) {
    await perform(
      () => apiRequest(`/shopping/items/${item._id}`, {
        method: "PATCH",
        body: JSON.stringify({ checked: !item.checked }),
      }),
      "Shopping list updated.",
      `check:${item._id}`
    );
  }

  async function saveQuantity(event, item) {
    event.preventDefault();
    const nextQuantity = Number(quantityEdits[item._id] ?? item.quantity);
    const saved = await perform(
      () => apiRequest(`/shopping/items/${item._id}`, {
        method: "PATCH",
        body: JSON.stringify({ quantity: nextQuantity }),
      }),
      "Quantity updated.",
      `quantity:${item._id}`
    );
    if (saved) {
      setQuantityEdits((current) => {
        const next = { ...current };
        delete next[item._id];
        return next;
      });
    }
  }

  async function receiveItem(item) {
    await perform(
      () => apiRequest(`/shopping/items/${item._id}/received`, { method: "POST" }),
      `${item.displayName} moved into your kitchen.`,
      `receive:${item._id}`
    );
  }

  async function removeItem(item) {
    await perform(
      () => apiRequest(`/shopping/items/${item._id}`, { method: "DELETE" }),
      `${item.displayName} removed from your list.`,
      `remove:${item._id}`
    );
  }

  if (loading) return <LoadingState label="Opening your shopping list…" />;

  return (
    <div className="page-stack">
      <PageHeading
        eyebrow="A little plan for the next market trip"
        title="Shopping list"
        description="Keep the things you need in one place. Purchased items can go straight into your kitchen."
      />
      <Notice error={error} message={message} />
      <div className="shopping-layout">
        <section className="content-panel form-panel shopping-add-panel">
          <div className="panel-heading-icon"><span><Icon name="plus" size={20} /></span><div><h3>Add to your list</h3><p>Already on the list? We’ll add to its quantity.</p></div></div>
          <form className="stacked-form" onSubmit={addItem}>
            <label className="field" htmlFor="shopping-ingredient"><span>Ingredient</span><select id="shopping-ingredient" value={displayName} onChange={(event) => setDisplayName(event.target.value)} required><option value="">Choose an ingredient</option>{data.ingredients.map((item) => <option key={item.displayName} value={item.displayName}>{item.displayName}</option>)}</select></label>
            <UnitField id="shopping-quantity" label="Quantity" value={quantity} onChange={(event) => setQuantity(event.target.value)} unit={selected?.unit} />
            <ActionButton type="submit" loading={busyAction === "add"} loadingLabel="Adding to list…" disabled={Boolean(busyAction)}><>Add to list <Icon name="plus" size={17} /></></ActionButton>
          </form>
        </section>

        <section className="content-panel shopping-list-panel">
          <div className="section-title-row"><div><p className="eyebrow">Your next market run</p><h3>Items to pick up</h3></div><span className="list-count">{remainingCount} left</span></div>
          {data.items.length === 0 ? (
            <EmptyState title="Your list is clear" description="Add an item here, or send missing ingredients from a recipe." icon="shopping" />
          ) : (
            <div className="shopping-items">
              {data.items.map((item) => (
                <article className={`shopping-row${item.checked ? " shopping-row-checked" : ""}`} key={item._id}>
                  <label className="shopping-check-label">
                    <input type="checkbox" checked={item.checked} disabled={Boolean(busyAction)} onChange={() => toggleItem(item)} aria-label={`Mark ${item.displayName} as ${item.checked ? "not purchased" : "purchased"}`} />
                    <span className="custom-check"><Icon name="check" size={14} /></span>
                    <span className="shopping-name"><strong>{item.displayName}</strong>{item.sourceRecipeIds?.length > 0 && <small>For a recipe</small>}</span>
                    {busyAction === `check:${item._id}` && <span className="checkbox-saving" role="status"><span className="action-spinner" aria-hidden="true" />Updating…</span>}
                  </label>
                  <form className="shopping-quantity-form" onSubmit={(event) => saveQuantity(event, item)}>
                    <label className="sr-only" htmlFor={`shopping-qty-${item._id}`}>Quantity for {item.displayName}</label>
                    <input id={`shopping-qty-${item._id}`} type="number" min="0.01" step="any" value={quantityEdits[item._id] ?? item.quantity} onChange={(event) => setQuantityEdits((current) => ({ ...current, [item._id]: event.target.value }))} disabled={Boolean(busyAction)} />
                    <span>{item.unit}</span>
                    {quantityEdits[item._id] !== undefined && <ActionButton className="mini-save" type="submit" loading={busyAction === `quantity:${item._id}`} loadingLabel="Saving…" disabled={Boolean(busyAction) && busyAction !== `quantity:${item._id}`}>Save</ActionButton>}
                  </form>
                  <div className="shopping-actions">
                    {item.checked && <ActionButton className="button button-soft button-small" type="button" onClick={() => receiveItem(item)} loading={busyAction === `receive:${item._id}`} loadingLabel="Moving…" disabled={Boolean(busyAction) && busyAction !== `receive:${item._id}`}>Add to kitchen</ActionButton>}
                    <ActionButton className="icon-button danger-text" type="button" onClick={() => removeItem(item)} aria-label={busyAction === `remove:${item._id}` ? `Removing ${item.displayName}` : `Remove ${item.displayName}`} loading={busyAction === `remove:${item._id}`} loadingLabel="Removing…" disabled={Boolean(busyAction) && busyAction !== `remove:${item._id}`}>Remove</ActionButton>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
      <p className="helper-note">Tip: use “Add missing amounts” on a recipe page to fill this list for a meal.</p>
    </div>
  );
}

export default ShoppingPage;
