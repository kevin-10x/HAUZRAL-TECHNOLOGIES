import React, { useEffect } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, MotionConfig } from "framer-motion";
import "./styles.css";
import Header from "./components/Header";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import AboutPage from "./pages/AboutPage";
import ServicesPage from "./pages/ServicesPage";
import WorkPage from "./pages/WorkPage";
import ContactPage from "./pages/ContactPage";
import ClientPortalPage from "./pages/ClientPortalPage";
import AdminPage from "./pages/AdminPage";
import SettingsPage from "./pages/SettingsPage";
import DocumentPage from "./pages/DocumentPage";
import LogoutPage from "./pages/LogoutPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import AuthCallbackPage from "./pages/AuthCallbackPage";
import { ThemeProvider } from "./components/ThemeProvider";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { PageTransition, ScrollProgressLine } from "./components/MotionPrimitives";
import FloatingWhatsApp from "./components/WhatsAppButton.jsx";
import AIWidget from "./components/Widget.jsx";
import {pageSeo} from "./lib/seo.js";

function SeoRoute() {
  const {pathname} = useLocation();
  useEffect(() => {
    const seo = pageSeo(pathname, window.location.hostname);
    document.title = seo.title;
    for (const [selector, value] of [['meta[name="description"]', seo.description], ['meta[property="og:title"]', seo.title], ['meta[property="og:description"]', seo.description], ['meta[property="og:url"]', seo.canonical || ""], ['meta[name="robots"]', seo.robots]]) {
      document.querySelector(selector)?.setAttribute("content", value);
    }
    const link = document.querySelector('link[rel="canonical"]');
    if (seo.canonical && link) link.setAttribute("href", seo.canonical);
    else if (link) link.removeAttribute("href");
  }, [pathname]);
  return null;
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);
  return null;
}

function AppRoutes() {
  const location = useLocation();
  const { isAvailable } = useAuth();
  const protectedRoutes = ["/login", "/signup", "/auth-callback", "/client-portal", "/admin", "/logout"];
  if (!isAvailable && protectedRoutes.includes(location.pathname.replace(/\/$/, ""))) {
    return <section className="section"><p className="eyebrow">Workspace</p><h2>Portal temporarily unavailable</h2><p className="section-lead">Client account access will reopen after the security configuration is verified. You can still request a quote or contact the team.</p><Link className="btn btn-primary" to="/contact">Contact Hauzral</Link></section>;
  }

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition><HomePage /></PageTransition>} />
        <Route path="/about" element={<PageTransition><AboutPage /></PageTransition>} />
        <Route path="/services" element={<PageTransition><ServicesPage /></PageTransition>} />
        <Route path="/work" element={<PageTransition><WorkPage /></PageTransition>} />
        <Route path="/work/:slug" element={<PageTransition><WorkPage /></PageTransition>} />
        <Route path="/contact" element={<PageTransition><ContactPage /></PageTransition>} />
        <Route path="/client-portal" element={<PageTransition><ClientPortalPage /></PageTransition>} />
        <Route path="/admin" element={<PageTransition><AdminPage /></PageTransition>} />
        <Route path="/settings" element={<PageTransition><SettingsPage /></PageTransition>} />
        <Route path="/document" element={<PageTransition><DocumentPage /></PageTransition>} />
        <Route path="/logout" element={<PageTransition><LogoutPage /></PageTransition>} />
        <Route path="/login" element={<PageTransition><LoginPage /></PageTransition>} />
        <Route path="/signup" element={<PageTransition><SignupPage /></PageTransition>} />
        <Route path="/auth-callback" element={<PageTransition><AuthCallbackPage /></PageTransition>} />
        <Route
          path="*"
          element={
            <PageTransition>
              <section className="section">
                <p className="eyebrow">404</p>
                <h2>Page not found</h2>
                <p className="section-lead" style={{ marginBottom: "24px" }}>
                  The requested page could not be found.
                </p>
                <Link className="btn btn-primary" to="/">
                  Back home
                </Link>
              </section>
            </PageTransition>
          }
        />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ThemeProvider>
          <MotionConfig reducedMotion="user">
            <ScrollProgressLine />
            <ScrollToTop />
            <SeoRoute />
            <div className="page-shell">
              <Header />
              <main>
                <AppRoutes />
              </main>
              <Footer />
            </div>
            {/* Global floating WhatsApp & AI concierge — anchored on opposite sides */}
            <FloatingWhatsApp />
            <AIWidget />
          </MotionConfig>
        </ThemeProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
