export type TxType = "income" | "expense";

export type Category =
  | "Food"
  | "Transport"
  | "Shopping"
  | "Bills"
  | "Entertainment"
  | "Salary"
  | "Other";

export interface Transaction {
  id: string;
  amount: number;
  type: TxType;
  category: Category;
  date: string; // ISO yyyy-mm-dd
  note?: string;
  createdAt: number; // epoch ms — used for stable ordering
}

export interface Settings {
  theme: "light" | "dark";
  currency: string;
}
