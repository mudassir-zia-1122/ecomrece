import { COLLECTIONS } from "../config/firebase-config.js";
import { initFirebase, isFirebaseConfigured, getAuthInstance, getDb } from "./firebase-core.js";

const authListeners = [];
let currentUser = null;

async function loadUserProfile(firebaseUser) {
  const db = getDb();
  if (!db) {
    return {
      uid: firebaseUser.uid,
      email: firebaseUser.email,
      displayName: firebaseUser.displayName,
      role: "buyer",
    };
  }

  const { doc, getDoc } = await import(
    "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js"
  );
  const userDoc = await getDoc(doc(db, COLLECTIONS.users, firebaseUser.uid));
  const data = userDoc.exists() ? userDoc.data() : { role: "buyer" };

  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    displayName: firebaseUser.displayName || data.name,
    role: data.role || "buyer",
  };
}

async function setupAuthListener() {
  const auth = getAuthInstance();
  if (!auth) return;

  const { onAuthStateChanged } = await import(
    "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js"
  );

  onAuthStateChanged(auth, async (user) => {
    if (user) {
      currentUser = await loadUserProfile(user);
    } else {
      currentUser = null;
    }
    authListeners.forEach((fn) => fn(currentUser));
  });
}

function setLocalUser(user) {
  currentUser = user;
  localStorage.setItem("mz_local_user", JSON.stringify(user));
  authListeners.forEach((fn) => fn(currentUser));
}

export const Auth = {
  async init() {
    if (isFirebaseConfigured()) {
      const { ready } = await initFirebase();
      if (ready) {
        await setupAuthListener();
        return true;
      }
    }

    const stored = localStorage.getItem("mz_local_user");
    if (stored) {
      currentUser = JSON.parse(stored);
      authListeners.forEach((fn) => fn(currentUser));
    }
    return false;
  },

  isFirebaseReady() {
    return isFirebaseConfigured() && Boolean(getAuthInstance());
  },

  getUser() {
    return currentUser;
  },

  onAuthChange(fn) {
    authListeners.push(fn);
    fn(currentUser);
    return () => {
      const idx = authListeners.indexOf(fn);
      if (idx >= 0) authListeners.splice(idx, 1);
    };
  },

  async register({ name, email, password, role = "buyer" }) {
    await this.init();

    const auth = getAuthInstance();
    if (!auth) {
      const user = { uid: `local_${Date.now()}`, email, displayName: name, role };
      setLocalUser(user);
      return user;
    }

    const { createUserWithEmailAndPassword, updateProfile } = await import(
      "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js"
    );
    const { doc, setDoc } = await import(
      "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js"
    );

    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });
    await setDoc(doc(getDb(), COLLECTIONS.users, cred.user.uid), {
      name,
      email,
      role,
      createdAt: Date.now(),
    });

    return currentUser;
  },

  async login(email, password) {
    await this.init();

    const auth = getAuthInstance();
    if (!auth) {
      const stored = localStorage.getItem("mz_local_user");
      if (stored) {
        currentUser = JSON.parse(stored);
        authListeners.forEach((fn) => fn(currentUser));
        return currentUser;
      }
      throw new Error("No local account found. Please register first.");
    }

    const { signInWithEmailAndPassword } = await import(
      "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js"
    );
    await signInWithEmailAndPassword(auth, email, password);
    return currentUser;
  },

  async signOut() {
    const auth = getAuthInstance();
    if (auth) {
      const { signOut } = await import(
        "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js"
      );
      await signOut(auth);
    }
    currentUser = null;
    localStorage.removeItem("mz_local_user");
    authListeners.forEach((fn) => fn(null));
  },

  requireAuth(redirectUrl = "auth.html") {
    if (!currentUser) {
      window.location.href = redirectUrl;
      return false;
    }
    return true;
  },

  requireRole(role, redirectUrl = "index.html") {
    if (!currentUser || currentUser.role !== role) {
      window.location.href = redirectUrl;
      return false;
    }
    return true;
  },
};

Auth.init();
