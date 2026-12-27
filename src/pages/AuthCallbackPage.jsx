import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AuthCallbackPage() {
  const { authReady, isLoggedIn, isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authReady) return;
    if (isLoggedIn) {
      navigate(isAdmin ? "/admin" : "/client-portal", { replace: true });
    } else {
      navigate("/login", { replace: true });
    }
  }, [authReady, isLoggedIn, isAdmin, navigate]);

  return (
    <section className="section" style={{ textAlign: "center", padding: "64px 24px" }}>
      <p style={{ margin: 0, color: "var(--muted)" }}>Completing sign-in...</p>
    </section>
  );
}
