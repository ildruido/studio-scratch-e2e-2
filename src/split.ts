// The share maths. Plain functions, no DOM: money is whole cents, percentages are hundredths of a
// percent, so no floating-point rounding can ever make the shares add up to less than the total.

export const TIP_PRESETS = [15, 18, 20] as const;
export const MAX_PEOPLE = 100;

const AMOUNT = /^\d{1,8}(\.\d{1,2})?$/;
const PERCENT = /^\d{1,3}(\.\d{1,2})?$/;

/** "100" or "100.5" or "100.50" to whole cents; null when empty, negative or not a number. */
export function parseCents(text: string): number | null {
  const t = text.trim();
  if (!AMOUNT.test(t)) return null;
  const [whole = "0", frac = ""] = t.split(".");
  return Number(whole) * 100 + Number(frac.padEnd(2, "0"));
}

/** "18" or "12.5" to hundredths of a percent (1800, 1250); null when empty or not a number. */
export function parsePercent(text: string): number | null {
  const t = text.trim();
  if (!PERCENT.test(t)) return null;
  const [whole = "0", frac = ""] = t.split(".");
  const hundredths = Number(whole) * 100 + Number(frac.padEnd(2, "0"));
  return hundredths <= 100000 ? hundredths : null;
}

/** A whole number of people, 1 to MAX_PEOPLE; null otherwise. */
export function parsePeople(text: string): number | null {
  const t = text.trim();
  if (!/^\d{1,3}$/.test(t)) return null;
  const n = Number(t);
  return n >= 1 && n <= MAX_PEOPLE ? n : null;
}

/** Each person's share in cents: (bill + tip) / people, rounded UP to the cent. */
export function shareCents(billCents: number, tipHundredths: number, people: number): number {
  const numerator = billCents * (10000 + tipHundredths);
  const denominator = 10000 * people;
  return Math.floor((numerator + denominator - 1) / denominator);
}

/** 3834 to "38.34". */
export function formatCents(cents: number): string {
  return `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, "0")}`;
}

export type SplitInput = { bill: string; tip: string; people: string };
export type SplitResult =
  { ok: true; share: string; total: string } | { ok: false; message: string };

/** Validate the three fields and work out the share; `tip` is a percentage such as "18". */
export function split(input: SplitInput): SplitResult {
  const bill = parseCents(input.bill);
  if (bill === null) return { ok: false, message: "Enter the bill as a number such as 84.50." };
  const tip = parsePercent(input.tip);
  if (tip === null)
    return { ok: false, message: "Enter the tip as a percentage such as 18 (not negative)." };
  const people = parsePeople(input.people);
  if (people === null)
    return { ok: false, message: `Enter a whole number of people, 1 to ${MAX_PEOPLE}.` };
  const share = shareCents(bill, tip, people);
  return { ok: true, share: formatCents(share), total: formatCents(share * people) };
}
