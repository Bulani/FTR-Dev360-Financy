import type { CategoryModel } from "@/pages/Category/models";

export interface TransactionModel {
  id: string;
  description: string;
  amount: number | string;
  date: string;
  category: CategoryModel;
  type: string;
}
