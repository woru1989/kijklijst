import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

// Vervang dit blok door jouw eigen blok uit Firebase
const firebaseConfig = {
    apiKey: "AIzaSyC6LiL2pgTPENy5Rpo0RQlIkfTjGkqdhPM",
    authDomain: "kijklijst-5c66c.firebaseapp.com",
    projectId: "kijklijst-5c66c",
    storageBucket: "kijklijst-5c66c.firebasestorage.app",
    messagingSenderId: "926603108436",
    appId: "1:926603108436:web:114db52af78e32a2174dc1"
  }

export const app = initializeApp(firebaseConfig);
console.log("Firebase verbonden met:", app.options.projectId);