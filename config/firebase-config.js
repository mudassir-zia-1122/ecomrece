/**
 * Firebase Configuration
 *
 * 1. Go to https://console.firebase.google.com/
 * 2. Create a project → Add Web App → copy config below
 * 3. Enable Authentication → Email/Password
 * 4. Create Firestore Database (production mode is fine)
 * 5. Set Firestore rules (see FIREBASE_SETUP.txt)
 */
export const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
};

export const COLLECTIONS = {
  products: "products",
  users: "users",
  orders: "orders",
};
