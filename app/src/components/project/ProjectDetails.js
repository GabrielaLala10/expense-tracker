import React, { useState } from "react";
import Card from "../../core/cards/Card";
import DefaultButton from "../../core/buttons/DefaultButton";
import EditProjectModal from "./EditProjectModal";
import DeleteProjectModal from "./DeleteProjectModal";
import { useHistory } from "react-router-dom";
import { useProjectUpdate } from "../../context/ProjectProvider";

const ProjectDetails = ({ project, onUpdate }) => {
  const history = useHistory();
  const { triggerProjectUpdate } = useProjectUpdate();
  const budgetPercentage = project.budget_max ? ((project.total_expenses || 0) / project.budget_max) * 100 : 0;

  const isOverBudget = budgetPercentage > 100;
  const isNearLimit = budgetPercentage > 80 && !isOverBudget;

  const [openEditModal, setOpenEditModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);

  const handleEditSuccess = () => {
    if (onUpdate) onUpdate();
  };

  const handleDeleteSuccess = () => {
    triggerProjectUpdate();
    history.push("/");
  };

  return (
    <div className="text-white flex flex-col space-y-2">
      <div className="flex flex-row items-center justify-between">
        <div className="flex flex-col space-y-2">
          <div className="text-2xl font-semibold">{project.name}</div>
          <div className="font-thin">{project.description}</div>
        </div>
        <div className="flex flex-row space-x-2">
          <DefaultButton onClick={() => setOpenEditModal(true)} label="Edit" bgColor="bg-green-500" bgColorHover="hover:bg-green-600" size="sm" />
          <DefaultButton onClick={() => setOpenDeleteModal(true)} label="Delete" bgColor="bg-red-500" bgColorHover="hover:bg-red-600" size="sm" />
        </div>
      </div>
      <div className="flex gap-4">
        <Card padding="p-6" rounded="rounded-lg">
          <div className="space-y-3">
            <div className="text-sm text-gray-400 uppercase tracking-wide">Total Expenses</div>
            <div className="text-3xl font-bold">€{project.total_expenses?.toFixed(2) || "0.00"}</div>
          </div>
        </Card>
        <Card padding="p-6" rounded="rounded-lg">
          <div className="space-y-3">
            <div className="text-sm text-gray-400 uppercase tracking-wide">Budget Limit</div>
            <div className="text-3xl font-bold">€{project.budget_max?.toFixed(2) || "0.00"}</div>
          </div>
        </Card>
        <Card padding="p-6" rounded="rounded-lg">
          <div className="space-y-3">
            <div className="text-sm text-gray-400 uppercase tracking-wide">Budget Used</div>
            <div className={`text-3xl font-bold ${isOverBudget ? "text-red-500" : isNearLimit ? "text-yellow-500" : "text-green-500"}`}>{budgetPercentage.toFixed(1)}%</div>
            <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
              <div
                className={`h-2 rounded-full transition-all ${isOverBudget ? "bg-red-500" : isNearLimit ? "bg-yellow-500" : "bg-green-500"}`}
                style={{ width: `${Math.min(budgetPercentage, 100)}%` }}
              />
            </div>
          </div>
        </Card>
      </div>
      <EditProjectModal isOpen={openEditModal} onClose={() => setOpenEditModal(false)} onSuccess={handleEditSuccess} projectId={project._id} />
      <DeleteProjectModal isOpen={openDeleteModal} onClose={() => setOpenDeleteModal(false)} onSuccess={handleDeleteSuccess} projectId={project._id} />
    </div>
  );
};

export default ProjectDetails;
