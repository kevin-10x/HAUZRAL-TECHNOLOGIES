import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Send, Sparkles, X } from "lucide-react";
import { EDITORIAL_EASE } from "./MotionPrimitives";

const QUICK_PROMPTS = [
  "What services do you offer?",
  "How do I start a project?",
  "Show portfolio highlights",
];

export default function AIWidget() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [chat, setChat] = useState([]);
  const endRef = useRef(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [chat, open, loading]);

  const toggle = () => setOpen((prev) => !prev);

  const sendMessage = async (overrideText) => {
    const userMsg = (overrideText ?? message).trim();
    if (!userMsg || loading) return;
    if (userMsg.length > 500) return;

    setMessage("");
    setChat((prev) => [...prev, { role: "user", text: userMsg }]);
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setChat((prev) => [
          ...prev,
          { role: "ai", text: data.error || "Unable to reach the assistant right now. Please try again." },
        ]);
      } else {
        setChat((prev) => [
          ...prev,
          { role: "ai", text: data.response || "The assistant returned an empty response." },
        ]);
      }
    } catch {
      setChat((prev) => [
        ...prev,
        { role: "ai", text: "Connection error — could not reach the assistant." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <motion.button
        type="button"
        className="ai-fab"
        onClick={toggle}
        aria-label={open ? "Close assistant" : "Open assistant"}
        aria-expanded={open}
        whileHover={{ y: -2, scale: 1.03 }}
        whileTap={{ scale: 0.96 }}
        transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
      >
        {open ? <X size={17} /> : <Sparkles size={16} />}
        <span>{open ? "Close" : "Concierge"}</span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="ai-widget"
            role="dialog"
            aria-label="Hauzral FAQ Concierge"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
          >
            <div className="ai-widget-header">
              <span>Hauzral FAQ Concierge</span>
              <button
                type="button"
                className="icon-btn"
                onClick={toggle}
                aria-label="Close panel"
                style={{ width: "32px", height: "32px" }}
              >
                <X size={15} />
              </button>
            </div>

            <div className="ai-widget-body">
              {chat.length === 0 && (
                <div style={{ display: "grid", gap: "10px", marginTop: "6px" }}>
                  <p style={{ margin: "0 0 4px", fontSize: "0.86rem", color: "var(--muted)", textAlign: "center" }}>
                    This automated FAQ guide answers common questions without using a live AI provider. Ask about services, the portfolio, or starting a project.
                  </p>
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="btn btn-secondary"
                      style={{
                        padding: "10px 14px",
                        fontSize: "0.82rem",
                        borderRadius: "12px",
                        justifyContent: "flex-start",
                        whiteSpace: "normal",
                        textAlign: "left",
                      }}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}

              {chat.map((c, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                  className={`bubble ${c.role}`}
                  style={{ whiteSpace: "pre-wrap" }}
                >
                  {c.text}
                </motion.div>
              ))}

              {loading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0.45, 0.9, 0.45] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                  className="bubble ai"
                >
                  Thinking...
                </motion.div>
              )}
              <div ref={endRef} />
            </div>

            <div className="ai-widget-input">
              <input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ask about services or projects..."
                maxLength={500}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              />
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => sendMessage()}
                disabled={loading}
                aria-label="Send message"
                style={{ padding: "10px 14px" }}
              >
                <Send size={15} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}