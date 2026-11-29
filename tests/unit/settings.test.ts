import { afterEach, describe, expect, it } from "vitest";
import { nullPlatform, setPlatform } from "../../src/platform";
import { fakePlatform } from "../../src/platform/fake";
import { fakeUser } from "../../src/platform/capabilities/user";
import { loadSettings, saveSettings } from "../../src/settings";

afterEach(() => setPlatform(nullPlatform));

describe("saved settings", () => {
  it("saves and restores the last tip and group size for a person", async () => {
    setPlatform(fakePlatform());
    expect(await loadSettings()).toEqual({ state: "empty" });
    expect(await saveSettings({ tip: "18", people: "4" })).toBe(true);
    expect(await loadSettings()).toEqual({ state: "saved", settings: { tip: "18", people: "4" } });
  });

  it("keeps each person's settings apart", async () => {
    const base = fakePlatform();
    setPlatform({ ...base, user: fakeUser("a") });
    await saveSettings({ tip: "20", people: "6" });
    setPlatform({ ...base, user: fakeUser("b") });
    expect(await loadSettings()).toEqual({ state: "empty" });
    setPlatform({ ...base, user: fakeUser("a") });
    expect(await loadSettings()).toEqual({ state: "saved", settings: { tip: "20", people: "6" } });
  });

  it("does nothing, without failing, when nobody is signed in or there is no host", async () => {
    setPlatform(fakePlatform({ user: fakeUser(null) }));
    expect(await saveSettings({ tip: "18", people: "2" })).toBe(false);
    expect(await loadSettings()).toEqual({ state: "unavailable" });
    setPlatform(nullPlatform);
    expect(await saveSettings({ tip: "18", people: "2" })).toBe(false);
    expect(await loadSettings()).toEqual({ state: "unavailable" });
  });

  it("reports a failed load, and a failed load is not the same as nothing saved", async () => {
    const base = fakePlatform();
    const broken = {
      ...base,
      db: async () => ({
        ...(await base.db())!,
        doc: () => ({
          get: async () => {
            throw new Error("server error");
          },
        }),
      }),
    } as unknown as typeof base;
    setPlatform(broken);
    expect(await loadSettings()).toEqual({ state: "failed" });
  });
});
