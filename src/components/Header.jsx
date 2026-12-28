import React, { useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { useAuth } from "../context/AuthContext";
import { EDITORIAL_EASE } from "./MotionPrimitives";

const navItems = [
  { to: "/about", label: "About" },
  { to: "/services", label: "Services" },
  { to: "/work", label: "Work" },
  { to: "/document", label: "CV" },
  { to: "/contact", label: "Contact" },
];

function Header() {
  const { isDark, toggleTheme } = useTheme();
  const { isLoggedIn, isAdmin, logout, isAvailable } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    setMenuOpen(false);
    navigate("/");
  }

  return (
    <header className="topbar">
      <div className="topbar-inner">
        {/* Zone 1: Single wordmark */}
        <Link className="brand" to="/" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark" aria-hidden="true">H</span>
          <span>Hauzral</span>
        </Link>

        {/* Zone 2: Clean single-line editorial nav links */}
        <nav className="nav-links" aria-label="Primary navigation">
          {navItems.map((item) => {
            const active = location.pathname === item.to;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`nav-link ${active ? "active" : ""}`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-active-underline"
                    className="nav-underline"
                    transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                  />
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action + theme icon */}
        <div className="topbar-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Light mode" : "Dark mode"}
          >
            {isDark ? <Sun size={16} strokeWidth={1.75} /> : <Moon size={16} strokeWidth={1.75} />}
          </button>

          {isLoggedIn ? (
            <Link
              to={isAdmin ? "/admin" : "/client-portal"}
              className="btn btn-primary desktop-only"
              style={{ padding: "10px 20px", fontSize: "0.86rem" }}
            >
              {isAdmin ? "Admin" : "Portal"}
            </Link>
          ) : (
            <Link
              to={isAvailable ? "/login" : "/contact"}
              className="btn btn-primary desktop-only"
              style={{ padding: "10px 20px", fontSize: "0.86rem" }}
            >
              {isAvailable ? "Sign in" : "Start a project"}
            </Link>
          )}

          <button
            type="button"
            className="menu-toggle"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="mobile-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
          >
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="nav-link"
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            {isLoggedIn && (
              <>
                <Link to="/client-portal" className="nav-link" onClick={() => setMenuOpen(false)}>
                  Client Portal
                </Link>
                {isAdmin && (
                  <Link to="/admin" className="nav-link" onClick={() => setMenuOpen(false)}>
                    Admin Dashboard
                  </Link>
                )}
                <Link to="/settings" className="nav-link" onClick={() => setMenuOpen(false)}>
                  Settings
                </Link>
                <button type="button" className="btn btn-secondary" onClick={handleLogout} style={{ marginTop: "8px" }}>
                  Log out
                </button>
              </>
            )}
            {!isLoggedIn && isAvailable && (
              <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
                <Link to="/login" className="btn btn-primary" onClick={() => setMenuOpen(false)}>
                  Sign in
                </Link>
                <Link to="/signup" className="btn btn-secondary" onClick={() => setMenuOpen(false)}>
                  Sign up
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export default Header;
