import { createClient } from "@/lib/supabase/server";
import { getCategories } from "@/lib/actions/categories";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { ExpenseDonutChart } from "@/components/dashboard/ExpenseDonutChart";
import { IncomeExpenseBarChart } from "@/components/dashboard/IncomeExpenseBarChart";
import { BalanceLineChart } from "@/components/dashboard/BalanceLineChart";
import { AddTransactionSheet } from "@/components/transactions/AddTransactionSheet";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { calculateMetrics, groupByMonth } from "@/lib/metrics";
import { formatCurrency } from "@/lib/utils";
import { Category, Transaction } from "@/types";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const now = new Date();
  const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    .toISOString()
    .split("T")[0];

  const sixMonthsAgo = new Date();
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  const sixMonthsAgoStr = sixMonthsAgo.toISOString().split("T")[0];

  const [{ data: currentMonthTx }, { data: allTx }, categories] =
    await Promise.all([
      supabase
        .from("transactions")
        .select("*, categories(*)")
        .eq("user_id", user!.id)
        .gte("date", monthStart)
        .lte("date", monthEnd),
      supabase
        .from("transactions")
        .select("*, categories(*)")
        .eq("user_id", user!.id)
        .gte("date", sixMonthsAgoStr)
        .order("date", { ascending: true }),
      getCategories(),
    ]);

  const metrics = calculateMetrics((currentMonthTx as Transaction[]) ?? []);
  const byMonth = groupByMonth((allTx as Transaction[]) ?? []);

  const monthlyBarData = Object.entries(byMonth).map(([month, data]) => ({
    month: new Date(month + "-02").toLocaleDateString("es-ES", {
      month: "short",
      year: "2-digit",
    }),
    income: data.income,
    expenses: data.expenses,
  }));

  const monthKeys = Object.keys(byMonth);
  const monthlyBalanceData = monthKeys.map((month, i) => ({
    month: new Date(month + "-02").toLocaleDateString("es-ES", {
      month: "short",
      year: "2-digit",
    }),
    balance: monthKeys
      .slice(0, i + 1)
      .reduce((sum, m) => sum + byMonth[m].income - byMonth[m].expenses, 0),
  }));

  const donutData = Object.values(
    ((currentMonthTx as Transaction[]) ?? [])
      .filter((t) => t.type === "expense")
      .reduce(
        (acc, t) => {
          const catId = t.category_id;
          if (!acc[catId])
            acc[catId] = { category: t.categories as Category, amount: 0 };
          acc[catId].amount += t.amount;
          return acc;
        },
        {} as Record<string, { category: Category; amount: number }>
      )
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <AddTransactionSheet categories={categories} />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard
          title="Ingresos del mes"
          value={formatCurrency(metrics.totalIncome)}
          trend="positive"
        />
        <MetricCard
          title="Gastos del mes"
          value={formatCurrency(metrics.totalExpenses)}
          trend="negative"
        />
        <MetricCard
          title="Balance libre"
          value={formatCurrency(metrics.freeBalance)}
          trend={metrics.freeBalance >= 0 ? "positive" : "negative"}
        />
        <MetricCard
          title="Tasa de ahorro"
          value={`${metrics.savingsRate.toFixed(1)}%`}
          subtitle="del ingreso total"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">
              Distribución de gastos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ExpenseDonutChart data={donutData} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">
              Ingresos vs Gastos — últimos 6 meses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <IncomeExpenseBarChart data={monthlyBarData} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">
            Evolución del balance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <BalanceLineChart data={monthlyBalanceData} />
        </CardContent>
      </Card>
    </div>
  );
}
