import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "student-performance-moni-bed1a.firebaseapp.com",
  databaseURL: "https://student-performance-moni-bed1a-default-rtdb.firebaseio.com",
  projectId: "student-performance-moni-bed1a",
  storageBucket: "student-performance-moni-bed1a.appspot.com",
  messagingSenderId: "36408427452",
  appId: "1:36408427452:web:7e708f18e68f080324e1b9"
};

const app = initializeApp(firebaseConfig);

const db = getDatabase(app);

export { db };