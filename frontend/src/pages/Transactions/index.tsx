import { Page } from "@/components/Page";
import { TransactionHeader } from "./components/TransactionHeader";
import { NewTransactionModal } from "./components/NewTransactionModal";
import { ConfirmDeleteTransactionModal } from "./components/ConfirmDeleteTransactionModal";
import { Filter } from "./components/Filter";
import { PaginationTable } from "@/components/PaginationTable";
import { Card, CardContent } from "@/components/ui/card";
import { tableColumns } from "./utils/tableColumns";
import { useCallback, useEffect, useState } from "react";
import { apolloClient } from "@/lib/graphql/apollo";
import { GET_TRANSACTION } from "@/lib/graphql/queries/GetTransactions";
import { GET_CATEGORY } from "@/lib/graphql/queries/GetCategories";
import { DELETE_TRANSACTION } from "@/lib/graphql/mutation/DeleteTransaction";
import type { TransactionModel } from "./models";
import type { CategoryModel } from "@/pages/Category/models";
import { toast } from "sonner";

interface GetTransactionQueryData {
  listTransactions: TransactionModel[];
}

interface GetCategoryQueryData {
  listCategories: CategoryModel[];
}

export const Transactions = () => {
  const [page, setPage] = useState(1);
  const [tableData, setTableData] = useState<TransactionModel[]>([]);
  const [categories, setCategories] = useState<CategoryModel[]>([]);
  const [isNewTransactionModalOpen, setIsNewTransactionModalOpen] = useState(false);
  const [transactionIdToDelete, setTransactionIdToDelete] = useState<string | null>(null);
  const [transactionToEdit, setTransactionToEdit] = useState<TransactionModel | null>(null);

  const fetchTransactions = useCallback(async () => {
    const { data } = await apolloClient.query<GetTransactionQueryData>({
      query: GET_TRANSACTION,
      fetchPolicy: "no-cache",
    });
    setTableData(data?.listTransactions || []);
  }, []);

  const fetchCategories = useCallback(async () => {
    const { data } = await apolloClient.query<GetCategoryQueryData>({
      query: GET_CATEGORY,
      fetchPolicy: "no-cache",
    });
    setCategories(data?.listCategories || []);
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleConfirmDelete = useCallback(async () => {
    if (!transactionIdToDelete) return;
    try {
      await apolloClient.mutate({
        mutation: DELETE_TRANSACTION,
        variables: { id: transactionIdToDelete },
      });
      toast.success("Transação excluída.");
      setTransactionIdToDelete(null);
      await fetchTransactions();
    } catch {
      toast.error("Erro ao excluir transação. Tente novamente.");
    }
  }, [transactionIdToDelete, fetchTransactions]);

  return (
    <Page>
      <div className='space-y-6'>
        <TransactionHeader onNewTransaction={() => setIsNewTransactionModalOpen(true)} />
        <Filter />
        <Card>
          <CardContent>
            <div className='pt-4'>
              <PaginationTable
                page={page}
                setPage={setPage}
                tableColumns={tableColumns({
                  onDelete: (id) => setTransactionIdToDelete(id),
                  onEdit: (transaction) => setTransactionToEdit(transaction),
                })}
                data={tableData}
              />
            </div>
          </CardContent>
        </Card>
      </div>
      <NewTransactionModal
        isOpen={isNewTransactionModalOpen || transactionToEdit !== null}
        onOpenChange={(open) => {
          if (!open) {
            setIsNewTransactionModalOpen(false);
            setTransactionToEdit(null);
          }
        }}
        categories={categories}
        onSuccess={fetchTransactions}
        transactionToEdit={transactionToEdit}
        onEditSuccess={() => {
          setTransactionToEdit(null);
          fetchTransactions();
        }}
      />
      <ConfirmDeleteTransactionModal
        isOpen={transactionIdToDelete !== null}
        onClose={() => setTransactionIdToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </Page>
  );
};
