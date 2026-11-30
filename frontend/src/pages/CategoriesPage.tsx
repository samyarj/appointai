import React, { useState, useEffect } from "react";
import { categoryAPI } from "../api";
import { useRefresh } from "../contexts/RefreshContext";
import { useToast } from "../contexts/ToastContext";
import type { Category } from "../types";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { formatDisplayDate } from "../utils/date";
import { Plus, X, Edit3, Trash2, Tag, Calendar, Layers } from "lucide-react";

const PALETTE = [
  "#2d5bff",
  "#10b981",
  "#f59e0b",
  "#e05a47",
  "#8b5cf6",
  "#06b6d4",
  "#84cc16",
  "#ec4899",
  "#64748b",
  "#141413",
];

const CategoriesPage: React.FC = () => {
  const { refreshKey } = useRefresh();
  const toast = useToast();

  const [categories, setCategories] = useState<Category[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [sortBy, setSortBy] = useState<"name" | "usage" | "created">("name");
  const [newCategory, setNewCategory] = useState({
    name: "",
    color: "#2d5bff",
    description: "",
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

  const loadCategories = async () => {
    try {
      const data = await categoryAPI.getCategories();
      setCategories(data);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, [refreshKey]);

  const resetForm = () => {
    setShowAddForm(false);
    setEditingCategory(null);
    setNewCategory({ name: "", color: "#2d5bff", description: "" });
  };

  const handleSaveCategory = async () => {
    if (!newCategory.name.trim()) {
      toast.error("Category name cannot be empty.");
      return;
    }

    try {
      const payload = {
        name: newCategory.name.trim(),
        color: newCategory.color || "#2d5bff",
        description: newCategory.description.trim(),
      };
      if (editingCategory) {
        const updated = await categoryAPI.updateCategory(
          editingCategory.id,
          payload
        );
        setCategories(prev =>
          prev.map(c => (c.id === editingCategory.id ? updated : c))
        );
        toast.success("Category updated");
      } else {
        const created = await categoryAPI.createCategory(payload);
        setCategories(prev => [...prev, created]);
        toast.success("Category created");
      }
      resetForm();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to save category");
    }
  };

  const handleEditCategory = (cat: Category) => {
    setEditingCategory(cat);
    setNewCategory({
      name: cat.name,
      color: cat.color || "#2d5bff",
      description: cat.description || "",
    });
    setShowAddForm(true);
  };

  const handleDeleteCategory = (id: number) => {
    const cat = categories.find(c => c.id === id);
    setConfirmDialog({
      isOpen: true,
      title: "Delete Category",
      message: `Are you sure you want to delete "${cat?.name || "this category"}"? Categories currently in use cannot be deleted.`,
      onConfirm: async () => {
        try {
          await categoryAPI.deleteCategory(id);
          setCategories(prev => prev.filter(c => c.id !== id));
          toast.success("Category deleted");
        } catch (e: unknown) {
          toast.error(
            e instanceof Error ? e.message : "Failed to delete category"
          );
        } finally {
          setConfirmDialog(p => ({ ...p, isOpen: false }));
        }
      },
    });
  };

  const sortedCategories = [...categories].sort((a, b) => {
    if (sortBy === "usage") {
      return (b.usage_count || 0) - (a.usage_count || 0);
    }
    if (sortBy === "created") {
      const aDate = a.created_at || a.createdAt || "";
      const bDate = b.created_at || b.createdAt || "";
      return new Date(bDate).getTime() - new Date(aDate).getTime();
    }
    return a.name.localeCompare(b.name);
  });

  const totalUsage = categories.reduce((s, c) => s + (c.usage_count || 0), 0);
  const mostUsed = categories.reduce(
    (max, c) => ((c.usage_count || 0) > (max?.usage_count || 0) ? c : max),
    categories[0]
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Categories
          </h1>
          <p className="text-xs text-[#68665f] dark:text-[#9c9b94] mt-0.5">
            Color-code your schedule and tasks by life area or project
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
              <Plus className="w-3.5 h-3.5" /> Add Category
            </>
          )}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-[#17181c] rounded-2xl p-4 border border-[#e6e3da] dark:border-[#2a2d34]">
          <p className="text-xs font-medium text-[#68665f] dark:text-[#9c9b94]">
            Total Categories
          </p>
          <p className="mt-1 text-2xl font-bold font-mono-num">
            {categories.length}
          </p>
        </div>
        <div className="bg-white dark:bg-[#17181c] rounded-2xl p-4 border border-[#e6e3da] dark:border-[#2a2d34]">
          <p className="text-xs font-medium text-[#68665f] dark:text-[#9c9b94]">
            Total Tagged Items
          </p>
          <p className="mt-1 text-2xl font-bold font-mono-num text-[#2d5bff] dark:text-[#7da0ff]">
            {totalUsage}
          </p>
        </div>
        <div className="bg-white dark:bg-[#17181c] rounded-2xl p-4 border border-[#e6e3da] dark:border-[#2a2d34]">
          <p className="text-xs font-medium text-[#68665f] dark:text-[#9c9b94]">
            Most Used
          </p>
          <p className="mt-1 text-lg font-bold truncate">
            {mostUsed?.name || "None"}
          </p>
        </div>
        <div className="bg-white dark:bg-[#17181c] rounded-2xl p-4 border border-[#e6e3da] dark:border-[#2a2d34] flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-[#68665f] dark:text-[#9c9b94]">
              Sort Order
            </p>
            <select
              value={sortBy}
              onChange={e =>
                setSortBy(e.target.value as "name" | "usage" | "created")
              }
              className="mt-1 text-xs font-semibold bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="name">Alphabetical</option>
              <option value="usage">Most Used</option>
              <option value="created">Newest</option>
            </select>
          </div>
        </div>
      </div>

      {/* Form */}
      {showAddForm && (
        <div className="bg-white dark:bg-[#17181c] border border-[#2d5bff]/30 dark:border-[#4f77ff]/30 rounded-2xl p-6 shadow-sm animate-modal-in">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-bold">
                {editingCategory ? "Edit Category" : "Create Category"}
              </h2>
              <p className="text-xs text-[#68665f] dark:text-[#9c9b94]">
                Pick a label name and signature swatch
              </p>
            </div>
            <button
              onClick={resetForm}
              className="p-1.5 rounded-lg text-[#68665f] hover:bg-[#f1efe9] dark:hover:bg-[#202227]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Name *
              </label>
              <input
                type="text"
                maxLength={50}
                value={newCategory.name}
                onChange={e =>
                  setNewCategory({ ...newCategory, name: e.target.value })
                }
                placeholder="e.g., Deep Work, Health, Personal"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Color
              </label>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {PALETTE.map(color => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setNewCategory({ ...newCategory, color })}
                    className={`w-7 h-7 rounded-full transition-transform hover:scale-110 ${
                      newCategory.color === color
                        ? "ring-2 ring-offset-2 ring-[#2d5bff] dark:ring-offset-[#17181c] scale-110"
                        : ""
                    }`}
                    style={{ backgroundColor: color }}
                    aria-label={`Select color ${color}`}
                  />
                ))}
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1.5">
                Description
              </label>
              <textarea
                rows={2}
                value={newCategory.description}
                onChange={e =>
                  setNewCategory({
                    ...newCategory,
                    description: e.target.value,
                  })
                }
                placeholder="Optional description..."
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff] resize-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 mt-5 pt-4 border-t border-[#e6e3da] dark:border-[#2a2d34]">
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 rounded-xl text-xs font-semibold border border-[#e6e3da] dark:border-[#2a2d34] hover:bg-[#f1efe9] dark:hover:bg-[#202227]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveCategory}
              disabled={!newCategory.name.trim()}
              className="px-5 py-2 rounded-xl text-xs font-semibold bg-[#2d5bff] hover:bg-[#234be0] text-white disabled:opacity-50"
            >
              {editingCategory ? "Update Category" : "Create Category"}
            </button>
          </div>
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <div
              key={i}
              className="h-36 rounded-2xl bg-white dark:bg-[#17181c] border border-[#e6e3da] dark:border-[#2a2d34] animate-pulse"
            />
          ))}
        </div>
      ) : sortedCategories.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedCategories.map(category => {
            const color = category.color || "#2d5bff";
            const createdDate = category.created_at || category.createdAt;
            return (
              <div
                key={category.id}
                className="group bg-white dark:bg-[#17181c] rounded-2xl border border-[#e6e3da] dark:border-[#2a2d34] hover:border-[#d3cfc3] dark:hover:border-[#393d47] overflow-hidden transition-all flex flex-col"
              >
                <div
                  className="h-1.5 w-full"
                  style={{ backgroundColor: color }}
                />
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-8 h-8 rounded-xl shrink-0 flex items-center justify-center text-white shadow-2xs"
                        style={{ backgroundColor: color }}
                      >
                        <Tag className="w-4 h-4" />
                      </span>
                      <h3 className="text-base font-bold truncate">
                        {category.name}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleEditCategory(category)}
                        className="p-1.5 rounded-lg text-[#68665f] hover:text-[#2d5bff] hover:bg-[#f1efe9] dark:hover:bg-[#202227]"
                        title="Edit category"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(category.id)}
                        className="p-1.5 rounded-lg text-[#68665f] hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                        title="Delete category"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {category.description && (
                    <p className="mt-3 text-xs text-[#68665f] dark:text-[#9c9b94] leading-relaxed">
                      {category.description}
                    </p>
                  )}

                  <div className="mt-auto pt-4 mt-4 border-t border-[#e6e3da]/70 dark:border-[#2a2d34] flex items-center justify-between text-[11px] text-[#68665f] dark:text-[#9c9b94] font-mono-num">
                    <span className="inline-flex items-center gap-1">
                      <Layers className="w-3 h-3" />
                      {category.usage_count || 0} uses
                    </span>
                    {createdDate && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatDisplayDate(createdDate, "short")}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white dark:bg-[#17181c] rounded-2xl border border-dashed border-[#e6e3da] dark:border-[#2a2d34] py-14 text-center">
          <Tag className="w-10 h-10 mx-auto text-[#68665f]/50 mb-3" />
          <h3 className="text-sm font-semibold">No categories yet</h3>
          <p className="text-xs text-[#68665f] dark:text-[#9c9b94] mt-1 mb-4">
            Create categories to color-code your calendar events and tasks.
          </p>
          <button
            onClick={() => setShowAddForm(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2d5bff] text-white text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" /> Create Category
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

export default CategoriesPage;
