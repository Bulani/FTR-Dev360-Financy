import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useState, useEffect } from "react";
import { ArrowDownCircle, ArrowUpCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { apolloClient } from "@/lib/graphql/apollo";
import { CREATE_TRANSACTION } from "@/lib/graphql/mutation/CreateTransaction";
import { UPDATE_TRANSACTION } from "@/lib/graphql/mutation/UpdateTransaction";
import type { CategoryModel } from "@/pages/Category/models";
import type { TransactionModel } from "../../models";

type TransactionTypeValue = "income" | "expense";

interface NewTransactionModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  categories: CategoryModel[];
  onSuccess: () => void;
  transactionToEdit?: TransactionModel | null;
  onEditSuccess?: () => void;
}

export const NewTransactionModal = ({
  isOpen,
  onOpenChange,
  categories,
  onSuccess,
  transactionToEdit = null,
  onEditSuccess,
}: NewTransactionModalProps) => {
  const [type, setType] = useState<TransactionTypeValue>("expense");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [categoryId, setCategoryId] = useState("");

  const isEditMode = Boolean(transactionToEdit?.id);

  useEffect(() => {
    if (isOpen && transactionToEdit?.id) {
      setType((transactionToEdit.type as TransactionTypeValue) || "expense");
      setDescription(transactionToEdit.description ?? "");
      setAmount(
        typeof transactionToEdit.amount === "string"
          ? transactionToEdit.amount
          : String(transactionToEdit.amount ?? "")
      );
      const dateVal = transactionToEdit.date;
      setDate(
        typeof dateVal === "string" && dateVal.length >= 10
          ? dateVal.slice(0, 10)
          : ""
      );
      setCategoryId(transactionToEdit.category?.id ?? "");
    }
  }, [isOpen, transactionToEdit]);

  const resetForm = () => {
    setType("expense");
    setDescription("");
    setAmount("");
    setDate("");
    setCategoryId("");
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) resetForm();
    onOpenChange(open);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!categoryId?.trim()) {
      toast.error("Selecione uma categoria.");
      return;
    }
    const amountStr = amount.replace(/,/g, ".").trim();
    if (!amountStr || parseFloat(amountStr) <= 0) {
      toast.error("Informe um valor maior que zero.");
      return;
    }
    const dateISO = date ? new Date(date).toISOString() : new Date().toISOString();
    const payload = {
      type,
      description: description || null,
      amount: amountStr,
      date: dateISO,
      categoryId: categoryId.trim(),
    };
    try {
      if (isEditMode && transactionToEdit?.id) {
        const { data } = await apolloClient.mutate({
          mutation: UPDATE_TRANSACTION,
          variables: { data: payload, id: transactionToEdit.id },
        });
        if (data?.updateTransaction) {
          toast.success("Transação atualizada com sucesso!");
          resetForm();
          onOpenChange(false);
          onEditSuccess?.();
        }
      } else {
        const { data } = await apolloClient.mutate({
          mutation: CREATE_TRANSACTION,
          variables: { data: payload },
        });
        if (data?.createTransaction) {
          toast.success("Transação criada com sucesso!");
          resetForm();
          onOpenChange(false);
          onSuccess();
        }
      }
    } catch {
      toast.error(
        isEditMode ? "Erro ao atualizar transação. Tente novamente." : "Erro ao criar transação. Tente novamente."
      );
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className='sm:max-w-[500px]'>
        <DialogHeader>
          <DialogTitle>{isEditMode ? "Editar transação" : "Nova transação"}</DialogTitle>
          <DialogDescription>
            {isEditMode ? "Atualize os dados da transação" : "Registre sua despesa ou receita"}
          </DialogDescription>
        </DialogHeader>

        <form className='space-y-6 py-4' onSubmit={handleSubmit}>
          <div className='grid grid-cols-2 gap-4'>
            <button
              type='button'
              onClick={() => setType("expense")}
              className={cn(
                "flex items-center justify-center gap-2 rounded-lg border p-3 text-sm font-medium transition-colors",
                type === "expense"
                  ? "border-red-500 bg-red-50 text-red-600"
                  : "border-slate-200 text-slate-500 hover:bg-slate-50"
              )}
            >
              <ArrowDownCircle className='h-4 w-4' />
              Despesa
            </button>
            <button
              type='button'
              onClick={() => setType("income")}
              className={cn(
                "flex items-center justify-center gap-2 rounded-lg border p-3 text-sm font-medium transition-colors",
                type === "income"
                  ? "border-emerald-500 bg-emerald-50 text-emerald-600"
                  : "border-slate-200 text-slate-500 hover:bg-slate-50"
              )}
            >
              <ArrowUpCircle className='h-4 w-4' />
              Receita
            </button>
          </div>

          <div className='space-y-2'>
            <Label htmlFor='description'>Descrição</Label>
            <Input
              id='description'
              placeholder='Ex. Almoço no restaurante'
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className='grid grid-cols-2 gap-4'>
            <div className='space-y-2'>
              <Label htmlFor='date'>Data</Label>
              <div className='relative'>
                <Input
                  id='date'
                  type='date'
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className='w-full text-slate-500'
                />
              </div>
            </div>
            <div className='space-y-2'>
              <Label htmlFor='amount'>Valor</Label>
              <div className='relative'>
                <span className='absolute left-3 top-2.5 text-sm font-medium text-slate-500'>
                  R$
                </span>
                <Input
                  id='amount'
                  placeholder='0,00'
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className='pl-9'
                />
              </div>
            </div>
          </div>

          <div className='space-y-2'>
            <Label>Categoria</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger>
                <SelectValue placeholder='Selecione' />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button type='submit' className='w-full'>
            Salvar
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
