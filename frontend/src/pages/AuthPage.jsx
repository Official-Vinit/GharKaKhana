import { useState } from "react";
import { apiRequest } from "../lib/api";
import Icon from "../components/Icon";
import ActionButton from "../components/ActionButton";

function AuthPage({ onAuthenticated }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [dietPreference, setDietPreference] = useState("vegetarian");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const registering = mode === "register";

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const path = registering ? "/auth/register" : "/auth/login";
      const body = registering
        ? { name, email, password, dietPreference }
        : { email, password };
      const result = await apiRequest(path, {
        method: "POST",
        body: JSON.stringify(body),
      });
      onAuthenticated(result.user);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-layout">
      <section className="auth-story" aria-label="About GharKaKhana">
        <div className="auth-brand">
          <span className="brand-mark"><Icon name="leaf" size={23} /></span>
          <strong>GharKaKhana</strong>
        </div>
        <div className="auth-story-copy">
          <p className="eyebrow">A little more ease, every day</p>
          <h1>Make something lovely with what you have.</h1>
          <p>Keep your kitchen in view, find a meal that fits, and make every ingredient count.</p>
        </div>
        <div className="auth-illustration" aria-hidden="true">
          <span className="sun-disc" />
          <span className="leaf-shape leaf-one" />
          <span className="leaf-shape leaf-two" />
          <span className="bowl-shape"><span /></span>
          <span className="spice-dot spice-one" />
          <span className="spice-dot spice-two" />
          <span className="spice-dot spice-three" />
        </div>
        <p className="auth-story-foot">Plan gently. Cook happily. Waste less.</p>
      </section>

      <section className="auth-form-panel">
        <div className="auth-mobile-brand">
          <span className="brand-mark"><Icon name="leaf" size={22} /></span>
          <strong>GharKaKhana</strong>
        </div>
        <div className="auth-form-wrap">
          <p className="eyebrow">Welcome to your kitchen</p>
          <h2>{registering ? "Create your account" : "Welcome back"}</h2>
          <p className="form-intro">
            {registering
              ? "A few details and your kitchen is ready."
              : "Sign in to see what you can make today."}
          </p>

          <form className="auth-form" onSubmit={submit}>
            {registering && (
              <>
                <label className="field" htmlFor="auth-name">
                  <span>Your name</span>
                  <input
                    id="auth-name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    maxLength={80}
                    autoComplete="name"
                    placeholder="e.g. Asha"
                    required
                  />
                </label>
                <label className="field" htmlFor="auth-preference">
                  <span>Food preference</span>
                  <select
                    id="auth-preference"
                    value={dietPreference}
                    onChange={(event) => setDietPreference(event.target.value)}
                  >
                    <option value="vegetarian">Vegetarian</option>
                    <option value="eggetarian">Eggetarian</option>
                    <option value="non-vegetarian">Non-vegetarian</option>
                  </select>
                </label>
              </>
            )}
            <label className="field" htmlFor="auth-email">
              <span>Email address</span>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                placeholder="you@example.com"
                required
              />
            </label>
            <label className="field" htmlFor="auth-password">
              <span>Password</span>
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete={registering ? "new-password" : "current-password"}
                minLength={registering ? 8 : undefined}
                placeholder={registering ? "At least 8 characters" : "Your password"}
                required
              />
            </label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <ActionButton className="button button-primary auth-submit" type="submit" loading={loading} loadingLabel="Please wait…">
              <>{registering ? "Create my account" : "Sign in"} <Icon name="arrow" size={18} /></>
            </ActionButton>
          </form>

          <p className="auth-switch">
            {registering ? "Already have an account?" : "New to GharKaKhana?"}{" "}
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setMode(registering ? "login" : "register");
                setError("");
              }}
            >
              {registering ? "Sign in" : "Create an account"}
            </button>
          </p>
          <p className="privacy-note">Your kitchen is personal. Your account keeps it that way.</p>
        </div>
      </section>
    </main>
  );
}

export default AuthPage;
