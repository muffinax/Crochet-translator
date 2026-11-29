import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginWithEmailPass, loginWithGoogle } from "../../services/auth";
import { fetchUserProfile } from "../../services/userProfiles";
import FormField from "../../components/formfield/FormField";
import "./Authorization.css";


export default function LogIn() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirectByRole = async (user) => {
    const profile = await fetchUserProfile(user.uid);
      if (profile?.admin === true) {
        navigate("/admin-panel", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
  };

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const user = await loginWithEmailPass(email, password);
      await redirectByRole(user);
    } catch (err) {
      setError("Invalid email or password.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setIsSubmitting(true);

    try {
      const user = await loginWithGoogle();
      await redirectByRole(user);
    } catch (err) {
      setError("Could not sign in with Google.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-card">
        <h2 className="auth-title">Logging in to your account</h2>

        <form onSubmit={handleEmailLogin} className="auth-form">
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
            id="password"
            label="Password:"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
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
            {isSubmitting ? "Logging in..." : "Log in"}
          </button>
        </form>

        <div className="auth-divider">
          <span>or</span>
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          className="btn auth-google-btn"
          disabled={isSubmitting}
        >
          Login with Google
        </button>

        <p className="auth-footer-text">
          Don't have an account?{" "}
          <Link to="/register" className="auth-link">
            Register
          </Link>
        </p>
      </section>
    </div>
  );
}