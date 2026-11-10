import Storage from 'expo-sqlite/kv-store';

// On-device key-value storage (SQLite-backed). See storage.web.ts for the web version.
export function readJSON<T>(key: string, fallback: T): T {
  const raw = Storage.getItemSync(key);
  if (raw == null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown) {
  if (value === null || value === undefined) {
    Storage.removeItemSync(key);
  } else {
    Storage.setItemSync(key, JSON.stringify(value));
  }
}
