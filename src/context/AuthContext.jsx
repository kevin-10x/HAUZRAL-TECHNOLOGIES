import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import {
  ADMIN_EMAIL,
  FIREBASE_ENABLED,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from "../lib/firebase";

const AuthContext = createContext(null);

export function useAuth() {
  return useContext(AuthContext);
}

async function resolveIsAdmin(firebaseUser) {
  if (!firebaseUser?.emailVerified) return false;
  if (
    firebaseUser.emailVerified &&
    firebaseUser.email?.toLowerCase() === ADMIN_EMAIL
  ) {
    return true;
  }
  try {
    const adminSnap = await getDoc(doc(db, "admins", firebaseUser.uid));
    return adminSnap.exists();
  } catch {
    return false;
  }
}

async function syncUserProfile(firebaseUser, extra = {}) {
  if (!firebaseUser || !firebaseUser.emailVerified) return null;
  const userPath = `users/${firebaseUser.uid}`;
  const userRef = doc(db, "users", firebaseUser.uid);

  try {
    const existingSnap = await getDoc(userRef);
    const displayName = (extra.name || firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "Client").slice(0, 120);
    const picture = (firebaseUser.photoURL || "").slice(0, 500);

    if (!existingSnap.exists()) {
      const payload = {
        uid: firebaseUser.uid,
        name: displayName,
        email: firebaseUser.email.toLowerCase(),
        ...(picture ? { picture } : {}),
        ...(extra.company ? { company: String(extra.company).slice(0, 120) } : {}),
        ...(extra.phone ? { phone: String(extra.phone).slice(0, 40) } : {}),
        ...(extra.projectType ? { projectType: String(extra.projectType).slice(0, 80) } : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(userRef, payload);
      return payload;
    }

    const patch = {
      name: displayName,
      ...(picture ? { picture } : {}),
      ...(extra.company !== undefined ? { company: String(extra.company).slice(0, 120) } : {}),
      ...(extra.phone !== undefined ? { phone: String(extra.phone).slice(0, 40) } : {}),
      ...(extra.projectType !== undefined ? { projectType: String(extra.projectType).slice(0, 80) } : {}),
      updatedAt: serverTimestamp(),
    };
    await updateDoc(userRef, patch);
    return { ...existingSnap.data(), ...patch };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export function AuthProvider({ children }) {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    if (!FIREBASE_ENABLED) { setAuthReady(true); return; }
    let generation = 0;
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      const current = ++generation;
      setFirebaseUser(nextUser?.emailVerified ? nextUser : null);
      setUser(null);
      setAuthReady(false);
      if (!nextUser?.emailVerified) {
        setUser(null);
        setAuthReady(true);
        return;
      }

      const admin = await resolveIsAdmin(nextUser);
      let profile = null;
      try {
        profile = await syncUserProfile(nextUser);
      } catch (err) {
        console.warn("Profile sync skipped:", err instanceof Error ? err.message : err);
      }

      if (current !== generation) return;
      setUser({
        uid: nextUser.uid,
        name: profile?.name || nextUser.displayName || nextUser.email?.split("@")[0] || "Client",
        email: nextUser.email || "",
        picture: nextUser.photoURL || profile?.picture || "",
        company: profile?.company || "",
        phone: profile?.phone || "",
        projectType: profile?.projectType || "",
        emailVerified: nextUser.emailVerified,
        role: admin ? "admin" : "client",
      });
      setAuthReady(true);
    });

    return () => { generation++; unsubscribe(); };
  }, []);

  const signInWithGoogle = useCallback(async (extraProfile = {}) => {
    if (!FIREBASE_ENABLED) throw new Error("Portal sign-in is temporarily unavailable. Please contact Hauzral.");
    const cred = await signInWithPopup(auth, googleProvider);
    const nextUser = cred.user;
    if (!nextUser.emailVerified) { await signOut(auth); throw new Error("Please verify your Google email before signing in."); }
    const admin = await resolveIsAdmin(nextUser);
    let profile = null;
    try {
      profile = await syncUserProfile(nextUser, extraProfile);
    } catch (err) {
      console.warn("Profile sync warning:", err instanceof Error ? err.message : err);
    }
    const hydrated = {
      uid: nextUser.uid,
      name: profile?.name || nextUser.displayName || nextUser.email?.split("@")[0] || "Client",
      email: nextUser.email || "",
      picture: nextUser.photoURL || profile?.picture || "",
      company: profile?.company || extraProfile.company || "",
      phone: profile?.phone || extraProfile.phone || "",
      projectType: profile?.projectType || extraProfile.projectType || "",
      emailVerified: nextUser.emailVerified,
      role: admin ? "admin" : "client",
    };
    if (auth.currentUser?.uid !== nextUser.uid) throw new Error("The sign-in session changed. Please try again.");
    setUser(hydrated);
    return hydrated;
  }, []);

  const logout = useCallback(async () => {
    if (auth) await signOut(auth);
    setUser(null);
    setFirebaseUser(null);
  }, []);

  const isAdmin = user?.role === "admin";
  const isClient = Boolean(user && user.role !== "admin");
  const isLoggedIn = Boolean(user);

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        isAvailable: FIREBASE_ENABLED,
        authReady,
        signInWithGoogle,
        logout,
        isAdmin,
        isClient,
        isLoggedIn,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
