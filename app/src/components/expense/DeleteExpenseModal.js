import DefaultButton from "../../core/buttons/DefaultButton";
import React, { useState } from "react";
import BlankModal from "../../core/modals/BlankModal";
import api from "../../services/api";
import { showError, showSuccess } from "../../utils";

const DeleteExpenseModal = ({ id = "delete-expense", isOpen, onClose, onSuccess, projectId, expense }) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleDelete = async () => {
    setIsLoading(true);

    try {
      await api.remove(`/project/${projectId}/expenses/${expense._id}`);

      showSuccess(`Expense deleted successfully!`);

      if (onSuccess) {
        onSuccess();
      }

      onClose();
    } catch (e) {
      showError(e.response?.data?.message || "Failed to delete expense");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    onClose();
  };

  return (
    <BlankModal id={id} isOpen={isOpen} onClose={handleClose}>
      <div className="space-y-5">
        <div className="border-b border-gray-200 pb-4">
          <h2 className="text-2xl font-semibold text-red-600">Delete Expense</h2>
          <p className="text-sm text-gray-500 mt-1">This action cannot be undone</p>
        </div>

        <div className="space-y-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-gray-800">
              Are you sure you want to delete the expense <span className="font-semibold text-red-600">{expense?.title}</span>?
            </p>
            <p className="text-sm text-gray-600 mt-2">
              This expense of <span className="font-semibold">${expense?.amount?.toFixed(2)}</span> will be permanently removed from the project.
            </p>
          </div>
        </div>

        <div className="flex gap-3 pt-4 border-t border-gray-200">
          <DefaultButton onClick={handleDelete} label="Delete Expense" loading={isLoading} bgColor="bg-red-600" bgColorHover="hover:bg-red-700" />
          <DefaultButton onClick={handleClose} label="Cancel" bgColor="bg-gray-500" bgColorHover="hover:bg-gray-600" />
        </div>
      </div>
    </BlankModal>
  );
};

export default DeleteExpenseModal;
