import React, { useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginWithEmailPass, loginWithGoogle, logout } from "../../services/auth";
import { fetchUserProfile } from "../../services/userProfiles";
import FormField from "../../components/formfield/FormField";
import Toast from "../../components/toast/Toast";
import { PATHS } from "../../constants/paths";
import "./Authorization.css";

export default function LogIn() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const closeToast = useCallback(() => {
    setToast(null);
  }, []);

  const resetFormAfterBlock = useCallback(() => {
    setEmail("");
    setPassword("");
    setError("");
    setIsSubmitting(false);
  }, []);

  const showBlocked = () => {
    setToast({ message: "Your account is blocked.", type: "error", id: Date.now() });
    setEmail("");
    setPassword("");
    setError("");
    setIsSubmitting(false);
  };

  const redirectAfterLogin = async (user) => {
    const profile = await fetchUserProfile(user.uid);
    navigate(profile?.admin === true ? PATHS.ADMIN_PANEL : PATHS.HOME, { replace: true });
  };

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const user = await loginWithEmailPass(email, password);
      await redirectAfterLogin(user);
    } catch (err) {
      if (err?.code === "account-blocked") {
        showBlocked();
        return;
      }
      setError("Invalid email or password.");
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setIsSubmitting(true);

    try {
      const user = await loginWithGoogle();
      await redirectAfterLogin(user);
    } catch (err) {
      if (err?.code === "account-blocked") {
        showBlocked();
        return;
      }
      setError("Could not sign in with Google.");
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
          <Link to={PATHS.REGISTER} className="auth-link">
            Register
          </Link>
        </p>
      </section>

      {toast && (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={closeToast}
        />
      )}
    </div>
  );
}