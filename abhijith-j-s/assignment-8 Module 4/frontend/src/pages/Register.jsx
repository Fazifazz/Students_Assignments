import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { getErrorMessage } from "../services/api.js";
import AuthCard from "../components/AuthCard.jsx";
import FormField from "../components/FormField.jsx";
import { redirectTarget } from "../utils/redirect.js";

const EMPTY = { name: "", email: "", password: "", confirmPassword: "" };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Mirrors the backend rules so most mistakes are caught before a request is sent.
function validate(values) {
  const errors = {};
  const name = values.name.trim();
  if (!name) errors.name = "Please enter your name.";
  else if (name.length < 2 || name.length > 50) errors.name = "Name must be between 2 and 50 characters.";

  if (!values.email.trim()) errors.email = "Please enter your email.";
  else if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = "Please enter a valid email address.";

  if (values.password.length < 8 || values.password.length > 64) errors.password = "Password must be between 8 and 64 characters.";
  else if (!/[A-Za-z]/.test(values.password) || !/\d/.test(values.password)) errors.password = "Password must include at least one letter and one number.";

  if (!values.confirmPassword) errors.confirmPassword = "Please confirm your password.";
  else if (values.confirmPassword !== values.password) errors.confirmPassword = "Passwords don't match.";
  return errors;
}

export default function Register() {
  const { register, isAuthenticated } = useAuth();
  const location = useLocation();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) return <Navigate to={redirectTarget(location.state)} replace />;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setFormError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    setFormError("");
    try {
      await register({ name: values.name.trim(), email: values.email.trim(), password: values.password });
    } catch (err) {
      // Show server-side field errors (e.g. "email already exists") next to the field.
      const serverErrors = err.response?.data?.errors;
      const fieldErrors = {};
      if (Array.isArray(serverErrors)) {
        serverErrors.forEach(({ field, message }) => {
          if (field in EMPTY && !fieldErrors[field]) fieldErrors[field] = message;
        });
      }
      if (Object.keys(fieldErrors).length > 0) setErrors(fieldErrors);
      else setFormError(getErrorMessage(err, "We couldn't create your account. Please try again."));
      setSubmitting(false);
    }
  };

  return (
    <AuthCard
      eyebrow="Join the nest"
      title="Create your account"
      subtitle="Save your details, check out faster and follow every order."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" state={location.state} className="fw-semibold">Sign in</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate>
        {formError && <div className="alert alert-danger small" role="alert">{formError}</div>}

        <FormField id="register-name" name="name" label="Full name" autoComplete="name" value={values.name} onChange={handleChange} error={errors.name} required />
        <FormField id="register-email" name="email" type="email" label="Email" autoComplete="email" value={values.email} onChange={handleChange} error={errors.email} required />
        <FormField
          id="register-password"
          name="password"
          type="password"
          label="Password"
          autoComplete="new-password"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
          hint="At least 8 characters, with a letter and a number."
          required
        />
        <FormField
          id="register-confirm"
          name="confirmPassword"
          type="password"
          label="Confirm password"
          autoComplete="new-password"
          value={values.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
          required
        />

        <button type="submit" className="btn btn-warm-amber w-100 mt-2" disabled={submitting}>
          {submitting ? (
            <><span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Creating account...</>
          ) : (
            "Create account"
          )}
        </button>
      </form>
    </AuthCard>
  );
}
