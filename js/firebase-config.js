// Firebase SDK v10 via official CDN
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth, GoogleAuthProvider } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-analytics.js";

export const firebaseConfig = {
  apiKey: "AIzaSyBmORFPrpUovn8KSgUQ_YR3ALvVc-4IQMc",
  authDomain: "hamro-sewa-9d030.firebaseapp.com",
  projectId: "hamro-sewa-9d030",
  storageBucket: "hamro-sewa-9d030.firebasestorage.app",
  messagingSenderId: "364733007450",
  appId: "1:364733007450:web:51fafa9d3467833db8ba63",
  measurementId: "G-ZEMMJQWX35"
};

// Initialize services
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

// Google provider setup
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

// Analytics (safe initialize)
let analyticsInstance = null;
try {
  analyticsInstance = getAnalytics(app);
} catch (e) {
  // Analytics optional in local dev
}
export const analytics = analyticsInstance;