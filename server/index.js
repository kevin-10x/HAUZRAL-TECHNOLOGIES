import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { faqReply } from "./faq.js";

// The current UI authenticates with Firebase and accesses Firestore using its rules.
// The older SQL and Google OAuth endpoints were not used by that UI and provided
// a second, insecure identity system. Retire them at the public boundary.
const app = express();
const port = process.env.PORT || 3000;
const distPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../dist");
app.disable("x-powered-by");
app.use((req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  });
  if (req.path.startsWith("/api/")) res.set("Cache-Control", "no-store");
  next();
});
app.use(express.json({ limit: "8kb" }));

app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "hauzral-technologies", api: "public-v2" }));

const GITHUB_SOURCES = [
  { type: "users", name: "kevin-10x" },
  { type: "orgs", name: "Coding-with-zral" },
  { type: "orgs", name: "Hauzral-technologies" },
];
const GITHUB_EXCLUDED = new Set(["demo-repository"]);
let githubCache = { data: null, expiresAt: 0 };

app.get("/api/github/repos", async (req, res) => {
  const now = Date.now();

  if (githubCache.data && githubCache.expiresAt > now) {
    return res.json({ ...githubCache.data, cached: true });
  }

  try {
    const headers = {
      Accept: "application/vnd.github+json",
      "User-Agent": "hauzral-technologies-app",
    };


    const results = await Promise.allSettled(
      GITHUB_SOURCES.map(async (src) => {
        const url = `https://api.github.com/${src.type}/${src.name}/repos?per_page=100&sort=updated`;
        const response = await fetch(url, { headers, signal: AbortSignal.timeout(8000) });
        if (!response.ok) {
          throw new Error(`GitHub ${src.name} returned ${response.status}`);
        }
        const items = await response.json();
        return Array.isArray(items) ? items : [];
      })
    );

    const seen = new Set();
    const repos = [];
    const errors = [];

    results.forEach((result, idx) => {
      if (result.status === "rejected") {
        errors.push(`${GITHUB_SOURCES[idx].name}: ${result.reason?.message || "Unavailable"}`);
        return;
      }
      for (const item of result.value) {
        if (!item || item.private || GITHUB_EXCLUDED.has(item.name)) continue;
        const fullName = String(item.full_name || "");
        const key = fullName.toLowerCase();
        if (!fullName || seen.has(key)) continue;
        seen.add(key);

        repos.push({
          fullName,
          org: item.owner?.login || GITHUB_SOURCES[idx].name,
          name: item.name,
          description: item.description || "",
          language: item.language || "",
          stars: Number(item.stargazers_count) || 0,
          forks: Number(item.forks_count) || 0,
          updatedAt: item.pushed_at || item.updated_at || "",
          homepage: typeof item.homepage === "string" && item.homepage.startsWith("http") ? item.homepage : "",
          htmlUrl: item.html_url || `https://github.com/${fullName}`,
          topics: Array.isArray(item.topics) ? item.topics.slice(0, 6) : [],
        });
      }
    });

    if (repos.length === 0 && githubCache.data) {
      return res.json({ ...githubCache.data, cached: true, partialErrors: errors });
    }

    repos.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));

    const totalStars = repos.reduce((sum, r) => sum + r.stars, 0);
    const totalForks = repos.reduce((sum, r) => sum + r.forks, 0);
    const langCounts = {};
    for (const r of repos) {
      if (r.language) {
        langCounts[r.language] = (langCounts[r.language] || 0) + 1;
      }
    }
    const topLanguages = Object.entries(langCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, count]) => ({ name, count }));

    const payload = {
      syncedAt: new Date().toISOString(),
      totalRepos: repos.length,
      totalStars,
      totalForks,
      topLanguages,
      repos,
      ...(errors.length ? { partialErrors: errors } : {}),
    };

    if (repos.length > 0) {
      githubCache = { data: payload, expiresAt: now + 10 * 60 * 1000 };
    }

    return res.status(repos.length > 0 ? 200 : 502).json(payload);
  } catch (error) {
    if (githubCache.data) {
      return res.json({ ...githubCache.data, cached: true });
    }
    return res.status(502).json({
      error: "Unable to reach GitHub right now.",
    });
  }
});

// Public concierge: fixed, local information only. No provider calls or usage charges.
app.post("/api/ai/chat", (req, res) => {
  const message = req.body?.message;
  if (typeof message !== "string" || !message.trim() || message.length > 500) {
    return res.status(400).json({error: "Enter a message of 1–500 characters."});
  }
  res.json({ response: faqReply(message), mode: "faq" });
});

// No sign-up, auth callback, client or admin record access over this legacy API.
// Every HTTP method, including unknown routes, fails closed with JSON.
app.all(["/api/clients", "/api/clients/*", "/api/projects", "/api/projects/*", "/api/admin", "/api/admin/*", "/api/contact", "/api/contact/*", "/api/auth", "/api/auth/*"], (_req, res) =>
  res.status(410).json({error: "Legacy API retired. Use the authenticated portal or contact Hauzral directly."})
);
app.all(["/api", "/api/*"], (_req, res) => res.status(404).json({error: "Not found"}));
app.use(express.static(distPath));
app.get("*", (_req, res) => res.sendFile(path.join(distPath, "index.html")));
app.use((err, _req, res, _next) => {
  const status = err?.status === 413 ? 413 : err?.status === 400 ? 400 : 500;
  res.status(status).json({error: status === 413 ? "Request too large" : status === 400 ? "Invalid request" : "Request failed"});
});

export default app;
if (!process.env.VERCEL && process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  app.listen(port, "0.0.0.0", () => console.log(`Hauzral listening on port ${port}`));
}
