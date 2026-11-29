import { createWebPlatform, onSignedOut } from "../web";
import type { PlatformAdapter } from "../types";

const adapter: PlatformAdapter = {
  target: "web",
  create: () => createWebPlatform(),
  // The server says who can get in (SIGN_IN_MODE). Signed in, the session bar goes next to the
  // version line (#version in index.html). Signed out, the page still loads (see below).
  async boot() {
    const { signInMode } = await import("../../web/auth");
    const mode = await signInMode();
    if (mode === "none") {
      // Nobody can sign in, so a refused call must not reload the page to a sign-in screen.
      onSignedOut(() => undefined);
      return;
    }
    const { mountSessionBar, requireSignIn } = await import("../../web/auth-screen");
    const { currentSession } = await import("../../web/auth");
    // The calculator never waits for sign-in: it works signed out, and only remembering the last
    // choice needs an account. "Sign in to remember my choice" goes to the sign-in screen
    // (#/signin); a refused call while signed out must not bounce the page there by itself.
    const session = await currentSession();
    if (session) mountSessionBar(session, document.getElementById("version") as HTMLElement);
    else {
      onSignedOut(() => undefined);
      if (location.hash === "#/signin" || location.hash.startsWith("#/invite/"))
        await requireSignIn(mode);
    }
  },
};
export default adapter;
