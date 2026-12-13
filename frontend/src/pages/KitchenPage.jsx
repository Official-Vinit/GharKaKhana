import { useMemo, useState } from "react";
import Icon from "../components/Icon";
import ActionButton from "../components/ActionButton";
import { EmptyState, LoadingState, Notice, PageHeading, StatCard, UnitField } from "../components/PageBits";
import useLoadData from "../hooks/useLoadData";
import { apiRequest } from "../lib/api";

const initialData = { ingredients: [], items: [], reminders: { useSoon: [], pastDate: [] } };

async function loadKitchen() {
  const [catalog, kitchen, reminders] = await Promise.all([
    apiRequest("/ingredients"),
    apiRequest("/kitchen"),
    apiRequest("/kitchen/use-soon"),
  ]);
  return { ingredients: catalog.ingredients, items: kitchen.items, reminders };
}

function KitchenPage() {
  const { data, loading, error, reload, setError } = useLoadData(loadKitchen, initialData);
  const [displayName, setDisplayName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [useByDate, setUseByDate] = useState("");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editQuantity, setEditQuantity] = useState("");
  const [editDate, setEditDate] = useState("");
  const [message, setMessage] = useState("");
  const [busyAction, setBusyAction] = useState("");
  const selected = data.ingredients.find((item) => item.displayName === displayName);
  const filteredItems = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return data.items.filter((item) => item.displayName.toLowerCase().includes(needle));
  }, [data.items, search]);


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
      () => apiRequest("/kitchen/items", {
        method: "POST",
        body: JSON.stringify({
          displayName,
          quantity: Number(quantity),
          ...(useByDate ? { useByDate } : {}),
        }),
      }),
      "Added to your kitchen.",
      "add"
    );
    if (saved) {
      setDisplayName("");
      setQuantity("");
      setUseByDate("");
    }
  }

  function startEdit(item) {
    setEditingId(item._id);
    setEditQuantity(String(item.quantity));
    setEditDate(item.useByDate || "");
  }

  async function saveEdit(event, itemId) {
    event.preventDefault();
    const saved = await perform(
      () => apiRequest(`/kitchen/items/${itemId}`, {
        method: "PATCH",
        body: JSON.stringify({ quantity: Number(editQuantity), useByDate: editDate }),
      }),
      "Kitchen item updated.",
      `save:${itemId}`
    );
    if (saved) setEditingId(null);
  }

  async function removeItem(itemId) {
    await perform(
      () => apiRequest(`/kitchen/items/${itemId}`, { method: "DELETE" }),
      "Item removed from your kitchen.",
      `remove:${itemId}`
    );
  }

  if (loading) return <LoadingState label="Opening your kitchen shelves…" />;

  return (
    <div className="page-stack">
      <PageHeading
        eyebrow="Your pantry, at a glance"
        title="My kitchen"
        description="Add what you have. We’ll keep the quantities and use-by dates together."
      />
      <Notice error={error} message={message} />

      <div className="stats-grid stats-grid-three">
        <StatCard label="Items stored" value={data.items.length} note="in your kitchen" icon="kitchen" tone="sage" />
        <StatCard label="Use soon" value={data.reminders.useSoon.length} note="within three days" icon="clock" tone="saffron" />
        <StatCard label="Past date" value={data.reminders.pastDate.length} note="check each item" icon="check" tone="coral" />
      </div>

      <div className="kitchen-layout">
        <section className="content-panel form-panel">
          <div className="panel-heading-icon"><span><Icon name="plus" size={20} /></span><div><h3>Add an item</h3><p>Choose from the ingredient list; the unit is set for you.</p></div></div>
          <form className="stacked-form" onSubmit={addItem}>
            <label className="field" htmlFor="kitchen-ingredient">
              <span>Ingredient</span>
              <select id="kitchen-ingredient" value={displayName} onChange={(event) => setDisplayName(event.target.value)} required>
                <option value="">Choose an ingredient</option>
                {data.ingredients.map((item) => <option key={item.displayName} value={item.displayName}>{item.displayName}</option>)}
              </select>
            </label>
            <UnitField id="kitchen-quantity" label="Quantity" value={quantity} onChange={(event) => setQuantity(event.target.value)} unit={selected?.unit} min="0.0001" />
            <label className="field" htmlFor="kitchen-date">
              <span>Use-by date <small>Optional</small></span>
              <input id="kitchen-date" type="date" value={useByDate} onChange={(event) => setUseByDate(event.target.value)} />
            </label>
            <ActionButton type="submit" loading={busyAction === "add"} loadingLabel="Adding to kitchen…" disabled={Boolean(busyAction)}><>Add to kitchen <Icon name="plus" size={17} /></></ActionButton>
          </form>
          <p className="helper-note">Dates are reminders based on the date you enter.</p>
        </section>

        <section className="content-panel inventory-panel">
          <PageHeading
            title="What’s in the kitchen"
            description={`${data.items.length} item${data.items.length === 1 ? "" : "s"} saved`}
            action={<label className="search-field"><Icon name="search" size={17} /><input aria-label="Search kitchen items" placeholder="Find an item" value={search} onChange={(event) => setSearch(event.target.value)} /></label>}
          />
          {filteredItems.length === 0 ? (
            <EmptyState title={search ? "No matching items" : "Your kitchen is ready for its first item"} description={search ? "Try another ingredient name." : "Start with a few ingredients you use most often."} icon="kitchen" />
          ) : (
            <div className="inventory-list">
              {filteredItems.map((item) => (
                <article className="inventory-row" key={item._id}>
                  <span className="inventory-mark"><Icon name="leaf" size={19} /></span>
                  <div className="inventory-main">
                    <strong>{item.displayName}</strong>
                    <span>{item.quantity} {item.unit}</span>
                  </div>
                  <div className="inventory-date">
                    {item.useByDate ? <><small>Use by</small><span>{item.useByDate}</span></> : <span className="muted-text">No date</span>}
                  </div>
                  <div className="row-actions">
                    <button className="icon-button" type="button" aria-label={`Edit ${item.displayName}`} onClick={() => startEdit(item)} disabled={Boolean(busyAction)}>Edit</button>
                    <ActionButton className="icon-button danger-text" type="button" aria-label={`Remove ${item.displayName}`} onClick={() => removeItem(item._id)} loading={busyAction === `remove:${item._id}`} loadingLabel="Removing…" disabled={Boolean(busyAction) && busyAction !== `remove:${item._id}`}>Remove</ActionButton>
                  </div>
                  {editingId === item._id && (
                    <form className="edit-row-form" onSubmit={(event) => saveEdit(event, item._id)}>
                      <UnitField id={`edit-quantity-${item._id}`} label="Quantity" value={editQuantity} onChange={(event) => setEditQuantity(event.target.value)} unit={item.unit} min="0.0001" />
                      <label className="field" htmlFor={`edit-date-${item._id}`}><span>Use-by date</span><input id={`edit-date-${item._id}`} type="date" value={editDate} onChange={(event) => setEditDate(event.target.value)} /></label>
                      <ActionButton className="button button-primary button-small" type="submit" loading={busyAction === `save:${item._id}`} loadingLabel="Saving…" disabled={Boolean(busyAction) && busyAction !== `save:${item._id}`}>Save changes</ActionButton>
                      <button className="button button-quiet button-small" type="button" onClick={() => setEditingId(null)} disabled={Boolean(busyAction)}>Cancel</button>
                    </form>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {(data.reminders.useSoon.length > 0 || data.reminders.pastDate.length > 0) && (
        <section className="content-panel">
          <PageHeading eyebrow="A kind reminder" title="Dates to check" description="These are the dates you entered. Please check each item yourself." />
          <div className="reminder-columns">
            <div><h3 className="reminder-title reminder-title-soon">Use soon</h3>{data.reminders.useSoon.length ? data.reminders.useSoon.map((item) => <p className="reminder-line" key={item._id}>{item.displayName}<span>{item.useByDate}</span></p>) : <p className="muted-text">Nothing due within three days.</p>}</div>
            <div><h3 className="reminder-title reminder-title-past">Past date</h3>{data.reminders.pastDate.length ? data.reminders.pastDate.map((item) => <p className="reminder-line" key={item._id}>{item.displayName}<span>{item.useByDate}</span></p>) : <p className="muted-text">No past dates.</p>}</div>
          </div>
        </section>
      )}
    </div>
  );
}

export default KitchenPage;
