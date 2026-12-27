import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ClientPortalSection from "../components/ClientPortalSection";

export default function ClientPortalPage() {
  const { isLoggedIn, authReady } = useAuth();
  const location = useLocation();

  if (!authReady) {
    return (
      <section className="section" style={{ textAlign: "center", padding: "64px 24px" }}>
        <p style={{ color: "var(--muted)" }}>Loading your workspace...</p>
      </section>
    );
  }

  if (!isLoggedIn) {
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname, mode: "signin" }}
        replace
      />
    );
  }

  return <ClientPortalSection />;
}
