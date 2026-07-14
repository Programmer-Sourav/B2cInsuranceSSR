export default function Input({ label, id, ...rest }) {
  return (
    <div className="brisk-field">
      <label htmlFor={id}>{label}</label>
      <input id={id} name={id} {...rest} />
    </div>
  );
}
