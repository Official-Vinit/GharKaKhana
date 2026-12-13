function ActionButton({
  loading = false,
  loadingLabel = "Working…",
  disabled = false,
  className = "button button-primary",
  children,
  ...props
}) {
  return (
    <button
      {...props}
      className={className}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      {loading && <span className="action-spinner" aria-hidden="true" />}
      <span>{loading ? loadingLabel : children}</span>
    </button>
  );
}

export default ActionButton;
