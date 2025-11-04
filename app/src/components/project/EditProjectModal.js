import DefaultButton from "../../core/buttons/DefaultButton";
import React, { useState, useEffect } from "react";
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

const EditProjectModal = ({ id = "edit-project", isOpen, onClose, onSuccess, projectId }) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [budget, setBudget] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen && projectId) {
      fetchProject();
    }
  }, [isOpen, projectId]);

  const fetchProject = async () => {
    setIsFetching(true);
    try {
      const { data } = await api.get(`/project/${projectId}`);
      setName(data.name || "");
      setDescription(data.description || "");
      setBudget(data.budget_max || "");
    } catch (e) {
      showError("Failed to load project details");
    } finally {
      setIsFetching(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!name || name.trim() === "") {
      newErrors.name = "Project name is required";
    }

    if (budget && isNaN(Number(budget))) {
      newErrors.budget = "Budget must be a valid number";
    } else if (budget && Number(budget) < 0) {
      newErrors.budgetMaxMonthly = "Budget must be a positive number";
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
        budget_max: budget,
      };

      await api.put(`/project/${projectId}`, values);

      showSuccess(`${name} updated successfully!`);

      onClose();

      if (onSuccess) {
        onSuccess();
      }
    } catch (e) {
      showError(e.response?.data?.message || "Failed to update project");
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

  if (isFetching) {
    return (
      <BlankModal id={id} isOpen={isOpen} onClose={handleClose}>
        <div className="flex justify-center items-center py-12">
          <div className="text-gray-500">Loading project details...</div>
        </div>
      </BlankModal>
    );
  }

  return (
    <BlankModal id={id} isOpen={isOpen} onClose={handleClose}>
      <div className="space-y-5">
        <div className="border-b border-gray-200 pb-4">
          <h2 className="text-2xl font-semibold text-gray-800">Edit Project</h2>
          <p className="text-sm text-gray-500 mt-1">Update project details</p>
        </div>

        <div className="space-y-5 max-h-[60vh] overflow-y-auto pr-2">
          <ProjectInput
            id="project-name"
            label="Project Name"
            placeholder="Enter project name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errors.name}
            disabled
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

          <ProjectInput
            id="project-description"
            label="Description"
            placeholder="Enter project description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            error={errors.description}
            multiline
            rows={4}
          />
        </div>

        <div className="flex gap-3 pt-4 border-t border-gray-200">
          <DefaultButton onClick={handleSubmit} label="Update Project" loading={isLoading} bgColor="bg-blue-800" bgColorHover="hover:bg-blue-900" />
          <DefaultButton onClick={handleClose} label="Cancel" bgColor="bg-gray-500" bgColorHover="hover:bg-gray-600" />
        </div>
      </div>
    </BlankModal>
  );
};

export default EditProjectModal;
