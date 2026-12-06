import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Vercel Preview builds must set VITE_APP_ENV=preview and use isolated Firebase credentials.
const isPreview = import.meta.env.VITE_APP_ENV === "preview";

const previewConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const productionConfig = {
  apiKey: "AIzaSyDvv0Yu7pq7iNeh1tzoLKU_VAvoFJQMdbc",
  authDomain: "digital-learning-ethiopia.firebaseapp.com",
  projectId: "digital-learning-ethiopia",
  storageBucket: "digital-learning-ethiopia.firebasestorage.app",
  messagingSenderId: "612599786614",
  appId: "1:612599786614:web:619588070d10e5ef334357"
};

// Never let a Preview build silently connect to Production Firebase.
if (isPreview) {
  const missing = Object.entries(previewConfig)
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length) {
    throw new Error(
      "Preview is safely blocked: configure the isolated Firebase Preview project variables in Vercel."
    );
  }
}

const firebaseConfig = isPreview ? previewConfig : productionConfig;

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
