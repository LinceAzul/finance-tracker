"use client";

import { Transaction } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { deleteTransaction } from "@/lib/actions/transactions";
import { cn } from "@/lib/utils";

interface TransactionItemProps {
  transaction: Transaction;
}

export function TransactionItem({ transaction }: TransactionItemProps) {
  const category = transaction.categories;

  return (
    <Card>
      <CardContent className="flex items-center gap-3 p-3">
        <span className="text-2xl shrink-0">{category?.icon ?? "📦"}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge
              variant="outline"
              style={{
                borderColor: category?.color ?? "#94a3b8",
                color: category?.color ?? "#94a3b8",
              }}
              className="text-xs"
            >
              {category?.label ?? "Sin categoría"}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {formatDate(transaction.date)}
            </span>
          </div>
          {transaction.note && (
            <p className="text-sm text-muted-foreground truncate mt-0.5">
              {transaction.note}
            </p>
          )}
        </div>
        <span
          className={cn(
            "font-semibold text-sm shrink-0",
            transaction.type === "income" ? "text-green-500" : "text-red-500"
          )}
        >
          {transaction.type === "income" ? "+" : "-"}
          {formatCurrency(transaction.amount)}
        </span>
        <form action={deleteTransaction.bind(null, transaction.id)}>
          <Button
            variant="ghost"
            size="icon"
            type="submit"
            className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0"
          >
            ×
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
