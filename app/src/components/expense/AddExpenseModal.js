import DefaultButton from "../../core/buttons/DefaultButton";
import React, { useState } from "react";
import BlankModal from "../../core/modals/BlankModal";
import Input from "../../core/inputs/Input";
import api from "../../services/api";
import { showError, showSuccess } from "../../utils";

const ExpenseInput = (props) => {
  return (
    <Input
      textColor="text-gray-900"
      backgroundColor="bg-gray-50"
      borderColor="border-gray-300"
      focusRingColor="focus:ring-blue-500"
      focusBorderColor="focus:border-blue-500"
      focusBackgroundColor="focus:bg-white"
      hoverBackgroundColor="hover:bg-gray-100"
      hoverBorderColor="hover:border-gray-400"
      placeholderColor="placeholder-gray-400"
      labelColor="text-gray-700"
      labelFocusColor="group-focus-within:text-gray-900"
      backdropBlur=""
      shadow=""
      {...props}
    />
  );
};

const AddExpenseModal = ({ id = "add-expense", isOpen, onClose, onSuccess, projectId }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [category, setCategory] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};

    if (!title || title.trim() === "") {
      newErrors.title = "Expense title is required";
    }

    if (!amount || amount.trim() === "") {
      newErrors.amount = "Amount is required";
    } else if (isNaN(Number(amount))) {
      newErrors.amount = "Amount must be a valid number";
    } else if (Number(amount) <= 0) {
      newErrors.amount = "Amount must be greater than 0";
    }

    if (!date) {
      newErrors.date = "Date is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    setErrors({});

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const values = {
        title: title.trim(),
        description: description.trim(),
        amount: Number(amount),
        date: new Date(date),
        category: category.trim() || undefined,
      };

      await api.post(`/project/${projectId}/expenses?cleanupTitle=true`, values);

      showSuccess(`Expense "${title}" added successfully!`);

      setTitle("");
      setDescription("");
      setAmount("");
      setDate(new Date().toISOString().split("T")[0]);
      setCategory("");
      setErrors({});

      onClose();

      if (onSuccess) {
        onSuccess();
      }
    } catch (e) {
      showError(e.response?.data?.message || "Failed to add expense");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setTitle("");
    setDescription("");
    setAmount("");
    setDate(new Date().toISOString().split("T")[0]);
    setCategory("");
    setErrors({});
    onClose();
  };

  return (
    <BlankModal id={id} isOpen={isOpen} onClose={handleClose}>
      <div className="space-y-5">
        <div className="border-b border-gray-200 pb-4">
          <h2 className="text-2xl font-semibold text-gray-800">Add Expense</h2>
          <p className="text-sm text-gray-500 mt-1">Record a new expense for this project</p>
        </div>

        <div className="space-y-5">
          <ExpenseInput id="expense-title" label="Title" placeholder="Enter expense title" value={title} onChange={(e) => setTitle(e.target.value)} error={errors.title} />

          <ExpenseInput
            id="expense-amount"
            label="Amount"
            placeholder="Enter amount"
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            error={errors.amount}
          />

          <ExpenseInput id="expense-date" label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} error={errors.date} />

          <ExpenseInput
            id="expense-category"
            label="Category (Optional)"
            placeholder="Leave empty for AI auto-categorization"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            error={errors.category}
          />

          <ExpenseInput
            id="expense-description"
            label="Description (Optional)"
            placeholder="Enter expense description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            error={errors.description}
          />

          <DefaultButton onClick={handleSubmit} label="Add Expense" loading={isLoading} bgColor="bg-blue-800" bgColorHover="hover:bg-blue-900" />
        </div>
      </div>
    </BlankModal>
  );
};

export default AddExpenseModal;
