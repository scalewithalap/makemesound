// generic cache factory — one function, all resources
const PREFIX = "mms_cache_";

interface Cache<T> {
  get: () => T | null;
  set: (data: T) => void;
  invalidate: () => void;
}

const memoryStore = new Map<string, unknown>();

export function createCache<T>(key: string): Cache<T> {
  const storageKey = PREFIX + key;

  return {
    get() {
      const mem = memoryStore.get(storageKey);
      if (mem !== undefined) return mem as T;

      if (typeof window !== "undefined") {
        try {
          const stored = sessionStorage.getItem(storageKey);
          if (stored) {
            const parsed = JSON.parse(stored) as T;
            memoryStore.set(storageKey, parsed);
            return parsed;
          }
        } catch {
          // ignore
        }
      }
      return null;
    },

    set(data: T) {
      memoryStore.set(storageKey, data);
      if (typeof window !== "undefined") {
        try {
          sessionStorage.setItem(storageKey, JSON.stringify(data));
        } catch {
          // quota exceeded — memory cache still works
        }
      }
    },

    invalidate() {
      memoryStore.delete(storageKey);
      if (typeof window !== "undefined") {
        try {
          sessionStorage.removeItem(storageKey);
        } catch {
          // ignore
        }
      }
    },
  };
}
