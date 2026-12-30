import { useState } from "react";
import { Link } from "react-router-dom";
import { getAuthErrorMessage } from "../api/auth.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function RegisterPage() {
  const { register } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function submitRegistration(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const password = formData.get("password");

    setError("");
    setSuccess("");

    if (password !== formData.get("confirmPassword")) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: formData.get("name"),
        email: formData.get("email"),
        password,
      });

      form.reset();
      setSuccess("Your ShopNest account has been created and you are signed in.");
    } catch (registrationError) {
      console.error("Unable to register the ShopNest account.", registrationError);
      setError(
        getAuthErrorMessage(
          registrationError,
          "The ShopNest API could not create your account. Check the backend logs and try again.",
        ),
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="container page-section contact-page register-page">
      <div className="contact-layout">
        <div className="contact-intro">
          <span className="eyebrow contact-eyebrow">Join ShopNest</span>
          <h1>Create your account</h1>
          <p>
            Register to make your ShopNest shopping experience yours.
          </p>
        </div>
        <form className="contact-form" onSubmit={submitRegistration}>
          <label htmlFor="register-name">Name</label>
          <input
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={100}
          />

          <label htmlFor="register-email">Email address</label>
          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
          />

          <label htmlFor="register-password">Password</label>
          <input
            id="register-password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={72}
          />

          <label htmlFor="register-confirm-password">Confirm password</label>
          <input
            id="register-confirm-password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={72}
          />

          <button
            className="button button-primary contact-submit"
            type="submit"
            disabled={submitting}
          >
            {submitting ? "Creating account…" : "Create account"}
          </button>
          <p className="contact-status" role="status" aria-live="polite">
            {success}
          </p>
          {error && (
            <p className="register-error" role="alert">
              {error}
            </p>
          )}
          <p className="register-login-link">
            Already have an account? <Link to="/">Return to ShopNest</Link>.
          </p>
        </form>
      </div>
    </section>
  );
}
