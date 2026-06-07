import { firebaseConfig } from "../config/firebase-config.js";

let app = null;
let auth = null;
let db = null;
let ready = false;
let initPromise = null;

export function isFirebaseConfigured() {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.apiKey !== "YOUR_API_KEY" &&
      firebaseConfig.projectId &&
      firebaseConfig.projectId !== "YOUR_PROJECT_ID"
  );
}

export async function initFirebase() {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    if (!isFirebaseConfigured()) {
      return { ready: false, auth: null, db: null };
    }

    try {
      const { initializeApp, getApps } = await import(
        "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js"
      );
      const { getAuth } = await import(
        "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js"
      );
      const { getFirestore } = await import(
        "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js"
      );

      app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
      auth = getAuth(app);
      db = getFirestore(app);
      ready = true;

      return { ready: true, auth, db, app };
    } catch (error) {
      console.warn("Firebase initialization failed:", error);
      return { ready: false, auth: null, db: null };
    }
  })();

  return initPromise;
}

export function isFirebaseReady() {
  return ready;
}

export function getAuthInstance() {
  return auth;
}

export function getDb() {
  return db;
}
