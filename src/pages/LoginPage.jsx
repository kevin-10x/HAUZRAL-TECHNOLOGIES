import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.2l6.7-6.7C35.9 2.3 30.3 0 24 0 14.7 0 6.7 5.4 2.7 13.3l7.8 6.1C12.5 13 17.8 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h12.7c-.5 2.8-2.1 5.2-4.5 6.8l7 5.4C43.6 36.8 46.5 31 46.5 24.5z" />
      <path fill="#FBBC05" d="M10.5 28.6A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.1.9-4.6l-7.8-6C1 16.4 0 20.1 0 24s1 7.6 2.7 10.7l7.8-6.1z" />
      <path fill="#34A853" d="M24 48c6.3 0 11.6-2.1 15.5-5.7l-7-5.4c-2.2 1.5-5 2.3-8.5 2.3-6.2 0-11.5-3.5-13.5-8.6l-7.8 6.1C6.7 42.6 14.7 48 24 48z" />
    </svg>
  );
}

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signInWithGoogle } = useAuth();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleGoogleLogin() {
    setError("");
    setLoading(true);
    try {
      const signedInUser = await signInWithGoogle();
      const target =
        location.state?.from || (signedInUser.role === "admin" ? "/admin" : "/client-portal");
      navigate(target, { replace: true });
    } catch (err) {
      setError(
        err?.code === "auth/popup-closed-by-user"
          ? "Sign-in was cancelled. Please try again."
          : err instanceof Error
          ? err.message
          : "Sign-in failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="section" style={{ display: "flex", justifyContent: "center", paddingTop: "48px", minHeight: "70vh", alignItems: "center" }}>
      <div className="info-card" style={{ width: "100%", maxWidth: "440px", textAlign: "center" }}>
        <Link to="/" className="brand" style={{ justifyContent: "center", marginBottom: "14px" }}>
          <span className="brand-mark">H</span>
          <span>Hauzral Technologies</span>
        </Link>
        <h2 style={{ margin: "0 0 8px", fontSize: "1.9rem" }}>Sign in to your portal</h2>
        <p style={{ margin: "0 0 28px", fontSize: "0.95rem" }}>
          Access your projects, track delivery stages, and manage inquiries securely with Google Sign-In.
        </p>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="btn btn-google"
          style={{ width: "100%", padding: "14px 20px" }}
        >
          <GoogleIcon />
          {loading ? "Signing in..." : "Continue with Google"}
        </button>

        {error && (
          <p role="alert" style={{ margin: "16px 0 0", color: "#dc2626", fontSize: "0.88rem", fontWeight: 600 }}>
            {error}
          </p>
        )}

        <p style={{ margin: "24px 0 0", fontSize: "0.88rem", color: "var(--muted)" }}>
          New to Hauzral?{" "}
          <Link to="/signup" style={{ color: "var(--accent)", fontWeight: 600, textDecoration: "none" }}>
            Create a client account
          </Link>
        </p>
      </div>
    </section>
  );
}
