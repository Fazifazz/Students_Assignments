import { useState } from "react";

/** Labelled input with Bootstrap validation styling; password fields get a show/hide toggle. */
export default function FormField({ id, label, type = "text", error, hint, value, onChange, ...inputProps }) {
  const [reveal, setReveal] = useState(false);
  const isPassword = type === "password";
  const describedBy = [error ? `${id}-error` : null, hint ? `${id}-hint` : null].filter(Boolean).join(" ") || undefined;

  const input = (
    <input
      id={id}
      type={isPassword && reveal ? "text" : type}
      className={`form-control${error ? " is-invalid" : ""}`}
      value={value}
      onChange={onChange}
      aria-invalid={Boolean(error)}
      aria-describedby={describedBy}
      {...inputProps}
    />
  );

  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label fw-semibold">{label}</label>
      {isPassword ? (
        <div className={`input-group${error ? " has-validation" : ""}`}>
          {input}
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => setReveal((r) => !r)}
            aria-label={reveal ? "Hide password" : "Show password"}
            aria-pressed={reveal}
          >
            <i className={`bi ${reveal ? "bi-eye-slash" : "bi-eye"}`} aria-hidden="true"></i>
          </button>
          {error && <div id={`${id}-error`} className="invalid-feedback">{error}</div>}
        </div>
      ) : (
        <>
          {input}
          {error && <div id={`${id}-error`} className="invalid-feedback">{error}</div>}
        </>
      )}
      {hint && !error && <div id={`${id}-hint`} className="form-text">{hint}</div>}
    </div>
  );
}
