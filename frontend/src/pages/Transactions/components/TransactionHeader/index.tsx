import type { FC } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export interface TransactionHeaderProps {
  onNewTransaction: () => void;
}

export const TransactionHeader: FC<TransactionHeaderProps> = ({ onNewTransaction }) => {
  return (
    <div className='flex items-center justify-between'>
      <div className='flex flex-col'>
        <span className='text-2xl font-semibold'>Transações</span>
        <span className='font-normal text-gray-500'>
          Gerencie todas as suas transações financeiras
        </span>
      </div>
      <Button onClick={onNewTransaction}>
        <Plus />
        Nova Transação
      </Button>
    </div>
  );
};
