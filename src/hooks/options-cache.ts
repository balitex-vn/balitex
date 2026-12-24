const cache = new Map<string, Promise<Record<string, unknown>[]>>();

export function optionsCacheKey(path: string, query?: Record<string, unknown>) {
  return `${path}:${JSON.stringify(query ?? {})}`;
}

export function invalidateOptionsCache(pathPrefix?: string) {
  if (!pathPrefix) {
    cache.clear();
    return;
  }
  const prefix = `${pathPrefix}:`;
  for (const key of cache.keys()) {
    if (key === pathPrefix || key.startsWith(prefix)) cache.delete(key);
  }
}

export function peekOptionsCache(key: string) {
  return cache.get(key);
}

export function setOptionsCache(key: string, promise: Promise<Record<string, unknown>[]>) {
  cache.set(key, promise);
}

export function dropOptionsCache(key: string) {
  cache.delete(key);
}