import { Transaction } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface TotalSectionProps {
  title: string;
  total: number;
  transactions: Transaction[];
  type: "income" | "expense";
}

export function TotalSection({
  title,
  total,
  transactions,
  type,
}: TotalSectionProps) {
  const isIncome = type === "income";

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          {title}
        </CardTitle>
        <p
          className={cn(
            "text-3xl font-bold",
            isIncome ? "text-green-500" : "text-red-500"
          )}
        >
          {isIncome ? "+" : "-"}
          {formatCurrency(total)}
        </p>
      </CardHeader>
      <CardContent>
        {transactions.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            Sin registros
          </p>
        ) : (
          <div className="divide-y divide-border">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between py-2.5"
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">{tx.categories?.icon ?? "📦"}</span>
                  <div>
                    <p className="text-sm font-medium">
                      {tx.categories?.label ?? "Sin categoría"}
                    </p>
                    {tx.note && (
                      <p className="text-xs text-muted-foreground">{tx.note}</p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className={cn(
                      "text-sm font-semibold",
                      isIncome ? "text-green-500" : "text-red-500"
                    )}
                  >
                    {isIncome ? "+" : "-"}
                    {formatCurrency(tx.amount)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(tx.date)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
