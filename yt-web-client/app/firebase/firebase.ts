import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { 
    getAuth, 
    signInWithPopup, 
    GoogleAuthProvider,
    onAuthStateChanged,
    User
 } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCO1PUhbv9Tt2yb7lcnuTvHNYX030XxTqA",
  authDomain: "neetcode--clone.firebaseapp.com",
  projectId: "neetcode--clone",
  appId: "1:503678005687:web:ea02cf9db7980308e5b832",
  measurementId: "G-N79ZM4CBF8"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

getAuth(app)