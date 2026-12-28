import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { pages, pageSeo } from "./src/lib/seo.js";

export default defineConfig(({ mode }) => {
  const env = {...loadEnv(mode, process.cwd(), "VITE_"), ...process.env};
  const enable = env.VITE_ENABLE_FIREBASE === "true";
  const config = enable ? JSON.parse(env.VITE_FIREBASE_PUBLIC_CONFIG || readFileSync(new URL("./firebase-applet-config.json", import.meta.url), "utf8")) : null;
  if (enable && (!config?.projectId || !config?.appId || !config?.apiKey || !config?.authDomain || !config?.firestoreDatabaseId)) throw new Error("An explicit Firebase web configuration is required");
  // Only the SDK's browser-public configuration can be compiled into the app.
  const allowed = ["projectId", "appId", "apiKey", "authDomain", "firestoreDatabaseId", "storageBucket", "messagingSenderId", "measurementId"];
  const publicConfig = config && Object.fromEntries(allowed.filter(k => typeof config[k] === "string").map(k => [k, config[k]]));
  return {
    plugins: [react(), { name: "hauzral-release-marker", generateBundle() {
      const sha = /^[0-9a-f]{40}$/.test(env.VERCEL_GIT_COMMIT_SHA || "") ? env.VERCEL_GIT_COMMIT_SHA : "local-build";
      this.emitFile({ type: "asset", fileName: "hauzral-build.txt", source: sha + "\n" });
    } }, { name: "hauzral-seo-routes", apply: "build", closeBundle() {
      let html = readFileSync("dist/index.html", "utf8");
      // Azure is the sole canonical production site. Every public Vercel build
      // remains crawlable so search engines can honor its explicit noindex.
      if (env.VERCEL === "1" || env.VERCEL_GIT_COMMIT_SHA) {
        html = html.replace(/(<meta name="robots" content=")[^"]*(")/, "$1noindex, nofollow$2");
        writeFileSync("dist/index.html", html);
        writeFileSync("dist/robots.txt", readFileSync("public/robots.txt", "utf8").replace(/^Sitemap:.*\r?\n?/gmi, ""));
        rmSync("dist/sitemap.xml", {force: true});
      }
      for (const route of Object.keys(pages).filter(route => route !== "/")) {
        const seo = pageSeo(route);
        const output = html.replace(/<title>.*?<\/title>/, "<title>" + seo.title + "</title>")
          .replace(/(<meta name="description" content=")[^"]*(")/, "$1" + seo.description + "$2")
          .replace(/(<meta property="og:title" content=")[^"]*(")/, "$1" + seo.title + "$2")
          .replace(/(<meta property="og:description" content=")[^"]*(")/, "$1" + seo.description + "$2")
          .replace(/(<meta property="og:url" content=")[^"]*(")/, "$1" + seo.canonical + "$2")
          .replace(/(<link rel="canonical" href=")[^"]*(")/, "$1" + seo.canonical + "$2");
        mkdirSync("dist" + route, {recursive: true});
        writeFileSync("dist" + route + "/index.html", output);
      }
    } }],
    define: { __HAUZRAL_FIREBASE_CONFIG__: JSON.stringify(publicConfig) },
    server: { host: "0.0.0.0", port: 3000, allowedHosts: true },
  };
});
