import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerWithEmailPass, loginWithGoogle } from "../../services/auth";
import { getFirebasePasswordError } from "../../constants/passwordErrors";
import FormField from "../../components/formfield/FormField";
import { PATHS } from "../../constants/paths";
import "./Authorization.css";

export default function Register() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleEmailRegister = async (e) => {
    e.preventDefault();
    setError("");
    
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Please enter a user name.");
      return;
    }

    if (password !== repeatPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      await registerWithEmailPass(email, password, trimmedName);
      navigate(PATHS.HOME, { replace: true });
    } catch (err) {
      console.error("Registration failed:", err);
      setError(getFirebasePasswordError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleRegister = async () => {
    setError("");
    setIsSubmitting(true);

    try {
      await loginWithGoogle();
      navigate(PATHS.HOME, { replace: true });
    } catch (err) {
      console.error("Google registration failed:", err);
      setError(
        err?.code === "account-blocked"
          ? "Your account is blocked."
          : "Could not register with Google."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-card">
        <h2 className="auth-title">Register new account</h2>

        <form onSubmit={handleEmailRegister} className="auth-form">
          <FormField
            id="email"
            label="Email:"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="example@email.com"
            required
            disabled={isSubmitting}
          />

          <FormField
            id="name"
            label="User Name:"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your user name"
            required
            disabled={isSubmitting}
          />

          <FormField
            id="password"
            label="Password:"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            disabled={isSubmitting}
          />

          <FormField
            id="repeatPassword"
            label="Repeat Password:"
            type="password"
            value={repeatPassword}
            onChange={(e) => setRepeatPassword(e.target.value)}
            placeholder="••••••••"
            required
            disabled={isSubmitting}
          />

          {error && <p className="auth-error">{error}</p>}

          <button
            type="submit"
            className="btn btn-primary auth-submit-btn"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Registering..." : "Register"}
          </button>
        </form>

        <div className="auth-divider">
          <span>or</span>
        </div>

        <button
          type="button"
          onClick={handleGoogleRegister}
          className="btn auth-google-btn"
          disabled={isSubmitting}
        >
          Register with Google
        </button>

        <p className="auth-footer-text">
          Already have an account? <Link to={PATHS.LOGIN} className="auth-link">Log In</Link>
        </p>
      </section>
    </div>
  );
}