
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, push, set, onValue, remove } from 'firebase/database';
import { getStorage, ref as sRef, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { QRDocument } from '../types';

const firebaseConfig = {
  apiKey: "AIzaSyCMdkeIeIQToOSwO6zRj04rbAvZaI2A5KE",
  authDomain: "play-integrity-2adpr7x4a8xhyex.firebaseapp.com",
  databaseURL: "https://play-integrity-2adpr7x4a8xhyex-default-rtdb.firebaseio.com",
  projectId: "play-integrity-2adpr7x4a8xhyex",
  storageBucket: "play-integrity-2adpr7x4a8xhyex.firebasestorage.app",
  messagingSenderId: "520643585460",
  appId: "1:520643585460:web:5cbe22c0ddb7c8e7df3ee1"
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
export const storage = getStorage(app);
export const dbRef = ref(db, 'db_history_qr');

export const deleteDocument = async (key: string, path: string): Promise<void> => {
  try {
    if (path) {
      const storageRef = sRef(storage, path);
      await deleteObject(storageRef);
    }
    await remove(ref(db, `db_history_qr/${key}`));
  } catch (e) {
    // Fallback: try to delete from DB even if storage fails (e.g., file already gone)
    await remove(ref(db, `db_history_qr/${key}`));
    console.error("Error deleting document:", e);
  }
};
