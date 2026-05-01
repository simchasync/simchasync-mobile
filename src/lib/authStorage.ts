import { Platform } from 'react-native';

type StorageLike = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
};

/**
 * In-memory fallback when AsyncStorage's native module is unavailable
 * (avoids crashing; session won't persist until storage works).
 */
function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: async (key) => (map.has(key) ? map.get(key)! : null),
    setItem: async (key, value) => {
      map.set(key, value);
    },
    removeItem: async (key) => {
      map.delete(key);
    },
  };
}

const webStorage: StorageLike = {
  getItem: async (key) => {
    try {
      if (typeof localStorage === 'undefined') return null;
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: async (key, value) => {
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem(key, value);
    } catch {
      /* ignore */
    }
  },
  removeItem: async (key) => {
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  },
};

function createNativeStorageWithFallback(): StorageLike {
  const memory = createMemoryStorage();
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const AS = require('@react-native-async-storage/async-storage')
    .default as StorageLike;
  let preferMemory = false;

  const run = async <T>(
    op: () => Promise<T>,
    mem: () => Promise<T>
  ): Promise<T> => {
    if (preferMemory) return mem();
    try {
      return await op();
    } catch (e) {
      console.warn(
        '[authStorage] AsyncStorage failed; using in-memory session (not persisted).',
        e
      );
      preferMemory = true;
      return mem();
    }
  };

  return {
    getItem: (key) => run(() => AS.getItem(key), () => memory.getItem(key)),
    setItem: (key, value) => run(() => AS.setItem(key, value), () => memory.setItem(key, value)),
    removeItem: (key) => run(() => AS.removeItem(key), () => memory.removeItem(key)),
  };
}

/**
 * Supabase auth storage: on web, use `localStorage` (never import AsyncStorage —
 * avoids "Native module is null, cannot access legacy storage" with Expo web).
 * On iOS/Android, use AsyncStorage with in-memory fallback if native fails.
 */
export const authStorage: StorageLike =
  Platform.OS === 'web' ? webStorage : createNativeStorageWithFallback();
