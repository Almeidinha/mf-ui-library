import type {
  DataTableDataSourceCache,
  DataTableGetRowsParams,
  DataTableGetRowsResponse,
} from "./types";

export const DEFAULT_DATA_TABLE_DATA_SOURCE_CACHE_MAX_ENTRIES = 100;

export const DEFAULT_DATA_TABLE_DATA_SOURCE_CACHE_TTL = 5 * 60 * 1000;

type CacheEntry<T extends Record<string, unknown>> = {
  value: DataTableGetRowsResponse<T>;
  expiresAt: number;
};

function getExpiresAt(ttl: number) {
  return Number.isFinite(ttl) ? Date.now() + ttl : Number.POSITIVE_INFINITY;
}

export function serializeDataTableGetRowsParams(
  params: DataTableGetRowsParams,
) {
  const { signal: _signal, ...cacheableParams } = params;
  return JSON.stringify(cacheableParams);
}

export function createDataTableDataSourceCache<
  T extends Record<string, unknown>,
>(options?: {
  ttl?: number;
  maxEntries?: number;
}): DataTableDataSourceCache<T> {
  const ttl = options?.ttl ?? DEFAULT_DATA_TABLE_DATA_SOURCE_CACHE_TTL;
  const maxEntries =
    options?.maxEntries ?? DEFAULT_DATA_TABLE_DATA_SOURCE_CACHE_MAX_ENTRIES;
  if (!Number.isInteger(maxEntries) || maxEntries < 0) {
    throw new RangeError("maxEntries must be a non-negative integer");
  }
  const entries = new Map<string, CacheEntry<T>>();
  const remove = (key: string) => {
    entries.delete(key);
    cacheOwners.get(cache)?.delete(key);
  };
  const prune = () => {
    const now = Date.now();
    entries.forEach((entry, key) => {
      if (entry.expiresAt <= now) {
        remove(key);
      }
    });
  };

  const cache: DataTableDataSourceCache<T> = {
    get(params) {
      prune();
      const key = serializeDataTableGetRowsParams(params);
      const entry = entries.get(key);

      if (!entry) {
        return undefined;
      }

      // Refresh insertion order on reads for least-recently-used eviction.
      entries.delete(key);
      entries.set(key, entry);
      return entry.value;
    },
    set(params, value) {
      prune();
      if (maxEntries === 0) {
        return;
      }
      const key = serializeDataTableGetRowsParams(params);
      remove(key);
      entries.set(key, { value, expiresAt: getExpiresAt(ttl) });
      while (entries.size > maxEntries) {
        const oldest = entries.keys().next().value;
        if (oldest !== undefined) {
          remove(oldest);
        }
      }
    },
    clear() {
      entries.clear();
      cacheOwners.get(cache)?.clear();
    },
  };
  return cache;
}

// Custom caches may be shared and need not implement clear(). Track query
// ownership separately so changing sources never reads another source's rows.
const cacheOwners = new WeakMap<object, Map<string, object>>();

export function scopeDataTableDataSourceCache<
  T extends Record<string, unknown>,
>(
  cache: DataTableDataSourceCache<T>,
  dataSource: object,
): DataTableDataSourceCache<T> {
  let owners = cacheOwners.get(cache);
  if (!owners) {
    owners = new Map();
    cacheOwners.set(cache, owners);
  }
  const queryOwners = owners;
  return {
    get(params) {
      const key = serializeDataTableGetRowsParams(params);
      const owner = queryOwners.get(key);
      if (owner && owner !== dataSource) {
        return undefined;
      }
      const response = cache.get(params);
      if (response) {
        queryOwners.set(key, dataSource);
      }
      return response;
    },
    set(params, value) {
      cache.set(params, value);
      const key = serializeDataTableGetRowsParams(params);
      if (cache.get(params)) {
        queryOwners.set(key, dataSource);
      } else {
        queryOwners.delete(key);
      }
    },
    clear() {
      cache.clear?.();
      queryOwners.clear();
    },
  };
}
