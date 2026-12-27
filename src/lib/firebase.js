import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { doc, getDocFromServer, getFirestore } from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";

const app = initializeApp(firebaseConfig);

// Pass firestoreDatabaseId explicitly for AI Studio Enterprise Firestore instances
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const ADMIN_EMAIL = "kipkoechkev6@gmail.com";

export const OperationType = {
  CREATE: "create",
  UPDATE: "update",
  DELETE: "delete",
  LIST: "list",
  GET: "get",
  WRITE: "write",
};

export function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection() {
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (error instanceof Error && error.message.includes("the client is offline")) {
      console.error("Please check your Firebase configuration.");
    }
  }
}

testConnection();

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
