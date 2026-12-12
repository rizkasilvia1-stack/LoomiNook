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

/**
 * Recursively strips `undefined` values because Cloud Firestore rejects them.
 */
function stripUndefined(value) {
  if (Array.isArray(value)) {
    return value.map(stripUndefined);
  }
  if (value && typeof value === 'object') {
    const clean = {};
    for (const [k, v] of Object.entries(value)) {
      if (v !== undefined) {
        clean[k] = stripUndefined(v);
      }
    }
    return clean;
  }
  return value;
}

/**
 * Normalizes a workspace ID into a safe Firestore document ID.
 */
export function normalizeWorkspaceId(raw = '') {
  const cleaned = String(raw)
    .trim()
    .replace(/[\/\\#?\[\]]+/g, '-')
    .replace(/\s+/g, '-')
    .slice(0, 80);
  return cleaned || 'my-personal-library';
}

/**
 * Subscribes to library state and ALWAYS invokes `onSnapshotEvent({ exists, data, fromCache })`
 * on the initial snapshot so callers know when cloud hydration has completed and avoid
 * accidentally overwriting remote data with local defaults.
 */
export function subscribeLibraryState(workspaceId, onSnapshotEvent, onError) {
  if (!db) {
    onSnapshotEvent?.({ exists: false, data: null, fromCache: true });
    return () => {};
  }
  const safeId = normalizeWorkspaceId(workspaceId);
  const ref = doc(db, 'loominook_libraries', safeId);
  return onSnapshot(
    ref,
    (snap) => {
      onSnapshotEvent?.({
        exists: snap.exists(),
        data: snap.exists() ? snap.data() : null,
        fromCache: snap.metadata.fromCache,
      });
    },
    (err) => {
      console.warn('Cloud sync listener error:', err);
      onError?.(err);
    }
  );
}

export async function saveLibraryState(workspaceId, payload) {
  if (!db) return false;
  const safeId = normalizeWorkspaceId(workspaceId);
  const ref = doc(db, 'loominook_libraries', safeId);
  const cleanPayload = stripUndefined({ ...payload, updatedAt: Date.now() });
  await setDoc(ref, cleanPayload, { merge: true });
  return true;
}
