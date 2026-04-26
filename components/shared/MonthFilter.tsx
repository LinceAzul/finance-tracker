"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getLastNMonths } from "@/lib/utils";

interface MonthFilterProps {
  currentMonth: string;
}

export function MonthFilter({ currentMonth }: MonthFilterProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const months = getLastNMonths(12);

  function onChange(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("month", value);
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <Select value={currentMonth} onValueChange={onChange}>
      <SelectTrigger className="w-52 capitalize">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {months.map((m) => (
          <SelectItem key={m.value} value={m.value} className="capitalize">
            {m.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
