/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Simple asynchronous Key-Value store based on browser IndexedDB used for HAMLOG
 * with fully transparent, error-free fallback to localStorage and in-memory storage.
 */

const DB_NAME = "hamlog_db";
const STORE_NAME = "kv_store";
const DB_VERSION = 1;

// In-memory fallback cache to persist state for the current session at least
const memoryStore: Record<string, any> = {};

// Safe helper for localStorage (handles security exceptions in restricted iframes or private tabs)
function safeLocalStorageGet<T>(key: string, defaultValue: T): T {
  try {
    if (typeof localStorage !== "undefined") {
      const item = localStorage.getItem(key);
      if (item !== null) {
        return JSON.parse(item) as T;
      }
    }
  } catch (e) {
    // Handle localStorage read restrictions silently
  }
  return defaultValue;
}

function safeLocalStorageSet<T>(key: string, value: T): void {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(key, JSON.stringify(value));
    }
  } catch (e) {
    // Handle localStorage write restrictions silently
  }
}

function safeLocalStorageRemove(key: string): void {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem(key);
    }
  } catch (e) {
    // Handle localStorage deletion restrictions silently
  }
}

let dbPromise: Promise<IDBDatabase | null> | null = null;
let isIndexedDBSupportedAndAllowed = true;

/**
 * Open or retrieve the IndexedDB database instance.
 * Returns null if IndexedDB is blocked, forbidden or throws permissions issues.
 */
export function getDB(): Promise<IDBDatabase | null> {
  if (!isIndexedDBSupportedAndAllowed) {
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    if (typeof indexedDB === "undefined") {
      isIndexedDBSupportedAndAllowed = false;
      resolve(null);
      return;
    }

    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        try {
          const db = request.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME, { keyPath: "key" });
          }
        } catch (err) {
          console.warn("IndexedDB onupgradeneeded failed:", err);
        }
      };

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = (event) => {
        // Prevent default browser prompt error to stop console bubbling if possible
        if (event && typeof event.preventDefault === "function") {
          event.preventDefault();
        }
        isIndexedDBSupportedAndAllowed = false;
        resolve(null);
      };
    } catch (err) {
      isIndexedDBSupportedAndAllowed = false;
      resolve(null);
    }
  });

  return dbPromise;
}

export async function getItem<T>(key: string, defaultValue: T): Promise<T> {
  // Return from current session's memory store if already loaded/written
  if (key in memoryStore) {
    return memoryStore[key] as T;
  }

  try {
    const db = await getDB();
    if (!db) {
      const localVal = safeLocalStorageGet(key, defaultValue);
      memoryStore[key] = localVal;
      return localVal;
    }

    return new Promise((resolve) => {
      try {
        const transaction = db.transaction(STORE_NAME, "readonly");
        const store = transaction.objectStore(STORE_NAME);
        const request = store.get(key);

        request.onsuccess = () => {
          if (request.result) {
            const val = request.result.value as T;
            memoryStore[key] = val;
            resolve(val);
          } else {
            const localVal = safeLocalStorageGet(key, defaultValue);
            memoryStore[key] = localVal;
            resolve(localVal);
          }
        };

        request.onerror = (event) => {
          if (event && typeof event.preventDefault === "function") {
            event.preventDefault();
          }
          const localVal = safeLocalStorageGet(key, defaultValue);
          memoryStore[key] = localVal;
          resolve(localVal);
        };
      } catch (err) {
        const localVal = safeLocalStorageGet(key, defaultValue);
        memoryStore[key] = localVal;
        resolve(localVal);
      }
    });
  } catch (err) {
    const localVal = safeLocalStorageGet(key, defaultValue);
    memoryStore[key] = localVal;
    return localVal;
  }
}

export async function setItem<T>(key: string, value: T): Promise<void> {
  // 1. Keep session memory cache up to date
  memoryStore[key] = value;

  // 2. Keep localStorage up to date
  safeLocalStorageSet(key, value);

  // 3. Keep IndexedDB up to date if accessible
  try {
    const db = await getDB();
    if (!db) return;

    return new Promise((resolve) => {
      try {
        const transaction = db.transaction(STORE_NAME, "readwrite");
        const store = transaction.objectStore(STORE_NAME);
        const request = store.put({ key, value });

        request.onsuccess = () => {
          resolve();
        };

        request.onerror = (event) => {
          if (event && typeof event.preventDefault === "function") {
            event.preventDefault();
          }
          resolve();
        };
      } catch (err) {
        resolve();
      }
    });
  } catch (err) {
    // Silently resolve since memory and memory/localStorage are already updated
  }
}

export async function removeItem(key: string): Promise<void> {
  // 1. Keep session memory cache up to date
  delete memoryStore[key];

  // 2. Keep localStorage up to date
  safeLocalStorageRemove(key);

  // 3. Keep IndexedDB up to date if accessible
  try {
    const db = await getDB();
    if (!db) return;

    return new Promise((resolve) => {
      try {
        const transaction = db.transaction(STORE_NAME, "readwrite");
        const store = transaction.objectStore(STORE_NAME);
        const request = store.delete(key);

        request.onsuccess = () => {
          resolve();
        };

        request.onerror = (event) => {
          if (event && typeof event.preventDefault === "function") {
            event.preventDefault();
          }
          resolve();
        };
      } catch (err) {
        resolve();
      }
    });
  } catch (err) {
    // Silently handle
  }
}

/**
 * Request Persistent Storage (Storan Tegar)
 */
export async function requestPersistentStorage(): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.storage && navigator.storage.persist) {
    try {
      const alreadyPersisted = await navigator.storage.persisted();
      if (alreadyPersisted) {
        return true;
      }
      const granted = await navigator.storage.persist();
      return granted;
    } catch (e) {
      return false;
    }
  }
  return false;
}
