import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAIG4f1o3J0786xOKZU6ytOzsocbCsXb-g",
  authDomain: "myfirstproject-dc19d.firebaseapp.com",
  projectId: "myfirstproject-dc19d",
  storageBucket: "myfirstproject-dc19d.firebasestorage.app",
  messagingSenderId: "28730944038",
  appId: "1:28730944038:web:c70b3175329295ccfa54e7",
  measurementId: "G-TVK81FK5XM",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const firestore = getFirestore(app);

export default app;
