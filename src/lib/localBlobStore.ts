// Lightweight IndexedDB blob store for offline/local preview before Supabase Storage is configured.
// Keeps localStorage clean (no base64 strings stored in JSON state).

const DB_NAME = 'chondro_runner_blobs';
const STORE_NAME = 'files';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

const objectUrlCache = new Map<string, string>();

export async function saveLocalBlob(pathKey: string, file: Blob): Promise<string> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(file, pathKey);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  const existing = objectUrlCache.get(pathKey);
  if (existing) URL.revokeObjectURL(existing);
  const url = URL.createObjectURL(file);
  objectUrlCache.set(pathKey, url);
  return url;
}

export async function resolveLocalBlobUrl(pathKey: string): Promise<string | null> {
  if (!pathKey.startsWith('local-blob://')) return pathKey;
  const cached = objectUrlCache.get(pathKey);
  if (cached) return cached;

  try {
    const db = await openDb();
    const blob = await new Promise<Blob | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(pathKey);
      req.onsuccess = () => resolve(req.result as Blob | undefined);
      req.onerror = () => reject(req.error);
    });
    if (!blob) return null;
    const url = URL.createObjectURL(blob);
    objectUrlCache.set(pathKey, url);
    return url;
  } catch {
    return null;
  }
}

export async function deleteLocalBlob(pathKey: string): Promise<void> {
  const existing = objectUrlCache.get(pathKey);
  if (existing) {
    URL.revokeObjectURL(existing);
    objectUrlCache.delete(pathKey);
  }
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(pathKey);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore cleanup failures
  }
}
