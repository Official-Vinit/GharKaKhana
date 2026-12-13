import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";
import AppShell from "./components/AppShell";
import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";
import KitchenPage from "./pages/KitchenPage";
import RecipeDetailPage from "./pages/RecipeDetailPage";
import RecipesPage from "./pages/RecipesPage";
import SettingsPage from "./pages/SettingsPage";
import ShoppingPage from "./pages/ShoppingPage";
import { apiRequest } from "./lib/api";

function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  useEffect(() => {
    apiRequest("/auth/me")
      .then((data) => setUser(data.user))
      .catch(() => {})
      .finally(() => setCheckingSession(false));
  }, []);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    setLogoutError("");
    try {
      await apiRequest("/auth/logout", { method: "POST" });
      setUser(null);
    } catch (requestError) {
      setLogoutError(requestError.message);
    } finally {
      setLoggingOut(false);
    }
  }

  if (checkingSession) {
    return <main className="session-loading">Opening your kitchen…</main>;
  }

  if (!user) {
    return <AuthPage onAuthenticated={setUser} />;
  }

  return (
    <BrowserRouter>
      <AppShell user={user} onLogout={handleLogout} loggingOut={loggingOut} logoutError={logoutError}>
        <Routes>
          <Route path="/" element={<DashboardPage user={user} />} />
          <Route path="/kitchen" element={<KitchenPage />} />
          <Route path="/recipes" element={<RecipesPage />} />
          <Route path="/recipes/:recipeId" element={<RecipeDetailPage />} />
          <Route path="/shopping" element={<ShoppingPage />} />
          <Route path="/settings" element={<SettingsPage user={user} onUserUpdated={setUser} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}

export default App;
