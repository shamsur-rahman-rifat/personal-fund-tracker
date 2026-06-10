"use client";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { deleteTransaction } from "@/actions/transactions";
import { useRouter } from "next/navigation";

/**
 * Delete confirmation modal
 * Shows a confirmation dialog before deleting a transaction
 */
export default function DeleteModal({ transactionId, isOpen, onClose }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleDelete = async () => {
    setIsDeleting(true);
    setError("");

    try {
      const result = await deleteTransaction(transactionId);

      if (result.success) {
        onClose();
        router.refresh();
      } else {
        setError(result.message || "Failed to delete transaction");
      }
    } catch (err) {
      setError("An unexpected error occurred");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <div className="text-center">
        {/* Warning Icon */}
        <div className="w-14 h-14 rounded-full bg-rose-100 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-7 h-7 text-rose-500" />
        </div>

        <h3 className="text-lg font-semibold text-slate-900 mb-2">
          Delete Transaction?
        </h3>
        <p className="text-sm text-slate-500 mb-6">
          This action cannot be undone. The transaction will be permanently
          removed from your account.
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-600">
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            className="flex-1"
            onClick={handleDelete}
            isLoading={isDeleting}
          >
            Delete
          </Button>
        </div>
      </div>
    </Modal>
  );
}
