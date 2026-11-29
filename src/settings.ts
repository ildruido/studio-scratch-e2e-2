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

/** What loading found: saved choices, nothing saved yet, nobody to save for, or a failed load. */
export type Loaded =
  | { state: "saved"; settings: Settings }
  | { state: "empty" }
  | { state: "unavailable" }
  | { state: "failed" };

/** Only "saved" and "empty" mean it is safe to save later: a failed load must never be overwritten. */
export async function loadSettings(): Promise<Loaded> {
  try {
    const [db, p] = [await getPlatform().db(), await path()];
    if (!db || !p) return { state: "unavailable" };
    const snap = await db.doc(p).get();
    const data = snap.data();
    if (!snap.exists || !data) return { state: "empty" };
    const { tip, people } = data as Record<string, unknown>;
    return typeof tip === "string" && typeof people === "string"
      ? { state: "saved", settings: { tip, people } }
      : { state: "empty" };
  } catch {
    return { state: "failed" };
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
