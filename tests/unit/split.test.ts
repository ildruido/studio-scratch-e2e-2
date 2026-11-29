import { describe, expect, it } from "vitest";
import {
  formatCents,
  parseCents,
  parsePeople,
  parsePercent,
  shareCents,
  split,
} from "../../src/split";

describe("share maths", () => {
  it("100.00 + 20% over 3 people is 40.00 each", () => {
    expect(split({ bill: "100.00", tip: "20", people: "3" })).toEqual({
      ok: true,
      share: "40.00",
      total: "120.00",
    });
  });

  it("rounds up to the cent so shares never add up to less than the total", () => {
    // 115.00 / 3 = 38.333...: 38.34 each, 115.02 together.
    expect(split({ bill: "100", tip: "15", people: "3" })).toEqual({
      ok: true,
      share: "38.34",
      total: "115.02",
    });
  });

  it("never comes out short, for many bills, tips and groups", () => {
    for (let bill = 1; bill <= 20000; bill += 137)
      for (const tip of [0, 1500, 1800, 2000, 1250, 3333])
        for (let people = 1; people <= 12; people++) {
          const share = shareCents(bill, tip, people);
          expect(share * people).toBeGreaterThanOrEqual((bill * (10000 + tip)) / 10000);
          expect((share - 1) * people).toBeLessThan((bill * (10000 + tip)) / 10000);
        }
  });

  it("one person pays the whole bill plus tip", () => {
    expect(split({ bill: "84.50", tip: "18", people: "1" })).toMatchObject({ share: "99.71" });
  });

  it("accepts a custom percentage with decimals", () => {
    expect(split({ bill: "80", tip: "12.5", people: "2" })).toMatchObject({ share: "45.00" });
  });
});

describe("input checks", () => {
  it("rejects an empty, negative or non-numeric bill", () => {
    for (const bill of ["", "-5", "abc", "1e3", "12.345"]) {
      expect(parseCents(bill)).toBeNull();
      expect(split({ bill, tip: "18", people: "2" }).ok).toBe(false);
    }
  });

  it("rejects an empty, negative or non-numeric custom percentage", () => {
    for (const tip of ["", "-10", "ten", "1001"]) expect(parsePercent(tip)).toBeNull();
    expect(split({ bill: "50", tip: "", people: "2" }).ok).toBe(false);
  });

  it("people must be a whole number from 1", () => {
    for (const p of ["", "0", "-1", "2.5", "two", "101"]) expect(parsePeople(p)).toBeNull();
    expect(parsePeople("1")).toBe(1);
    expect(split({ bill: "50", tip: "18", people: "0" }).ok).toBe(false);
  });

  it("formats cents", () => {
    expect(formatCents(5)).toBe("0.05");
    expect(formatCents(3834)).toBe("38.34");
  });
});
