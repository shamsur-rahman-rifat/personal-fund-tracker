"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import TransactionForm from "@/components/transactions/TransactionForm";

/**
 * Button that opens the add transaction modal
 * Used in dashboard header and transactions page
 */
export default function AddTransactionButton({ label = "Add Transaction", platforms }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setIsOpen(true)} className="gap-1.5">
        <Plus className="w-4 h-4" />
        {label}
      </Button>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="New Transaction"
        size="sm"
      >
        <TransactionForm
          platforms={platforms}
          onSuccess={() => setIsOpen(false)}
          onCancel={() => setIsOpen(false)}
        />
      </Modal>
    </>
  );
}
