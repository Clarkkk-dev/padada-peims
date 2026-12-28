
import { useEffect, useState } from "react";

import Modal from "../../components/ui/Modal";

import {
  getCategories,
  createCategory,
  updateCategory,
  toggleCategoryStatus,
  deleteCategory,
} from "../../services/categoryService";

import {
  Tags,
  CheckCircle2,
  XCircle,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Loader2,
  X,
} from "lucide-react";

const EMPTY_FORM = {
  category_name: "",
  description: "",
};

const inputClass =
  "w-full border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-700 focus:ring-1 focus:ring-blue-700";

const labelClass =
  "mb-1.5 block text-sm font-semibold text-slate-700";

// CATEGORY STATUS BADGE
function getStatusClass(isActive) {
  return isActive
    ? "bg-green-100 text-green-800"
    : "bg-red-100 text-red-800";
}

export default function Categories() {
  const [categories, setCategories] = useState([]);

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);

  // LOAD CATEGORIES
  async function loadCategories() {
    setLoading(true);
    setError("");

    try {
      const data = await getCategories();
      setCategories(data || []);
    } catch (err) {
      setError(err.message || "Failed to load categories.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  // CATEGORY SUMMARY
  const totalCategories = categories.length;

  const activeCategories = categories.filter(
    (category) => category.is_active
  ).length;

  const inactiveCategories = categories.filter(
    (category) => !category.is_active
  ).length;

  // FORM INPUT HANDLER
  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  // OPEN ADD FORM
  function handleAdd() {
    setEditingId(null);
    setForm(EMPTY_FORM);

    setError("");
    setSuccess("");

    setShowForm(true);
  }

  // OPEN EDIT FORM
  function handleEdit(category) {
    setEditingId(category.id);

    setForm({
      category_name: category.category_name || "",
      description: category.description || "",
    });

    setError("");
    setSuccess("");

    setShowForm(true);
  }

  // CLOSE FORM
  function closeForm() {
    if (saving) return;

    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  // SAVE OR UPDATE CATEGORY
  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.category_name.trim()) {
      setError("Category name is required.");
      return;
    }

    setSaving(true);

    try {
      const categoryData = {
        category_name: form.category_name.trim(),
        description: form.description.trim(),
      };

      if (editingId) {
        await updateCategory(editingId, categoryData);
        setSuccess("Category updated successfully.");
      } else {
        await createCategory(categoryData);
        setSuccess("Category created successfully.");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);

      await loadCategories();
    } catch (err) {
      setError(err.message || "Failed to save category.");
    } finally {
      setSaving(false);
    }
  }

  // ACTIVATE OR DEACTIVATE CATEGORY
  async function handleToggleStatus(category) {
    const action = category.is_active ? "deactivate" : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${category.category_name}?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await toggleCategoryStatus(
        category.id,
        !category.is_active
      );

      setSuccess(`Category ${action}d successfully.`);
      await loadCategories();
    } catch (err) {
      setError(err.message || "Failed to update category status.");
    }
  }

  // DELETE CATEGORY
  async function handleDelete(category) {
    const confirmed = window.confirm(
      `WARNING: You are about to permanently delete "${category.category_name}".\n\nThis action cannot be undone.\n\nContinue?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await deleteCategory(category.id);

      if (editingId === category.id) {
        setForm(EMPTY_FORM);
        setEditingId(null);
        setShowForm(false);
      }

      setSuccess("Category deleted successfully.");
      await loadCategories();
    } catch (err) {
      setError(
        err.code === "23503"
          ? "Cannot delete this category because it is already being used by property records. Deactivate it instead."
          : err.message || "Failed to delete category."
      );
    }
  }

  return (
    <div className="space-y-5">

      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-4 border-l-4 border-yellow-400 pl-4 sm:flex-row sm:items-center">

        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#042352]">
            Category Management
          </h1>

          <p className="mt-1 text-sm text-slate-600">
            Manage property and equipment classifications in BRGY. LOWER KATIPUNAN - PEIMS.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-yellow-400 px-5 py-3 text-sm font-bold text-[#042352] shadow-sm transition hover:bg-yellow-300"
        >
          <Plus size={18} strokeWidth={2.5} />
          Add Category
        </button>

      </div>

      {/* NOTIFICATIONS */}
      {error && (
        <div className="flex items-start justify-between border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">

          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
          >
            <X size={16} />
          </button>

        </div>
      )}

      {success && (
        <div className="flex items-start justify-between border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">

          <span>{success}</span>

          <button
            type="button"
            onClick={() => setSuccess("")}
          >
            <X size={16} />
          </button>

        </div>
      )}

      {/* CATEGORY SUMMARY */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        {/* TOTAL CATEGORIES */}
        <div className="border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Total Categories
            </p>

            <Tags size={50} className="text-[#042352]" />
          </div>

          <p className="mt-2 text-2xl font-bold text-[#042352]">
            {totalCategories}
          </p>
        </div>

        {/* ACTIVE CATEGORIES */}
        <div className="border border-green-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Active Categories
            </p>

            <CheckCircle2 size={50} className="text-green-700" />
          </div>

          <p className="mt-2 text-2xl font-bold text-green-700">
            {activeCategories}
          </p>
        </div>

        {/* INACTIVE CATEGORIES */}
        <div className="border border-red-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Inactive Categories
            </p>

            <XCircle size={50} className="text-red-700" />
          </div>

          <p className="mt-2 text-2xl font-bold text-red-700">
            {inactiveCategories}
          </p>
        </div>

      </div>

      {/* REGISTERED CATEGORIES TABLE */}
      <div className="overflow-hidden border border-slate-200 bg-white shadow-sm">

        {/* TABLE HEADER */}
        <div className="flex flex-col justify-between gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center">

          <div>
            <h2 className="font-bold text-[#042352]">
              Registered Categories
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Showing {categories.length} registered categor{categories.length !== 1 ? "ies" : "y"}
            </p>
          </div>

          <button
            type="button"
            onClick={loadCategories}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

        </div>

        {/* LOADING */}
        {loading ? (

          <div className="flex min-h-[250px] items-center justify-center">
            <div className="text-center">

              <RefreshCw
                size={24}
                className="mx-auto animate-spin text-blue-800"
              />

              <p className="mt-3 text-sm text-slate-500">
                Loading categories...
              </p>

            </div>
          </div>

        ) : categories.length === 0 ? (

          /* EMPTY STATE */
          <div className="px-6 py-16 text-center">

            <Tags
              size={38}
              className="mx-auto mb-3 text-slate-300"
            />

            <p className="font-semibold text-slate-700">
              No categories registered yet.
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Add a category to begin classifying your barangay property and equipment.
            </p>

          </div>

        ) : (

          /* CATEGORY TABLE */
          <div className="overflow-x-auto">

            <table className="w-full min-w-[850px] text-left text-sm">

              {/* TABLE COLUMNS */}
              <thead className="bg-[#042352] text-xs uppercase tracking-wide text-white">
                <tr>

                  <th className="w-14 px-4 py-4 text-center">
                    #
                  </th>

                  <th className="px-4 py-4">
                    Category Name
                  </th>

                  <th className="px-4 py-4">
                    Description
                  </th>

                  <th className="px-4 py-4 text-center">
                    Status
                  </th>

                  <th className="w-44 px-4 py-4 text-center">
                    Actions
                  </th>

                </tr>
              </thead>

              {/* TABLE ROWS */}
              <tbody className="divide-y divide-slate-100">

                {categories.map((category, index) => (
                  <tr
                    key={category.id}
                    className="transition hover:bg-blue-50/50"
                  >

                    {/* ROW NUMBER */}
                    <td className="px-4 py-4 text-center text-slate-500">
                      {index + 1}
                    </td>

                    {/* CATEGORY NAME */}
                    <td className="px-4 py-4">
                      <p className="font-semibold text-slate-800">
                        {category.category_name}
                      </p>
                    </td>

                    {/* DESCRIPTION */}
                    <td className="px-4 py-4 text-slate-600">
                      {category.description || "No description provided"}
                    </td>

                    {/* STATUS */}
                    <td className="px-4 py-4 text-center">
                      <span
                        className={`inline-flex items-center rounded-md px-3 py-1 text-xs font-semibold ${getStatusClass(category.is_active)}`}
                      >
                        {category.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    {/* ACTIONS */}
                    <td className="px-4 py-4">

                      <div className="flex items-center justify-center gap-2">

                        {/* EDIT */}
                        <button
                          type="button"
                          onClick={() => handleEdit(category)}
                          title="Edit Category"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-blue-600 text-white transition hover:bg-blue-700"
                        >
                          <Pencil size={15} />
                        </button>

                        {/* ACTIVATE / DEACTIVATE */}
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(category)}
                          title={category.is_active ? "Deactivate Category" : "Reactivate Category"}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-white transition ${
                            category.is_active
                              ? "bg-amber-500 hover:bg-amber-600"
                              : "bg-green-600 hover:bg-green-700"
                          }`}
                        >
                          {category.is_active ? (
                            <XCircle size={15} />
                          ) : (
                            <CheckCircle2 size={15} />
                          )}
                        </button>

                        {/* DELETE */}
                        <button
                          type="button"
                          onClick={() => handleDelete(category)}
                          title="Delete Category"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-red-600 text-white transition hover:bg-red-700"
                        >
                          <Trash2 size={15} />
                        </button>

                      </div>

                    </td>

                  </tr>
                ))}

              </tbody>
            </table>

          </div>
        )}

        {/* TABLE FOOTER */}
        {!loading && categories.length > 0 && (
          <div className="flex flex-col justify-between gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-500 sm:flex-row">

            <span>
              Total registered categories:{" "}
              <strong className="text-slate-700">
                {totalCategories}
              </strong>
            </span>

            <span>
              Active:{" "}
              <strong className="text-green-700">
                {activeCategories}
              </strong>

              <span className="mx-2">|</span>

              Inactive:{" "}
              <strong className="text-red-700">
                {inactiveCategories}
              </strong>
            </span>

          </div>
        )}

      </div>

      {/* ADD / UPDATE CATEGORY MODAL */}
      <Modal
        isOpen={showForm}
        onClose={closeForm}
        title={editingId ? "Update Category" : "Add Category"}
        description={
          editingId
            ? "Update the category information."
            : "Enter the details of the property category."
        }
        size="md"
      >
        <form onSubmit={handleSubmit}>

          <div className="space-y-6 p-6">

            {/* CATEGORY INFORMATION */}
            <section>

              <div className="mb-4 border-b border-slate-200 pb-2">
                <h3 className="text-sm font-bold uppercase tracking-wide text-[#042352]">
                  Category Information
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Basic classification details.
                </p>
              </div>

              <div className="space-y-4">

                {/* CATEGORY NAME */}
                <div>
                  <label className={labelClass}>
                    Category Name <span className="text-red-600">*</span>
                  </label>

                  <input
                    type="text"
                    name="category_name"
                    value={form.category_name}
                    onChange={handleChange}
                    placeholder="Enter category name..."
                    maxLength={150}
                    className={inputClass}
                    required
                  />
                </div>

                {/* DESCRIPTION */}
                <div>
                  <label className={labelClass}>
                    Description
                  </label>

                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Enter category description..."
                    rows={3}
                    className={inputClass}
                  />
                </div>

              </div>
            </section>

          </div>

          {/* MODAL FOOTER */}
          <div className="flex justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">

            <button
              type="button"
              onClick={closeForm}
              disabled={saving}
              className="rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-md bg-yellow-400 px-5 py-2.5 text-sm font-bold text-[#042352] transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving && (
                <Loader2 size={16} className="animate-spin" />
              )}

              {saving
                ? "Saving..."
                : editingId
                  ? "Update Category"
                  : "Save Category"}
            </button>

          </div>

        </form>
      </Modal>

    </div>
  );
}
