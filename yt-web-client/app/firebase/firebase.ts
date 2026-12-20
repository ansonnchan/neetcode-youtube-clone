import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { 
    getAuth, 
    signInWithPopup, 
    GoogleAuthProvider,
    onAuthStateChanged,
    User
 } from "firebase/auth";
import { getFunctions } from "firebase/functions";

const firebaseConfig = {
  apiKey: "AIzaSyCO1PUhbv9Tt2yb7lcnuTvHNYX030XxTqA",
  authDomain: "neetcode--clone.firebaseapp.com",
  projectId: "neetcode--clone",
  appId: "1:503678005687:web:ea02cf9db7980308e5b832",
  measurementId: "G-N79ZM4CBF8"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
// const analytics = getAnalytics(app);

const auth = getAuth(app)
export const functions = getFunctions();

/**
 * Signs the user in with a Google popup
 * @returns A prmise that resolves with the user's credentials
 */
export function signInWithGoogle() {
    return signInWithPopup(auth, new GoogleAuthProvider()) // actually, using firebase, we can do it with different providers like GitHub, Facebook etc. 
}

/**
 * Signs the user out
 * @returns A promise that resolves when the user is signed out
 */
export function signOut() {
    return auth.signOut()
} 

/**
 * Trigger a callback whenever the user's authentication state changes
 * @param callback A function that takes a User object or null
 * @returns A function that unsubscribes from the auth state changes
 */
export function onAuthStateChangedListener(callback: (user: User | null) => void) {
    return onAuthStateChanged(auth, callback)
}
