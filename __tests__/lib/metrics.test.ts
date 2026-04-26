import {
  calculateMetrics,
  groupExpensesByCategory,
  groupByMonth,
} from "@/lib/metrics";
import { Transaction } from "@/types";

const mockTransactions: Transaction[] = [
  {
    id: "1",
    user_id: "u1",
    type: "income",
    category_id: "cat-otros",
    amount: 1975,
    date: "2026-04-01",
    note: "Salario",
    created_at: "",
  },
  {
    id: "2",
    user_id: "u1",
    type: "expense",
    category_id: "cat-alquiler",
    amount: 600,
    date: "2026-04-05",
    note: null,
    created_at: "",
  },
  {
    id: "3",
    user_id: "u1",
    type: "expense",
    category_id: "cat-comida",
    amount: 275,
    date: "2026-04-10",
    note: null,
    created_at: "",
  },
  {
    id: "4",
    user_id: "u1",
    type: "income",
    category_id: "cat-otros",
    amount: 500,
    date: "2026-03-01",
    note: "Extra",
    created_at: "",
  },
  {
    id: "5",
    user_id: "u1",
    type: "expense",
    category_id: "cat-alquiler",
    amount: 600,
    date: "2026-03-05",
    note: null,
    created_at: "",
  },
];

const aprilTx = mockTransactions.filter((t) => t.date.startsWith("2026-04"));

describe("calculateMetrics", () => {
  it("calculates total income", () => {
    expect(calculateMetrics(aprilTx).totalIncome).toBe(1975);
  });

  it("calculates total expenses", () => {
    expect(calculateMetrics(aprilTx).totalExpenses).toBe(875);
  });

  it("calculates free balance", () => {
    expect(calculateMetrics(aprilTx).freeBalance).toBe(1100);
  });

  it("calculates savings rate as percentage of income", () => {
    const rate = calculateMetrics(aprilTx).savingsRate;
    expect(rate).toBeCloseTo(55.7, 0);
  });

  it("returns 0 savings rate when there is no income", () => {
    expect(calculateMetrics([mockTransactions[1]]).savingsRate).toBe(0);
  });

  it("returns zeros for empty array", () => {
    const m = calculateMetrics([]);
    expect(m.totalIncome).toBe(0);
    expect(m.totalExpenses).toBe(0);
    expect(m.freeBalance).toBe(0);
    expect(m.savingsRate).toBe(0);
  });
});

describe("groupExpensesByCategory", () => {
  it("sums expense amounts by category_id", () => {
    const result = groupExpensesByCategory(mockTransactions);
    expect(result["cat-alquiler"]).toBe(1200);
    expect(result["cat-comida"]).toBe(275);
  });

  it("does not include income entries", () => {
    const result = groupExpensesByCategory(mockTransactions);
    expect(result["cat-otros"]).toBeUndefined();
  });
});

describe("groupByMonth", () => {
  it("groups income and expenses by YYYY-MM key", () => {
    const result = groupByMonth(mockTransactions);
    expect(result["2026-04"].income).toBe(1975);
    expect(result["2026-04"].expenses).toBe(875);
    expect(result["2026-03"].income).toBe(500);
    expect(result["2026-03"].expenses).toBe(600);
  });
});
