import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCuup6lk-6NadV9SadOxWbOMZRgRC53AR4",
  authDomain: "torneo-tenis-819e9.firebaseapp.com",
  projectId: "torneo-tenis-819e9",
  storageBucket: "torneo-tenis-819e9.firebasestorage.app",
  messagingSenderId: "569078351213",
  appId: "1:569078351213:web:c08f8fd5cec9afa0998664"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);