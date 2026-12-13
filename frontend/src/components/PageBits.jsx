import Icon from "./Icon";

function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2>{title}</h2>
        {description && <p className="page-description">{description}</p>}
      </div>
      {action && <div className="page-heading-action">{action}</div>}
    </div>
  );
}

function Notice({ error, message }) {
  if (!error && !message) return null;
  return (
    <div className={`notice ${error ? "notice-error" : "notice-success"}`} role={error ? "alert" : "status"}>
      <Icon name={error ? "clock" : "check"} size={18} />
      <span>{error || message}</span>
    </div>
  );
}

function LoadingState({ label = "Loading…" }) {
  return <div className="loading-state" role="status"><span className="loader-dot" />{label}</div>;
}

function EmptyState({ title, description, icon = "leaf" }) {
  return (
    <div className="empty-state">
      <span className="empty-icon"><Icon name={icon} size={25} /></span>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

function StatCard({ label, value, note, icon, tone = "sage" }) {
  return (
    <article className={`stat-card stat-${tone}`}>
      <span className="stat-icon"><Icon name={icon} size={20} /></span>
      <p>{label}</p>
      <strong>{value}</strong>
      <small>{note}</small>
    </article>
  );
}

function UnitField({ id, label, value, onChange, unit, required = true, min = "0.01" }) {
  return (
    <label className="field" htmlFor={id}>
      <span>{label}</span>
      <span className="unit-input-wrap">
        <input id={id} type="number" min={min} step="any" value={value} onChange={onChange} required={required} />
        {unit && <span className="unit-suffix">{unit}</span>}
      </span>
    </label>
  );
}

export { EmptyState, LoadingState, Notice, PageHeading, StatCard, UnitField };
