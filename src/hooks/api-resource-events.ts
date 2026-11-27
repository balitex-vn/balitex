type Listener = () => void;

const listenersByPath = new Map<string, Set<Listener>>();

export function subscribeApiResource(path: string, listener: Listener) {
  let set = listenersByPath.get(path);
  if (!set) {
    set = new Set();
    listenersByPath.set(path, set);
  }
  set.add(listener);
  return () => {
    set!.delete(listener);
    if (set!.size === 0) listenersByPath.delete(path);
  };
}

export function notifyApiResourceChanged(path: string) {
  const set = listenersByPath.get(path);
  if (!set) return;
  for (const listener of set) listener();
}