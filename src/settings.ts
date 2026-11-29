// The last tip and group size, saved per person through the platform layer (the server's
// `data/users/<id>/settings` document). Without a signed-in person or a host, nothing is saved or
// restored and the calculator still works.
import { getPlatform } from "./platform";

export type Settings = { tip: string; people: string };

async function path(): Promise<string | null> {
  const user = await getPlatform().user();
  const id = user ? await user.id() : null;
  return id ? `data/users/${id}/settings` : null;
}

export async function loadSettings(): Promise<Settings | null> {
  try {
    const [db, p] = [await getPlatform().db(), await path()];
    if (!db || !p) return null;
    const snap = await db.doc(p).get();
    const data = snap.data();
    if (!snap.exists || !data) return null;
    const { tip, people } = data as Record<string, unknown>;
    return typeof tip === "string" && typeof people === "string" ? { tip, people } : null;
  } catch {
    return null;
  }
}

/** Returns true when it was saved. */
export async function saveSettings(settings: Settings): Promise<boolean> {
  try {
    const [db, p] = [await getPlatform().db(), await path()];
    if (!db || !p) return false;
    await db.doc(p).set({ ...settings });
    return true;
  } catch {
    return false;
  }
}
