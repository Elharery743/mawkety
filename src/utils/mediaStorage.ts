const DB_NAME = 'mawaqeeti_media_db';
const STORE_NAME = 'adhan_files';
const DB_VERSION = 1;

export type MediaSlotKey = 'regular' | 'fajr';

interface StoredMediaRecord {
  key: MediaSlotKey;
  blob: Blob;
  fileName: string;
  mimeType: string;
  updatedAt: number;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveAdhanMediaBlob(
  key: MediaSlotKey,
  file: File
): Promise<{ fileName: string; mimeType: string }> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const record: StoredMediaRecord = {
      key,
      blob: file,
      fileName: file.name,
      mimeType: file.type || 'audio/mpeg',
      updatedAt: Date.now(),
    };
    store.put(record);
    tx.oncomplete = () => {
      db.close();
      resolve({ fileName: record.fileName, mimeType: record.mimeType });
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function loadAdhanMediaBlob(
  key: MediaSlotKey
): Promise<{ blob: Blob; fileName: string; mimeType: string } | null> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => {
        db.close();
        const rec = req.result as StoredMediaRecord | undefined;
        if (!rec) {
          resolve(null);
        } else {
          resolve({ blob: rec.blob, fileName: rec.fileName, mimeType: rec.mimeType });
        }
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
  } catch {
    return null;
  }
}

export async function deleteAdhanMediaBlob(key: MediaSlotKey): Promise<void> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.delete(key);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    // Ignore storage cleanup errors
  }
}
