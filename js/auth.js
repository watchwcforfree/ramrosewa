// RamroSewa Authentication Module
import { 
  signInWithRedirect, 
  signInWithPopup, 
  getRedirectResult, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendPasswordResetEmail, 
  signOut, 
  onAuthStateChanged,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { 
  doc, 
  getDoc, 
  setDoc, 
  serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { auth, db, googleProvider } from "./firebase-config.js";

export class AuthManager {
  constructor() {
    this.currentUser = null;
    this.userData = null;
    this.authListeners = [];
  }

  // Initialize Auth & Check Redirect Result from Google
  async init() {
    try {
      const result = await getRedirectResult(auth);
      if (result && result.user) {
        await this.syncUserProfile(result.user);
        this.showToast("Signed in with Google successfully!", "success");
      }
    } catch (error) {
      console.warn("[Auth] Redirect check notice:", error.message);
    }

    // Auth State Observer
    onAuthStateChanged(auth, async (user) => {
      this.currentUser = user;
      if (user) {
        this.userData = await this.syncUserProfile(user);
      } else {
        this.userData = null;
      }
      this.notifyListeners();
    });
  }

  // Subscribe to auth changes
  onAuthChange(callback) {
    this.authListeners.push(callback);
    if (this.currentUser !== undefined) {
      callback(this.currentUser, this.userData);
    }
  }

  notifyListeners() {
    for (const listener of this.authListeners) {
      listener(this.currentUser, this.userData);
    }
  }

  // Sync user profile in Firestore
  async syncUserProfile(user) {
    if (!user) return null;
    const userRef = doc(db, "users", user.uid);
    try {
      const snap = await getDoc(userRef);
      if (!snap.exists()) {
        const newProfile = {
          uid: user.uid,
          name: user.displayName || user.email.split("@")[0],
          email: user.email,
          photoURL: user.photoURL || "",
          walletBalance: 0,
          role: "user",
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        };
        await setDoc(userRef, newProfile);
        return newProfile;
      } else {
        return snap.data();
      }
    } catch (e) {
      console.error("[Auth] syncUserProfile error:", e);
      return {
        uid: user.uid,
        name: user.displayName || user.email,
        email: user.email,
        walletBalance: 0,
        role: "user"
      };
    }
  }

  // Google Sign In (tries redirect, falls back to popup for local testing)
  async signInWithGoogle() {
    try {
      await signInWithRedirect(auth, googleProvider);
    } catch (err) {
      console.warn("[Auth] Redirect failed, attempting popup:", err);
      try {
        const result = await signInWithPopup(auth, googleProvider);
        await this.syncUserProfile(result.user);
        this.showToast("Signed in with Google!", "success");
      } catch (popupErr) {
        this.showToast(popupErr.message, "error");
        throw popupErr;
      }
    }
  }

  // Email & Password Sign Up
  async signUpWithEmail(name, email, password) {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name });
      await this.syncUserProfile(cred.user);
      this.showToast("Account created successfully! Welcome to RamroSewa.", "success");
      return cred.user;
    } catch (err) {
      this.showToast(err.message, "error");
      throw err;
    }
  }

  // Email & Password Sign In
  async signInWithEmail(email, password) {
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      await this.syncUserProfile(cred.user);
      this.showToast("Signed in successfully!", "success");
      return cred.user;
    } catch (err) {
      this.showToast(err.message, "error");
      throw err;
    }
  }

  // Forgot Password Reset Email
  async resetPassword(email) {
    try {
      await sendPasswordResetEmail(auth, email);
      this.showToast("Password reset link sent to your email!", "success");
    } catch (err) {
      this.showToast(err.message, "error");
      throw err;
    }
  }

  // Sign Out
  async logout() {
    try {
      await signOut(auth);
      this.showToast("Signed out. See you again!", "info");
    } catch (err) {
      this.showToast(err.message, "error");
    }
  }

  // Simple clean toast notifier
  showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.className = `ramro-toast toast-${type}`;
    toast.innerText = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add("show"), 10);
    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }
}

export const authManager = new AuthManager();