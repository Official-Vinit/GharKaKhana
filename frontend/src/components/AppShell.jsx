import { NavLink, Outlet, useLocation } from "react-router-dom";
import Icon from "./Icon";
import ActionButton from "./ActionButton";

const primaryLinks = [
  { to: "/", label: "Overview", icon: "home", end: true },
  { to: "/kitchen", label: "My kitchen", icon: "kitchen" },
  { to: "/recipes", label: "Recipes", icon: "recipes" },
  { to: "/shopping", label: "Shopping list", icon: "shopping" },
];

const pageNames = [
  ["/kitchen", "My kitchen"],
  ["/recipes/", "Recipe details"],
  ["/recipes", "Recipes"],
  ["/shopping", "Shopping list"],
  ["/settings", "Settings"],
];

function AppShell({ user, onLogout, loggingOut, logoutError, children }) {
  const location = useLocation();
  const pageName = location.pathname === "/"
    ? "Overview"
    : pageNames.find(([path]) => location.pathname.startsWith(path))?.[1] || "Overview";
  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="app-frame">
      <aside className="sidebar">
        <NavLink className="brand" to="/" aria-label="GharKaKhana home">
          <span className="brand-mark"><Icon name="leaf" size={23} /></span>
          <span><strong>GharKaKhana</strong><small>Good food, less waste</small></span>
        </NavLink>

        <p className="nav-caption">YOUR HOME</p>
        <nav className="side-nav" aria-label="Main navigation">
          {primaryLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
            >
              <Icon name={link.icon} />
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-tip">
          <span className="tip-sun">✦</span>
          <p>Small steps in the kitchen make a big difference.</p>
        </div>

        <div className="sidebar-bottom">
          <NavLink
            to="/settings"
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
          >
            <Icon name="settings" /><span>Preferences</span>
          </NavLink>
          <div className="profile-row">
            <span className="avatar">{initials}</span>
            <span className="profile-name">{user.name}<small>{user.dietPreference}</small></span>
            <ActionButton className="quiet-button" type="button" onClick={onLogout} loading={loggingOut} loadingLabel="" aria-label={loggingOut ? "Signing out" : "Sign out"}>
              ↗
            </ActionButton>
          </div>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div>
            <p className="topbar-kicker">GHARKAKHANA / {pageName.toUpperCase()}</p>
            <h1>{pageName}</h1>
          </div>
          <div className="topbar-actions">
            <div className="topbar-date">
              {new Intl.DateTimeFormat("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long",
              }).format(new Date())}
            </div>
            <ActionButton className="topbar-signout" type="button" onClick={onLogout} loading={loggingOut} loadingLabel="Signing out…">Sign out</ActionButton>
          </div>
        </header>
        {logoutError && <p className="logout-error" role="alert">{logoutError}</p>}
        <main className="page-content">{children || <Outlet />}</main>
      </div>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        {[...primaryLinks, { to: "/settings", label: "Settings", icon: "settings" }].map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) => `mobile-nav-link${isActive ? " active" : ""}`}
          >
            <Icon name={link.icon} size={21} />
            <span>{
              link.to === "/" ? "Home" :
                link.to === "/kitchen" ? "Kitchen" :
                  link.to === "/recipes" ? "Recipes" :
                    link.to === "/shopping" ? "List" : "More"
            }</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

export default AppShell;
