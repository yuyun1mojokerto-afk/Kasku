// Tempelkan konfigurasi Firebase Anda di sini (dari console.firebase.google.com)
// Menu: Project Settings -> General -> Your apps -> Web app (</>)
const firebaseConfig = {
  apiKey: "AIzaSyAbV3-gq-OnnefS1-KRKnWvyXRgE1H3wCk",
  authDomain: "kasku-8530c.firebaseapp.com",
  projectId: "kasku-8530c",
  storageBucket: "kasku-8530c.firebasestorage.app",
  messagingSenderId: "619433874659",
  appId: "1:619433874659:web:fd64611145c1feddc3e1d6",
  measurementId: "G-CN5WZFXTK9"
};
window.isFirebaseConfigured = function () {
  const c = window.FIREBASE_CONFIG;
  return Boolean(c && c.apiKey && !c.apiKey.startsWith("GANTI_DENGAN_"));
};
