// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider} from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
   authDomain: "cortex-162e9.firebaseapp.com",
  projectId: "cortex-162e9",
  storageBucket: "cortex-162e9.firebasestorage.app",
  messagingSenderId: "858799291237",
  appId: "1:858799291237:web:23c6cd28b3852c7a337f8c"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig)
export const auth=getAuth(app)
export const googleProvider=new GoogleAuthProvider()