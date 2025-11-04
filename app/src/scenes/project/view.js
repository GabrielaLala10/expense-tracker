import React, { useEffect, useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import _ from "lodash";
import Loader from "../../core/loaders/Loader";
import api from "../../services/api";
import ProjectDetails from "../../components/project/ProjectDetails";
import Datatable from "../../core/datatable/Datatable";
import DefaultButton from "../../core/buttons/DefaultButton";
import AddExpenseModal from "../../components/expense/AddExpenseModal";
import SearchInput from "../../core/inputs/SearchInput";
import { FaCoins, FaRobot, FaPen, FaTrash, FaBrain } from "react-icons/fa";
import { dateTimeFormatter, formatAmount } from "../../utils";
import EditExpenseModal from "../../components/expense/EditExpenseModal";
import DeleteExpenseModal from "../../components/expense/DeleteExpenseModal";
import BudgetInsightsCard from "../../components/expense/BudgetInsightsCard";

export default function ProjectView() {
  const { id } = useParams();

  const [project, setProject] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [aiInsights, setAiInsights] = useState(null);
  const [isLoadingExpenses, setIsLoadingExpenses] = useState(false);
  const [isLoadingInsights, setIsLoadingInsights] = useState(false);
  const [showInsights, setShowInsights] = useState(true);
  const [updated, setUpdated] = useState(0);
  const [updatedExpenses, setUpdatedExpenses] = useState(0);
  const [openAddExpense, setOpenAddExpense] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: u } = await api.get(`/project/${id}`);
      setProject(u);
    })();
  }, [updated, id, updatedExpenses]);

  const getExpenses = async () => {
    try {
      setIsLoadingExpenses(true);
      setIsLoadingInsights(true);

      const res = await api.get(`/project/${id}/expenses?includeInsights=true`);

      setExpenses(res.data || []);
      setAiInsights(res.aiInsights || null);
    } catch (error) {
      setExpenses([]);
      setAiInsights(null);
    } finally {
      setIsLoadingExpenses(false);
      setIsLoadingInsights(false);
    }
  };

  useEffect(() => {
    if (id) {
      getExpenses();
    }
  }, [id, updatedExpenses]);

  const filteredExpenses = useMemo(() => {
    if (!searchQuery.trim()) {
      return expenses;
    }

    const query = searchQuery.toLowerCase();

    return expenses.filter((expense) => {
      const searchableFields = [expense.aiCleanedTitle, expense.title, expense.description, expense.category, expense.amount?.toString()];

      return searchableFields.some((field) => {
        if (!field) return false;
        return String(field).toLowerCase().includes(query);
      });
    });
  }, [expenses, searchQuery]);

  const searchDebounce = useMemo(
    () =>
      _.debounce((value) => {
        setSearchQuery(value);
      }, 400),
    [],
  );

  const handleSearch = (e) => {
    const value = e.target?.value || e;
    searchDebounce(value);
  };

  useEffect(() => {
    return () => {
      searchDebounce.cancel();
    };
  }, [searchDebounce]);

  const handleEdit = (expense) => {
    setSelectedExpense(expense);
    setOpenEditModal(true);
  };

  const handleDelete = async (expense) => {
    setSelectedExpense(expense);
    setOpenDeleteModal(true);
  };

  const toggleInsights = () => {
    setShowInsights(!showInsights);
  };

  const columns = useMemo(
    () => [
      {
        id: "expense",
        header: () => <span className="text-white font-medium">Expense</span>,
        cell: ({ row }) => {
          const expense = row.original;
          const hasAiData = expense.aiCleanedTitle || expense.categoryConfidence;

          return (
            <div className="flex items-center space-x-4 py-2">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-white/10">
                <span className="text-xl">
                  <FaCoins />
                </span>
              </div>
              <div className="flex flex-col space-y-1 min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm md:text-base font-semibold text-white truncate">
                    {expense?.aiCleanedTitle || expense?.title || expense?.description || "Unnamed Expense"}
                  </span>
                  {hasAiData && (
                    <div className="flex-shrink-0" title="AI Enhanced">
                      <FaRobot className="text-blue-400 text-xs" />
                    </div>
                  )}
                </div>
                {expense.title && expense.aiCleanedTitle && expense.title !== expense.aiCleanedTitle && (
                  <span className="text-xs text-gray-500 truncate leading-tight">Original: {expense.title}</span>
                )}
                {expense.category && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-gray-400 truncate leading-tight">{expense?.category || ""}</span>
                    {expense.categoryConfidence && <span className="text-[10px] text-gray-500 flex-shrink-0">({Math.round(expense.categoryConfidence * 100)}% confidence)</span>}
                  </div>
                )}
                {expense.description && <span className="text-xs text-gray-500 italic truncate leading-tight">Note: {expense.description}</span>}
              </div>
            </div>
          );
        },
      },
      {
        id: "amount",
        header: () => (
          <div className="text-right">
            <span className="text-white font-medium">Amount</span>
          </div>
        ),
        cell: ({ row }) => {
          const expense = row.original;
          return (
            <div className="text-right space-y-1 py-2">
              <p className="text-sm md:text-lg font-bold text-white">{formatAmount(expense.amount)}</p>
              <div className="flex items-center justify-end space-x-1">
                <div className="w-1.5 h-1.5 rounded-full bg-gray-500"></div>
                <span className="text-[10px] md:text-xs text-gray-400 font-medium">{dateTimeFormatter(expense?.date || expense?.created_at)}</span>
              </div>
            </div>
          );
        },
      },
      {
        id: "actions",
        header: () => (
          <div className="text-center">
            <span className="text-white font-medium">Actions</span>
          </div>
        ),
        cell: ({ row }) => {
          const expense = row.original;
          return (
            <div className="flex items-center justify-center gap-2 py-2">
              <button
                onClick={() => handleEdit(expense)}
                className="p-2 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 hover:text-blue-300 transition-all"
                title="Edit expense">
                <FaPen className="text-sm" />
              </button>
              <button
                onClick={() => handleDelete(expense)}
                className="p-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400 hover:text-red-300 transition-all"
                title="Delete expense">
                <FaTrash className="text-sm" />
              </button>
            </div>
          );
        },
      },
    ],
    [],
  );

  if (!project) return <Loader />;

  return (
    <div className="p-6 space-y-6">
      <ProjectDetails project={project} onUpdate={() => setUpdated((prevState) => prevState + 1)} />

      {expenses.length > 0 && (
        <div className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold text-lg flex items-center gap-2">
              <FaBrain className="text-purple-400" />
              AI Budget Analysis
            </h3>
            <button
              onClick={toggleInsights}
              className="px-4 py-2 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 hover:text-purple-300 transition-all text-sm font-medium">
              {showInsights ? "Hide Insights" : "Show Insights"}
            </button>
          </div>

          {showInsights && <BudgetInsightsCard insights={aiInsights} isLoading={isLoadingInsights} />}
        </div>
      )}

      <div className="mt-8 space-y-8">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
          <p className="text-white font-lg">Expenses</p>
          <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto items-stretch md:items-center">
            {expenses.length > 0 && <SearchInput id="expense-search" onKeyUp={handleSearch} placeholder="Search expenses..." />}
            <DefaultButton width="w-full md:w-44" label="Add Expense" onClick={() => setOpenAddExpense(true)} />
          </div>
        </div>
        <Datatable
          data={filteredExpenses}
          columns={columns}
          getData={getExpenses}
          isLoading={isLoadingExpenses}
          filterDeps={[updatedExpenses]}
          emptyTitle="No expenses yet"
          emptyDescription="Start adding expenses to track your project budget"
        />
      </div>

      <AddExpenseModal projectId={id} isOpen={openAddExpense} onClose={() => setOpenAddExpense(false)} onSuccess={() => setUpdatedExpenses((prevState) => prevState + 1)} />
      <EditExpenseModal
        isOpen={openEditModal}
        onClose={() => setOpenEditModal(false)}
        onSuccess={() => setUpdatedExpenses((prevState) => prevState + 1)}
        projectId={id}
        expense={selectedExpense}
      />
      <DeleteExpenseModal
        isOpen={openDeleteModal}
        onClose={() => setOpenDeleteModal(false)}
        onSuccess={() => setUpdatedExpenses((prevState) => prevState + 1)}
        projectId={id}
        expense={selectedExpense}
      />
    </div>
  );
}
