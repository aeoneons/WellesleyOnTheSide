import { initializeApp } from "firebase/app";
import { getStorage } from "firebase/storage";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

export const firebaseConfig = {
  apiKey: "AIzaSyAHNiF6EVNjFnJfwR8I8JO7QoiKh-x59SY",
  authDomain: "wellesleygo-c52d1.firebaseapp.com",
  projectId: "wellesleygo-c52d1",
  storageBucket: "wellesleygo-c52d1.firebasestorage.app",
  messagingSenderId: "487654484056",
  appId: "1:487654484056:web:7e299cfb4ca6bb1695422d",
  measurementId: "G-5BXGHC1KBR"
};

const app = initializeApp(firebaseConfig);
export const storage = getStorage(app);
export const db = getFirestore(app);
export const auth = getAuth(app);