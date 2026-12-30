import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { getErrorMessage } from "../services/api.js";
import AuthCard from "../components/AuthCard.jsx";
import FormField from "../components/FormField.jsx";
import { redirectTarget } from "../utils/redirect.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate({ email, password }) {
  const errors = {};
  if (!email.trim()) errors.email = "Please enter your email.";
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = "Please enter a valid email address.";
  if (!password) errors.password = "Please enter your password.";
  return errors;
}

export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const location = useLocation();
  const [values, setValues] = useState({ email: "", password: "" });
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
      await login({ email: values.email.trim(), password: values.password });
      // Re-render shows <Navigate> above.
    } catch (err) {
      setFormError(getErrorMessage(err, "We couldn't sign you in. Please try again."));
      setSubmitting(false);
    }
  };

  return (
    <AuthCard
      eyebrow="Welcome back"
      title="Sign in"
      subtitle="Sign in to check out and track your orders."
      footer={
        <>
          New to ShopNest?{" "}
          <Link to="/register" state={location.state} className="fw-semibold">Create an account</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate>
        {location.state?.message && !formError && (
          <div className="alert alert-info small" role="status">{location.state.message}</div>
        )}
        {formError && <div className="alert alert-danger small" role="alert">{formError}</div>}

        <FormField
          id="login-email"
          name="email"
          type="email"
          label="Email"
          autoComplete="email"
          value={values.email}
          onChange={handleChange}
          error={errors.email}
          required
        />
        <FormField
          id="login-password"
          name="password"
          type="password"
          label="Password"
          autoComplete="current-password"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
          required
        />

        <button type="submit" className="btn btn-warm-amber w-100 mt-2" disabled={submitting}>
          {submitting ? (
            <><span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Signing in...</>
          ) : (
            "Sign in"
          )}
        </button>
      </form>
    </AuthCard>
  );
}
