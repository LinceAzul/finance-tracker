import { formatCurrency, formatDate, getLastNMonths } from "@/lib/utils";

describe("formatCurrency", () => {
  it("formats a positive integer in euros", () => {
    const result = formatCurrency(1975);
    expect(result).toMatch(/1.?975/);
    expect(result).toContain("€");
  });

  it("formats zero", () => {
    const result = formatCurrency(0);
    expect(result).toContain("0");
    expect(result).toContain("€");
  });

  it("formats a decimal amount", () => {
    const result = formatCurrency(42.5);
    expect(result).toContain("42");
    expect(result).toContain("€");
  });
});

describe("formatDate", () => {
  it("formats a YYYY-MM-DD string to Spanish locale", () => {
    const result = formatDate("2026-04-01");
    expect(result).toMatch(/abr|Apr/i);
    expect(result).toContain("2026");
  });
});

describe("getLastNMonths", () => {
  it("returns n entries", () => {
    expect(getLastNMonths(6)).toHaveLength(6);
  });

  it("each entry has value in YYYY-MM format", () => {
    const months = getLastNMonths(3);
    months.forEach((m) => {
      expect(m.value).toMatch(/^\d{4}-\d{2}$/);
    });
  });

  it("each entry has a non-empty label", () => {
    const months = getLastNMonths(3);
    months.forEach((m) => {
      expect(m.label.length).toBeGreaterThan(0);
    });
  });
});
