import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { todoAPI, categoryAPI } from "../api";
import { useRefresh } from "../contexts/RefreshContext";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import type { Todo as TodoItem, Category } from "../types";
import {
  formatDisplayDate,
  isTodoOverdue,
  parseLocalDate,
} from "../utils/date";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { TodoStats } from "../components/todos/TodoStats";
import { TodoForm } from "../components/todos/TodoForm";
import {
  Plus,
  Search,
  X,
  Check,
  Clock,
  Calendar,
  Edit3,
  Trash2,
  CheckSquare,
  AlertCircle,
} from "lucide-react";

const TodoPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { refreshKey } = useRefresh();
  const { user } = useAuth();
  const toast = useToast();

  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showAddForm, setShowAddForm] = useState(
    () => searchParams.get("new") === "1"
  );
  const [editingTodo, setEditingTodo] = useState<TodoItem | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "pending" | "completed">("all");
  const [sortBy, setSortBy] = useState<"priority" | "dueDate" | "created">(
    "priority"
  );
  const [newTodo, setNewTodo] = useState<Partial<TodoItem>>({
    title: "",
    description: "",
    priority: "medium",
    estimated_duration: "",
    due_date: "",
    category_id: undefined,
  });
  const [loading, setLoading] = useState(true);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {},
  });

  useEffect(() => {
    if (searchParams.get("new") === "1") {
      setShowAddForm(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const loadData = async () => {
    try {
      const [todosData, categoriesData] = await Promise.all([
        todoAPI.getTodos(),
        categoryAPI.getCategories(),
      ]);
      setTodos(todosData);
      setCategories(categoriesData);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [refreshKey]);

  const resetForm = () => {
    setShowAddForm(false);
    setEditingTodo(null);
    setNewTodo({
      title: "",
      description: "",
      priority: "medium",
      estimated_duration: "",
      due_date: "",
      category_id: undefined,
    });
  };

  const handleSaveTodo = async () => {
    if (!newTodo.title?.trim()) {
      toast.error("Task title cannot be empty.");
      return;
    }

    const payload = {
      title: newTodo.title.trim(),
      description: newTodo.description?.trim() || undefined,
      priority: newTodo.priority || "medium",
      estimated_duration: newTodo.estimated_duration?.trim() || undefined,
      due_date: newTodo.due_date || undefined,
      category_id: newTodo.category_id,
    };

    try {
      if (editingTodo) {
        const updated = await todoAPI.updateTodo(editingTodo.id, payload);
        setTodos(prev =>
          prev.map(t => (t.id === editingTodo.id ? updated : t))
        );
        toast.success("Task updated");
      } else {
        const created = await todoAPI.createTodo(payload);
        setTodos(prev => [...prev, created]);
        toast.success("Task created");
      }
      resetForm();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to save task");
    }
  };

  const handleEditTodo = (todo: TodoItem) => {
    setEditingTodo(todo);
    setNewTodo({
      title: todo.title,
      description: todo.description || "",
      priority: todo.priority || "medium",
      estimated_duration: todo.estimated_duration || "",
      due_date: todo.due_date || "",
      category_id: todo.category_id,
    });
    setShowAddForm(true);
  };

  const handleToggleComplete = async (todo: TodoItem) => {
    try {
      const updated = await todoAPI.updateTodo(todo.id, {
        completed: !todo.completed,
      });
      setTodos(prev => prev.map(t => (t.id === todo.id ? updated : t)));
      toast.success(
        updated.completed ? "Marked as completed" : "Marked as pending"
      );
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to update task");
    }
  };

  const handleDeleteTodo = (id: number) => {
    const todo = todos.find(t => t.id === id);
    setConfirmDialog({
      isOpen: true,
      title: "Delete Task",
      message: `Are you sure you want to delete "${todo?.title || "this task"}"?`,
      onConfirm: async () => {
        try {
          await todoAPI.deleteTodo(id);
          setTodos(prev => prev.filter(t => t.id !== id));
          toast.success("Task deleted");
        } catch (e: unknown) {
          toast.error(e instanceof Error ? e.message : "Failed to delete");
        } finally {
          setConfirmDialog(p => ({ ...p, isOpen: false }));
        }
      },
    });
  };

  const priorityOrder: Record<string, number> = { high: 3, medium: 2, low: 1 };

  const filteredTodos = todos
    .filter(todo => {
      if (filter === "pending" && todo.completed) return false;
      if (filter === "completed" && !todo.completed) return false;
      if (
        searchQuery.trim() &&
        !todo.title.toLowerCase().includes(searchQuery.trim().toLowerCase()) &&
        !(todo.description || "")
          .toLowerCase()
          .includes(searchQuery.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "priority") {
        return (
          (priorityOrder[b.priority || "medium"] || 2) -
          (priorityOrder[a.priority || "medium"] || 2)
        );
      }
      if (sortBy === "dueDate") {
        if (!a.due_date && !b.due_date) return 0;
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;
        return (
          parseLocalDate(a.due_date).getTime() -
          parseLocalDate(b.due_date).getTime()
        );
      }
      const aCreated = a.createdAt || a.created_at || "";
      const bCreated = b.createdAt || b.created_at || "";
      return new Date(bCreated).getTime() - new Date(aCreated).getTime();
    });

  const stats = {
    total: todos.length,
    completed: todos.filter(t => t.completed).length,
    pending: todos.filter(t => !t.completed).length,
    overdue: todos.filter(t => isTodoOverdue(t.due_date, t.completed)).length,
  };

  const getCategory = (id?: number) => categories.find(c => c.id === id);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Tasks
          </h1>
          <p className="text-xs text-[#68665f] dark:text-[#9c9b94] mt-0.5">
            Track priorities, deadlines, and daily action items
          </p>
        </div>

        <button
          onClick={() => (showAddForm ? resetForm() : setShowAddForm(true))}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
            showAddForm
              ? "border border-[#e6e3da] dark:border-[#2a2d34] bg-white dark:bg-[#17181c]"
              : "bg-[#2d5bff] hover:bg-[#234be0] text-white shadow-xs"
          }`}
        >
          {showAddForm ? (
            <>
              <X className="w-3.5 h-3.5" /> Close Form
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5" /> Add Task
            </>
          )}
        </button>
      </div>

      <TodoStats stats={stats} />

      {/* Search + Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white dark:bg-[#17181c] p-3.5 rounded-2xl border border-[#e6e3da] dark:border-[#2a2d34]">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#68665f] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search tasks..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:border-[#2d5bff]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-0.5 rounded-xl bg-[#f1efe9] dark:bg-[#202227]">
            {(["all", "pending", "completed"] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all ${
                  filter === f
                    ? "bg-white dark:bg-[#17181c] text-[#141413] dark:text-[#f4f4f1] shadow-2xs"
                    : "text-[#68665f] dark:text-[#9c9b94]"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <select
            value={sortBy}
            onChange={e =>
              setSortBy(e.target.value as "priority" | "dueDate" | "created")
            }
            className="px-3 py-1.5 text-xs font-medium rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227]"
          >
            <option value="priority">Sort: Priority</option>
            <option value="dueDate">Sort: Due Date</option>
            <option value="created">Sort: Recently Added</option>
          </select>
        </div>
      </div>

      {showAddForm && (
        <TodoForm
          newTodo={newTodo}
          setNewTodo={setNewTodo}
          categories={categories}
          editingTodo={editingTodo}
          onCancel={resetForm}
          onSubmit={handleSaveTodo}
        />
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div
              key={i}
              className="h-20 rounded-2xl bg-white dark:bg-[#17181c] border border-[#e6e3da] dark:border-[#2a2d34] animate-pulse"
            />
          ))}
        </div>
      ) : filteredTodos.length > 0 ? (
        <div className="space-y-2.5">
          {filteredTodos.map(todo => {
            const overdue = isTodoOverdue(todo.due_date, todo.completed);
            const cat = getCategory(todo.category_id);

            return (
              <div
                key={todo.id}
                className={`group bg-white dark:bg-[#17181c] rounded-2xl p-4 sm:p-5 border transition-all ${
                  todo.completed
                    ? "border-[#e6e3da]/70 dark:border-[#2a2d34]/70 opacity-70"
                    : overdue
                      ? "border-rose-300 dark:border-rose-800/60 bg-rose-50/30 dark:bg-rose-950/10"
                      : "border-[#e6e3da] dark:border-[#2a2d34] hover:border-[#d3cfc3] dark:hover:border-[#393d47]"
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <button
                    onClick={() => handleToggleComplete(todo)}
                    className={`mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                      todo.completed
                        ? "bg-emerald-500 border-emerald-500 text-white"
                        : "border-[#c7c3b8] dark:border-[#3e424d] hover:border-emerald-500"
                    }`}
                    aria-label={`Mark ${todo.title} as ${
                      todo.completed ? "pending" : "completed"
                    }`}
                  >
                    {todo.completed && <Check className="w-3.5 h-3.5" />}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3
                        className={`text-sm sm:text-base font-semibold ${
                          todo.completed
                            ? "line-through text-[#68665f]"
                            : "text-[#141413] dark:text-[#f4f4f1]"
                        }`}
                      >
                        {todo.title}
                      </h3>

                      <span
                        className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold capitalize ${
                          todo.priority === "high"
                            ? "bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400"
                            : todo.priority === "low"
                              ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400"
                              : "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400"
                        }`}
                      >
                        {todo.priority || "medium"}
                      </span>

                      {cat && (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10.5px] font-medium bg-[#f7f6f2] dark:bg-[#202227] border border-[#e6e3da] dark:border-[#2a2d34]">
                          <span
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: cat.color || "#2d5bff" }}
                          />
                          {cat.name}
                        </span>
                      )}

                      {overdue && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300">
                          <AlertCircle className="w-3 h-3" /> Overdue
                        </span>
                      )}
                    </div>

                    {todo.description && (
                      <p className="mt-1 text-xs text-[#68665f] dark:text-[#9c9b94]">
                        {todo.description}
                      </p>
                    )}

                    {(todo.due_date || todo.estimated_duration) && (
                      <div className="flex flex-wrap items-center gap-4 mt-2.5 text-[11px] font-mono-num text-[#68665f] dark:text-[#9c9b94]">
                        {todo.due_date && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            Due:{" "}
                            {formatDisplayDate(
                              todo.due_date,
                              user?.date_format
                            )}
                          </span>
                        )}
                        {todo.estimated_duration && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {todo.estimated_duration}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleEditTodo(todo)}
                      className="p-2 rounded-lg text-[#68665f] hover:text-[#2d5bff] hover:bg-[#f1efe9] dark:hover:bg-[#202227]"
                      title="Edit task"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteTodo(todo.id)}
                      className="p-2 rounded-lg text-[#68665f] hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                      title="Delete task"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white dark:bg-[#17181c] rounded-2xl border border-dashed border-[#e6e3da] dark:border-[#2a2d34] py-14 text-center">
          <CheckSquare className="w-10 h-10 mx-auto text-[#68665f]/50 mb-3" />
          <h3 className="text-sm font-semibold">No tasks found</h3>
          <p className="text-xs text-[#68665f] dark:text-[#9c9b94] mt-1 mb-4">
            {filter === "all"
              ? "Create your first task to start tracking progress."
              : `No ${filter} tasks right now.`}
          </p>
          <button
            onClick={() => setShowAddForm(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2d5bff] text-white text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" /> Add Task
          </button>
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        message={confirmDialog.message}
        onConfirm={confirmDialog.onConfirm}
        onCancel={() => setConfirmDialog(p => ({ ...p, isOpen: false }))}
      />
    </div>
  );
};

export default TodoPage;
