import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, onSnapshot } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

let db = null;
export const isCloudConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

if (isCloudConfigured) {
  try {
    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);
  } catch (err) {
    console.warn('Firebase init skipped:', err);
  }
}

export function subscribeLibraryState(workspaceId, onData) {
  if (!db) return () => {};
  const ref = doc(db, 'loominook_libraries', workspaceId || 'default');
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        onData(snap.data());
      }
    },
    (err) => console.warn('Cloud sync listener error:', err)
  );
}

export async function saveLibraryState(workspaceId, payload) {
  if (!db) return false;
  const ref = doc(db, 'loominook_libraries', workspaceId || 'default');
  await setDoc(ref, { ...payload, updatedAt: Date.now() }, { merge: true });
  return true;
}
