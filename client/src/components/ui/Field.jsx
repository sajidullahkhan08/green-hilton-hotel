export default function Field({
  label,
  htmlFor,
  error,
  hint,
  optional = false,
  className = '',
  children,
}) {
  return (
    <div className={`field ${className}`.trim()}>
      {label && (
        <label className="field__label" htmlFor={htmlFor}>
          <span>{label}</span>
          {optional && <span className="field__optional">Optional</span>}
        </label>
      )}
      {children}
      {error ? (
        <span className="field__error" role="alert">
          {error}
        </span>
      ) : (
        hint && <span className="field__hint">{hint}</span>
      )}
    </div>
  );
}
