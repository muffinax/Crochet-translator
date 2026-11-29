import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerWithEmailPass, loginWithGoogle } from "../../services/auth";
import { addUser, fetchUserProfile } from "../../services/userProfiles";
import { getFirebasePasswordError } from "../../constants/passwordErrors";
import FormField from "../../components/formfield/FormField";
import "./Register.css";

export default function Register() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  
  const [pendingGoogleUser, setPendingGoogleUser] = useState(null);
  const [needsGoogleUsername, setNeedsGoogleUsername] = useState(false);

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
      const user = await registerWithEmailPass(email, password);
      await addUser(user.uid, {
        email: user.email ?? email,
        name: trimmedName,
      });
      navigate("/", { replace: true });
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
      const googleUser = await loginWithGoogle();
      const existingProfile = await fetchUserProfile(googleUser.uid);

      if (existingProfile?.name) {
        navigate("/", { replace: true });
        return;
      }

      setPendingGoogleUser(googleUser);
      setName("");
      setNeedsGoogleUsername(true);
    } catch (err) {
      console.error("Google registration failed:", err);
      setError("Could not register with Google.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCompleteGoogleName = async (e) => {
    e.preventDefault();
    setError("");

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Please enter a user name.");
      return;
    }

    if (!pendingGoogleUser?.uid) {
      setError("Missing Google user session. Try again.");
      return;
    }

    setIsSubmitting(true);
    try {
      await addUser(pendingGoogleUser.uid, {
        email: pendingGoogleUser.email ?? "",
        name: trimmedName,
      });
      navigate("/", { replace: true });
    } catch (err) {
      console.error("Saving Google profile failed:", err);
      setError("Could not save user name.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (needsGoogleUsername) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h2>Choose User Name</h2>

          <form onSubmit={handleCompleteGoogleName} className="auth-form">
            <FormField
              id="google-name"
              label="User Name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your user name"
              required
              disabled={isSubmitting}
            />

            {error && <p className="auth-error">{error}</p>}

            <button
              type="submit"
              className="btn btn-primary full-width"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Saving..." : "Save and continue"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Register</h2>

        <form onSubmit={handleEmailRegister} className="auth-form">
          <FormField
            id="email"
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="example@email.com"
            required
            disabled={isSubmitting}
          />

          <FormField
            id="name"
            label="User Name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your user name"
            required
            disabled={isSubmitting}
          />

          <FormField
            id="password"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            disabled={isSubmitting}
          />

          <FormField
            id="repeatPassword"
            label="Repeat Password"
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
            className="btn btn-primary full-width"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Registering..." : "Register"}
          </button>
        </form>

        <div className="auth-separator">
          <span>or</span>
        </div>

        <button
          type="button"
          onClick={handleGoogleRegister}
          className="btn btn-secondary full-width"
          disabled={isSubmitting}
        >
          Continue with Google
        </button>

        <p className="auth-footer-text">
          Already have an account? <Link to="/log-in">Log In</Link>
        </p>
      </div>
    </div>
  );
}