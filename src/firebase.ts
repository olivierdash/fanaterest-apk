import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {

    apiKey: "AIzaSyCUNIDgl7GHOTUvNCNJpcj3mYGz49MDhHk",

    authDomain: "fanaterest.firebaseapp.com",

    projectId: "fanaterest",

    storageBucket: "fanaterest.firebasestorage.app",

    messagingSenderId: "918111900040",

    appId: "1:918111900040:web:543f8b2bf12dc1c6822a3d",

    measurementId: "..."

};


const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);