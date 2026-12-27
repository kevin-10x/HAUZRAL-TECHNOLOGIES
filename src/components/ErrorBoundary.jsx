import React from "react";

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : "An unexpected error occurred.",
    };
  }

  componentDidCatch(error) {
    console.error("Application error boundary caught:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="section" style={{ textAlign: "center", padding: "64px 24px" }}>
          <h2>Something went wrong</h2>
          <p style={{ color: "var(--muted)", maxWidth: "480px", margin: "12px auto 24px" }}>
            Please refresh the page to continue. If the problem persists, contact our team.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => window.location.reload()}
          >
            Reload page
          </button>
        </section>
      );
    }

    return this.props.children;
  }
}
