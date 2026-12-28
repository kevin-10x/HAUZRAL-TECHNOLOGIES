import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const config = __HAUZRAL_FIREBASE_CONFIG__;
export const FIREBASE_ENABLED = Boolean(config);
const app = config ? initializeApp(config) : null;
export const db = app ? getFirestore(app, config.firestoreDatabaseId) : null;
export const auth = app ? getAuth(app) : null;
export const googleProvider = app ? new GoogleAuthProvider() : null;

export const ADMIN_EMAIL = "kipkoechkev6@gmail.com";

export const OperationType = {
  CREATE: "create",
  UPDATE: "update",
  DELETE: "delete",
  LIST: "list",
  GET: "get",
  WRITE: "write",
};

// Do not log account identifiers, email addresses, provider data, or document content.
export function handleFirestoreError(_error, operationType, _path) {
  console.warn(`Firestore ${operationType} failed.`);
  throw new Error("The workspace request could not be completed.");
}

export function buildDefaultStages() {
  const now = new Date().toISOString();
  return [
    {
      name: "Discovery",
      description: "We confirm the goals, audience, and success criteria.",
      status: "In progress",
      updatedAt: now,
    },
    {
      name: "Planning",
      description: "The solution blueprint, milestones, and delivery approach are defined.",
      status: "Queued",
      updatedAt: now,
    },
    {
      name: "Design",
      description: "UX, UI, and product flows are prepared for review.",
      status: "Queued",
      updatedAt: now,
    },
    {
      name: "Development",
      description: "The platform is built and integrated with your team workflows.",
      status: "Queued",
      updatedAt: now,
    },
    {
      name: "Testing",
      description: "We run quality checks, bug fixes, and release validations.",
      status: "Queued",
      updatedAt: now,
    },
    {
      name: "Deployment",
      description: "The product is launched and handed over with support.",
      status: "Queued",
      updatedAt: now,
    },
  ];
}

export function formatTimestamp(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (typeof value?.toDate === "function") return value.toDate().toISOString();
  if (typeof value?.seconds === "number") return new Date(value.seconds * 1000).toISOString();
  return "";
}
