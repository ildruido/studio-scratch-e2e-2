// The tip splitter page: bill, tip (15, 18, 20 or custom) and people, and the share below.
import { type Settings, loadSettings, saveSettings } from "../settings";
import { TIP_PRESETS, parsePeople, parsePercent, split } from "../split";

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> = {},
  ...kids: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids);
  return node;
}

export async function mount(root: HTMLElement): Promise<void> {
  const bill = el("input", { id: "bill", inputMode: "decimal", autocomplete: "off" });
  const people = el("input", {
    id: "people",
    inputMode: "numeric",
    value: "2",
    autocomplete: "off",
  });
  const custom = el("input", { id: "custom-tip", inputMode: "decimal", autocomplete: "off" });
  custom.setAttribute("aria-label", "Custom tip percentage");
  const choices = [...TIP_PRESETS.map(String), "custom"];
  let tipChoice = "18";

  const group = el("div", { className: "tips", role: "group" });
  group.setAttribute("aria-label", "Tip");
  const buttons = choices.map((value) => {
    const b = el(
      "button",
      { type: "button", className: "tip" },
      value === "custom" ? "Custom" : `${value}%`,
    );
    b.dataset.tip = value;
    b.addEventListener("click", () => {
      tipChoice = value;
      refresh();
      if (value === "custom") custom.focus();
    });
    return b;
  });
  group.append(...buttons);

  const result = el("p", { id: "result", role: "status" });
  const note = el("p", { id: "save-note", className: "muted" });
  const signIn = el(
    "button",
    { type: "button", id: "sign-in-link", className: "link-button" },
    "Sign in to remember my choice",
  );
  signIn.addEventListener("click", () => {
    location.hash = "#/signin";
    location.reload();
  });

  // Saving starts only after a good load (saved or empty), never after a failed one, and only
  // when the tip or the people changed to a valid value.
  let canSave = false;
  let lastSent = ""; // the last choice sent to be saved (or confirmed saved); undoing is judged against it
  let plan = 0;
  let saveTimer: ReturnType<typeof setTimeout> | undefined;
  const choiceNow = (): Settings | null => {
    const tip = tipChoice === "custom" ? custom.value : tipChoice;
    if (parsePercent(tip) === null || parsePeople(people.value) === null) return null;
    return { tip: tipChoice === "custom" ? `c:${custom.value}` : tipChoice, people: people.value };
  };
  const refresh = () => {
    for (const b of buttons) b.setAttribute("aria-pressed", String(b.dataset.tip === tipChoice));
    custom.hidden = tipChoice !== "custom";
    const tip = tipChoice === "custom" ? custom.value : tipChoice;
    const r = split({ bill: bill.value, tip, people: people.value });
    result.textContent = r.ok
      ? `Each person pays ${r.share}`
      : bill.value.trim() === ""
        ? "Enter the bill to see each person's share."
        : r.message;
    result.dataset.state = r.ok ? "share" : "problem";
    const choice = choiceNow();
    plan++; // an older save finishing late must stay quiet
    clearTimeout(saveTimer); // a save planned for a value the person has since undone must not fire
    if (!canSave || !choice || JSON.stringify(choice) === lastSent) {
      if (note.textContent === "Saving…") note.textContent = "";
      return;
    }
    note.textContent = "Saving…";
    const mine = ++plan;
    saveTimer = setTimeout(async () => {
      const before = lastSent;
      lastSent = JSON.stringify(choice);
      const ok = await saveSettings(choice);
      if (!ok && lastSent === JSON.stringify(choice)) lastSent = before;
      // Only the newest plan may say how it went; an older save finishing late stays quiet.
      if (mine === plan)
        note.textContent = ok ? "Your choice is saved." : "Could not save your choice.";
    }, 300);
  };
  for (const input of [bill, people, custom]) input.addEventListener("input", refresh);

  const form = el(
    "form",
    { className: "calc" },
    el("label", {}, "Bill", bill),
    group,
    custom,
    el("label", {}, "People", people),
    result,
    note,
  );
  form.addEventListener("submit", (e) => e.preventDefault());
  root.append(form);

  const loaded = await loadSettings();
  if (loaded.state === "saved") {
    const saved = loaded.settings;
    people.value = saved.people;
    if (saved.tip.startsWith("c:")) {
      tipChoice = "custom";
      custom.value = saved.tip.slice(2);
    } else if (choices.includes(saved.tip)) tipChoice = saved.tip;
    lastSent = JSON.stringify(choiceNow());
  }
  canSave = loaded.state === "saved" || loaded.state === "empty";
  if (loaded.state === "unavailable" && !document.getElementById("session-bar"))
    root.append(signIn);
  if (loaded.state === "failed") note.textContent = "Could not load your saved choice.";
  refresh();
}
