"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Category } from "@/types";
import { formatCurrency } from "@/lib/utils";

interface DonutEntry {
  category: Category;
  amount: number;
}

interface ExpenseDonutChartProps {
  data: DonutEntry[];
}

export function ExpenseDonutChart({ data }: ExpenseDonutChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">
        Sin gastos este mes
      </div>
    );
  }

  const chartData = data.map((d) => ({
    name: `${d.category.icon} ${d.category.label}`,
    value: d.amount,
    color: d.category.color,
  }));

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={85}
          paddingAngle={2}
          dataKey="value"
        >
          {chartData.map((entry, index) => (
            <Cell key={index} fill={entry.color} strokeWidth={0} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value: number) => [formatCurrency(value), "Importe"]}
          contentStyle={{ fontSize: 12 }}
        />
        <Legend iconType="circle" iconSize={10} />
      </PieChart>
    </ResponsiveContainer>
  );
}
