import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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

const SERVICE_TYPES = [
  "Web Development",
  "System Development",
  "AI Development",
  "Data Science",
  "Data Analysis",
  "Cybersecurity",
];

export default function SignupPage() {
  const navigate = useNavigate();
  const { signInWithGoogle } = useAuth();
  const [form, setForm] = useState({
    company: "",
    phone: "",
    projectType: SERVICE_TYPES[0],
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError("");
  }

  async function handleGoogleSignup(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const signedInUser = await signInWithGoogle({
        company: form.company.trim(),
        phone: form.phone.trim(),
        projectType: form.projectType,
      });
      navigate(signedInUser.role === "admin" ? "/admin" : "/client-portal", { replace: true });
    } catch (err) {
      setError(
        err?.code === "auth/popup-closed-by-user"
          ? "Sign-up was cancelled. Please try again."
          : err instanceof Error
          ? err.message
          : "Could not complete sign-up."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="section" style={{ display: "flex", justifyContent: "center", paddingTop: "36px" }}>
      <div className="info-card" style={{ width: "100%", maxWidth: "520px" }}>
        <div style={{ textAlign: "center", marginBottom: "24px" }}>
          <h2 style={{ margin: "0 0 8px", fontSize: "1.9rem" }}>Create your client account</h2>
          <p style={{ margin: 0, fontSize: "0.95rem" }}>
            Optionally share your company details, then finish setup with Google Sign-In.
          </p>
        </div>

        <form onSubmit={handleGoogleSignup} className="form-grid" noValidate>
          <label>
            Company (optional)
            <input
              name="company"
              type="text"
              maxLength={120}
              placeholder="Company name"
              value={form.company}
              onChange={handleChange}
            />
          </label>
          <label>
            Phone (optional)
            <input
              name="phone"
              type="tel"
              maxLength={40}
              placeholder="+254 700 000 000"
              value={form.phone}
              onChange={handleChange}
            />
          </label>
          <label className="full-width">
            Primary interest
            <select name="projectType" value={form.projectType} onChange={handleChange}>
              {SERVICE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>

          {error && (
            <p role="alert" className="full-width" style={{ margin: 0, color: "#dc2626", fontSize: "0.88rem", fontWeight: 600 }}>
              {error}
            </p>
          )}

          <div className="full-width">
            <button type="submit" disabled={loading} className="btn btn-google" style={{ width: "100%", padding: "14px 20px" }}>
              <GoogleIcon />
              {loading ? "Creating account..." : "Sign up with Google"}
            </button>
          </div>
        </form>

        <p style={{ color: "var(--muted)", fontSize: "0.88rem", margin: "20px 0 0", textAlign: "center" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: "var(--accent)", fontWeight: 600, textDecoration: "none" }}>
            Sign in
          </Link>
        </p>
      </div>
    </section>
  );
}
