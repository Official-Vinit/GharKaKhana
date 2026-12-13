import { useState } from "react";
import { Notice, PageHeading } from "../components/PageBits";
import { apiRequest } from "../lib/api";
import ActionButton from "../components/ActionButton";

function SettingsPage({ user, onUserUpdated }) {
  const [dietPreference, setDietPreference] = useState(user.dietPreference);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function savePreference(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const data = await apiRequest("/auth/preference", {
        method: "PATCH",
        body: JSON.stringify({ dietPreference }),
      });
      onUserUpdated(data.user);
      setMessage("Your recipe preferences have been saved.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page-stack">
      <PageHeading eyebrow="Make it yours" title="Preferences" description="Choose which recipes feel right for your table." />
      <Notice error={error} message={message} />
      <section className="content-panel settings-panel">
        <div className="settings-intro"><span className="settings-emblem">✿</span><div><h3>Food preference</h3><p>We use this to decide which recipes to show.</p></div></div>
        <form className="settings-form" onSubmit={savePreference}>
          <label className="field" htmlFor="diet-preference"><span>Show recipes for</span><select id="diet-preference" value={dietPreference} onChange={(event) => setDietPreference(event.target.value)} disabled={saving}><option value="vegetarian">Vegetarian</option><option value="eggetarian">Eggetarian</option><option value="non-vegetarian">Non-vegetarian</option></select></label>
          <p className="settings-help">Vegetarian: vegetarian dishes. Eggetarian: vegetarian and egg dishes. Non-vegetarian: all dishes, with non-vegetarian meals shown first.</p>
          <ActionButton type="submit" loading={saving} loadingLabel="Saving preference…">Save preference</ActionButton>
        </form>
      </section>
      <section className="content-panel settings-account">
        <p className="eyebrow">Your account</p>
        <h3>{user.name}</h3>
        <p className="muted-text">{user.email}</p>
        <p className="settings-help">Your kitchen and shopping list are private to your account.</p>
      </section>
    </div>
  );
}

export default SettingsPage;
