import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { getCategories } from "@/lib/actions/categories";
import { TransactionList } from "@/components/transactions/TransactionList";
import { TransactionFilters } from "@/components/transactions/TransactionFilters";
import { AddTransactionSheet } from "@/components/transactions/AddTransactionSheet";
import { Transaction } from "@/types";

interface Props {
  searchParams: { month?: string; category?: string };
}

export default async function HistoryPage({ searchParams }: Props) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const categories = await getCategories();
  const currentMonth =
    searchParams.month ?? new Date().toISOString().slice(0, 7);
  const [year, month] = currentMonth.split("-");
  const monthStart = `${year}-${month}-01`;
  const monthEnd = new Date(parseInt(year), parseInt(month), 0)
    .toISOString()
    .split("T")[0];

  let query = supabase
    .from("transactions")
    .select("*, categories(*)")
    .eq("user_id", user!.id)
    .gte("date", monthStart)
    .lte("date", monthEnd)
    .order("date", { ascending: false });

  if (searchParams.category) {
    query = query.eq("category_id", searchParams.category);
  }

  const { data: transactions } = await query;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Historial</h1>
        <AddTransactionSheet categories={categories} />
      </div>
      <Suspense
        fallback={
          <div className="h-16 animate-pulse bg-muted rounded-lg" />
        }
      >
        <TransactionFilters
          categories={categories}
          currentMonth={currentMonth}
        />
      </Suspense>
      <TransactionList transactions={(transactions as Transaction[]) ?? []} />
    </div>
  );
}
