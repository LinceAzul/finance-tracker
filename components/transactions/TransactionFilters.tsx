"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { MonthFilter } from "@/components/shared/MonthFilter";
import { Category } from "@/types";

interface TransactionFiltersProps {
  categories: Category[];
  currentMonth: string;
}

export function TransactionFilters({
  categories,
  currentMonth,
}: TransactionFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const selectedCategory = searchParams.get("category") ?? "";

  function setCategoryFilter(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set("category", value);
    else params.delete("category");
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex flex-col gap-3">
      <MonthFilter currentMonth={currentMonth} />
      <div className="flex flex-wrap gap-2">
        <Button
          variant={!selectedCategory ? "default" : "outline"}
          size="sm"
          onClick={() => setCategoryFilter("")}
        >
          Todas
        </Button>
        {categories.map((cat) => (
          <Button
            key={cat.id}
            variant={selectedCategory === cat.id ? "default" : "outline"}
            size="sm"
            onClick={() => setCategoryFilter(cat.id)}
            style={
              selectedCategory === cat.id
                ? { backgroundColor: cat.color, borderColor: cat.color }
                : { borderColor: cat.color, color: cat.color }
            }
          >
            {cat.icon} {cat.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
