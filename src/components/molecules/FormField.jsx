import Input from "../atoms/Input";

/**
 * Molecule: composes atoms + adds validation-message concerns, still no
 * data-fetching — that stays in hooks / parent organisms.
 */
export default function FormField({ label, id, error, ...inputProps }) {
  return (
    <div className="brisk-form-field">
      <Input label={label} id={id} {...inputProps} aria-invalid={Boolean(error)} />
      {error && (
        <p className="brisk-field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
