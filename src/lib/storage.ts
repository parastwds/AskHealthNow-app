import { File, Paths } from "expo-file-system";

// Small JSON documents kept on the device (chat history, medicine list).
const fileFor = (key: string) => new File(Paths.document, `${key}.json`);

export async function readJson<T>(key: string): Promise<T | null> {
  try {
    const file = fileFor(key);
    if (!file.exists) return null;
    return JSON.parse(await file.text()) as T;
  } catch {
    return null;
  }
}

export async function writeJson(key: string, value: unknown): Promise<void> {
  const file = fileFor(key);
  if (!file.exists) file.create();
  await file.write(JSON.stringify(value));
}
