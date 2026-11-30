import React from "react";
import type { Todo, Category } from "../../types";
import { X } from "lucide-react";

interface TodoFormProps {
  newTodo: Partial<Todo>;
  setNewTodo: (todo: Partial<Todo>) => void;
  categories: Category[];
  editingTodo: Todo | null;
  onCancel: () => void;
  onSubmit: () => void;
}

export const TodoForm: React.FC<TodoFormProps> = ({
  newTodo,
  setNewTodo,
  categories,
  editingTodo,
  onCancel,
  onSubmit,
}) => {
  return (
    <div className="bg-white dark:bg-[#17181c] border border-[#2d5bff]/30 dark:border-[#4f77ff]/30 rounded-2xl p-6 shadow-sm animate-modal-in">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-base font-bold text-[#141413] dark:text-[#f4f4f1]">
            {editingTodo ? "Edit Task" : "Create New Task"}
          </h2>
          <p className="text-xs text-[#68665f] dark:text-[#9c9b94]">
            Add priority, category, and an optional due date
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="p-1.5 rounded-lg text-[#68665f] hover:bg-[#f1efe9] dark:hover:bg-[#202227]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold mb-1.5">Title *</label>
          <input
            type="text"
            value={newTodo.title || ""}
            onChange={e => setNewTodo({ ...newTodo, title: e.target.value })}
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff]"
            placeholder="e.g., Finish quarterly report"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1.5">Priority</label>
          <div className="grid grid-cols-3 gap-1.5">
            {(["low", "medium", "high"] as const).map(p => (
              <button
                key={p}
                type="button"
                onClick={() => setNewTodo({ ...newTodo, priority: p })}
                className={`py-2 rounded-xl text-xs font-semibold capitalize border transition-all ${
                  (newTodo.priority || "medium") === p
                    ? p === "high"
                      ? "bg-rose-500 text-white border-rose-500"
                      : p === "medium"
                        ? "bg-amber-500 text-white border-amber-500"
                        : "bg-emerald-500 text-white border-emerald-500"
                    : "bg-[#f7f6f2] dark:bg-[#202227] border-[#e6e3da] dark:border-[#2a2d34] text-[#68665f] dark:text-[#9c9b94]"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-semibold mb-1.5">
            Description
          </label>
          <textarea
            value={newTodo.description || ""}
            onChange={e =>
              setNewTodo({ ...newTodo, description: e.target.value })
            }
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff] resize-none"
            rows={2}
            placeholder="Optional details..."
          />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1.5">Category</label>
          <select
            value={newTodo.category_id || ""}
            onChange={e =>
              setNewTodo({
                ...newTodo,
                category_id: e.target.value
                  ? parseInt(e.target.value)
                  : undefined,
              })
            }
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff]"
          >
            <option value="">Uncategorized</option>
            {categories.map(category => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Est. Duration
            </label>
            <input
              type="text"
              value={newTodo.estimated_duration || ""}
              onChange={e =>
                setNewTodo({ ...newTodo, estimated_duration: e.target.value })
              }
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff]"
              placeholder="e.g. 45m"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Due Date
            </label>
            <input
              type="date"
              value={newTodo.due_date || ""}
              onChange={e =>
                setNewTodo({ ...newTodo, due_date: e.target.value })
              }
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff]"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2.5 mt-6 pt-4 border-t border-[#e6e3da] dark:border-[#2a2d34]">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded-xl text-xs font-semibold border border-[#e6e3da] dark:border-[#2a2d34] hover:bg-[#f1efe9] dark:hover:bg-[#202227]"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onSubmit}
          disabled={!newTodo.title?.trim()}
          className="px-5 py-2 rounded-xl text-xs font-semibold bg-[#2d5bff] hover:bg-[#234be0] text-white disabled:opacity-50"
        >
          {editingTodo ? "Update Task" : "Create Task"}
        </button>
      </div>
    </div>
  );
};
