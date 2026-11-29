// The tip splitter page: bill, tip (15, 18, 20 or custom) and people, and the share below.
import { loadSettings, saveSettings } from "../settings";
import { TIP_PRESETS, split } from "../split";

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

  let saveTimer: ReturnType<typeof setTimeout> | undefined;
  const refresh = () => {
    for (const b of buttons) b.setAttribute("aria-pressed", String(b.dataset.tip === tipChoice));
    custom.hidden = tipChoice !== "custom";
    const tip = tipChoice === "custom" ? custom.value : tipChoice;
    const r = split({ bill: bill.value, tip, people: people.value });
    result.textContent = r.ok ? `Each person pays ${r.share}` : bill.value === "" ? "" : r.message;
    result.dataset.state = r.ok ? "share" : "problem";
    clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      const ok = await saveSettings({
        tip: tipChoice === "custom" ? `c:${custom.value}` : tipChoice,
        people: people.value,
      });
      note.textContent = ok ? "Your choice is saved." : "";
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

  const saved = await loadSettings();
  if (saved) {
    people.value = saved.people;
    if (saved.tip.startsWith("c:")) {
      tipChoice = "custom";
      custom.value = saved.tip.slice(2);
    } else if (choices.includes(saved.tip)) tipChoice = saved.tip;
  } else if (!document.getElementById("session-bar")) root.append(signIn);
  refresh();
  note.textContent = "";
}
