import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { initializeFirestore, persistentLocalCache } from "firebase/firestore";
import { getAI, getGenerativeModel, GoogleAIBackend } from "firebase/ai";

const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
});

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
// كاش محلي: القائمة تفتح فوراً وتشتغل أوفلاين
export const db = initializeFirestore(app, { localCache: persistentLocalCache() });

// Firebase AI Logic: الموقع يكلّم Gemini مباشرة (من غير Cloud Functions)
const ai = getAI(app, { backend: new GoogleAIBackend() });
const MODEL: string = import.meta.env.VITE_GEMINI_MODEL || "gemini-3.5-flash-lite";

export const jsonModel = getGenerativeModel(ai, {
  model: MODEL,
  generationConfig: { responseMimeType: "application/json" },
});
export const textModel = getGenerativeModel(ai, { model: MODEL });
