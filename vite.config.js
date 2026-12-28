import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { readFileSync } from "node:fs";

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
    } }],
    define: { __HAUZRAL_FIREBASE_CONFIG__: JSON.stringify(publicConfig) },
    server: { host: "0.0.0.0", port: 3000, allowedHosts: true },
  };
});
