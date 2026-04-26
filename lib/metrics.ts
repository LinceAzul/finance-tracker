import { Transaction, Metrics } from "@/types";

export function calculateMetrics(transactions: Transaction[]): Metrics {
  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const freeBalance = totalIncome - totalExpenses;
  const savingsRate =
    totalIncome > 0 ? (freeBalance / totalIncome) * 100 : 0;

  return { totalIncome, totalExpenses, freeBalance, savingsRate };
}

export function groupExpensesByCategory(
  transactions: Transaction[]
): Record<string, number> {
  return transactions
    .filter((t) => t.type === "expense")
    .reduce(
      (acc, t) => {
        acc[t.category_id] = (acc[t.category_id] ?? 0) + t.amount;
        return acc;
      },
      {} as Record<string, number>
    );
}

export function groupByMonth(
  transactions: Transaction[]
): Record<string, { income: number; expenses: number }> {
  return transactions.reduce(
    (acc, t) => {
      const month = t.date.substring(0, 7);
      if (!acc[month]) acc[month] = { income: 0, expenses: 0 };
      if (t.type === "income") acc[month].income += t.amount;
      else acc[month].expenses += t.amount;
      return acc;
    },
    {} as Record<string, { income: number; expenses: number }>
  );
}
