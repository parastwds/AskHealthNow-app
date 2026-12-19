export async function readJson<T>(key: string): Promise<T | null> {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function writeJson(key: string, value: unknown): Promise<void> {
  globalThis.localStorage?.setItem(key, JSON.stringify(value));
}
