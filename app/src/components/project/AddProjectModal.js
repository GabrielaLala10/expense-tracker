import DefaultButton from "../../core/buttons/DefaultButton";
import React, { useState } from "react";
import BlankModal from "../../core/modals/BlankModal";
import Input from "../../core/inputs/Input";
import api from "../../services/api";
import { showError, showSuccess } from "../../utils";

const ProjectInput = (props) => {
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

const AddProjectModal = ({ id = "add-project", isOpen, onClose, onSuccess }) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [budget, setBudget] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};

    if (!name || name.trim() === "") {
      newErrors.name = "Project name is required";
    }

    if (budget && isNaN(Number(budget))) {
      newErrors.budget = "Budget must be a valid number";
    } else if (budget && Number(budget) < 0) {
      newErrors.budget = "Budget must be a positive number";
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
        name: name.trim(),
        description: description.trim(),
        budget_max: budget ? Number(budget) : undefined,
      };

      await api.post("/project", values);

      showSuccess(`${name} created successfully!`);

      setName("");
      setDescription("");
      setBudget("");
      setErrors({});

      onClose();

      if (onSuccess) {
        onSuccess();
      }
    } catch (e) {
      showError(e.response?.data?.message || "Failed to create project");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setName("");
    setDescription("");
    setBudget("");
    setErrors({});
    onClose();
  };

  return (
    <BlankModal id={id} isOpen={isOpen} onClose={handleClose}>
      <div className="space-y-5">
        <div className="border-b border-gray-200 pb-4">
          <h2 className="text-2xl font-semibold text-gray-800">Add Project</h2>
          <p className="text-sm text-gray-500 mt-1">Create a new project with details</p>
        </div>

        <div className="space-y-5">
          <ProjectInput id="project-name" label="Project Name" placeholder="Enter project name" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />

          <ProjectInput
            id="project-description"
            label="Description"
            placeholder="Enter project description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            error={errors.description}
          />

          <ProjectInput
            id="project-budget"
            label="Budget"
            placeholder="Enter budget amount"
            type="number"
            min="0"
            step="0.01"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            error={errors.budget}
          />

          <DefaultButton onClick={handleSubmit} label="Create Project" loading={isLoading} bgColor="bg-blue-800" bgColorHover="hover:bg-blue-900" />
        </div>
      </div>
    </BlankModal>
  );
};

export default AddProjectModal;
