import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { TotalSection } from "@/components/summary/TotalSection";
import { MonthFilter } from "@/components/shared/MonthFilter";
import { Transaction } from "@/types";

interface Props {
  searchParams: { month?: string };
}

export default async function SummaryPage({ searchParams }: Props) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const currentMonth =
    searchParams.month ?? new Date().toISOString().slice(0, 7);
  const [year, month] = currentMonth.split("-");
  const monthStart = `${year}-${month}-01`;
  const monthEnd = new Date(parseInt(year), parseInt(month), 0)
    .toISOString()
    .split("T")[0];

  const { data: transactions } = await supabase
    .from("transactions")
    .select("*, categories(*)")
    .eq("user_id", user!.id)
    .gte("date", monthStart)
    .lte("date", monthEnd)
    .order("date", { ascending: false });

  const allTx = (transactions as Transaction[]) ?? [];
  const incomeTx = allTx.filter((t) => t.type === "income");
  const expenseTx = allTx.filter((t) => t.type === "expense");
  const totalIncome = incomeTx.reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = expenseTx.reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Resumen</h1>
      <Suspense
        fallback={
          <div className="h-10 animate-pulse bg-muted rounded-lg w-52" />
        }
      >
        <MonthFilter currentMonth={currentMonth} />
      </Suspense>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <TotalSection
          title="Ingresos"
          total={totalIncome}
          transactions={incomeTx}
          type="income"
        />
        <TotalSection
          title="Gastos"
          total={totalExpenses}
          transactions={expenseTx}
          type="expense"
        />
      </div>
    </div>
  );
}
