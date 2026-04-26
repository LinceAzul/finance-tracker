export type TransactionType = "income" | "expense";

export interface Category {
  id: string;
  user_id: string;
  label: string;
  icon: string;
  color: string;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  type: TransactionType;
  category_id: string;
  amount: number;
  date: string;
  note: string | null;
  created_at: string;
  categories?: Category | null;
}

export interface Metrics {
  totalIncome: number;
  totalExpenses: number;
  freeBalance: number;
  savingsRate: number;
}
