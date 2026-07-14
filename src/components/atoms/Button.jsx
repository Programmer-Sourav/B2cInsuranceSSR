/**
 * Atom: pure presentation, zero data-fetching (SRP). Theming comes from
 * CSS variables set per tenant in the root layout, not hardcoded colors.
 */
export default function Button({ children, variant = "primary", type = "button", onClick, disabled }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`brisk-btn brisk-btn--${variant}`}
    >
      {children}
    </button>
  );
}
