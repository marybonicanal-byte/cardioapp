// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import {getAuth} from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBCBK4yd9_f5WQVMPcdios7rOUGPlhMkg8",
  authDomain: "cardiologia-digital.firebaseapp.com",
  projectId: "cardiologia-digital",
  storageBucket: "cardiologia-digital.firebasestorage.app",
  messagingSenderId: "937311027795",
  appId: "1:937311027795:web:9cbca905a7315a3f2f7ca6"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);