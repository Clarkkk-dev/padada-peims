
import { useEffect, useMemo, useState } from "react";

import Modal from "../components/ui/Modal";

import {
  getPropertyRecords,
  createPropertyRecord,
  updatePropertyRecord,
  deletePropertyRecord,
} from "../services/inventoryService";

import { getActiveOffices } from "../services/officeService";
import { getActiveCategories } from "../services/categoryService";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  RefreshCw,
  Package,
  X,
  ChevronLeft,
  ChevronRight,
  PackageCheck,
  CheckCircle2,
  XCircle,
} from "lucide-react";

const ITEMS_PER_PAGE = 6;

const EMPTY_FORM = {
  office_id: "",
  category_id: "",
  property_name: "",
  unit_of_measure: "",
  unit_value: "0",
  balance_pec: "0",
  physical_count_serviceable: "0",
  physical_count_unserviceable: "0",
  remarks: "",
};

const inputClass =
  "w-full border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-700 focus:ring-1 focus:ring-blue-700";

const labelClass =
  "mb-1.5 block text-sm font-semibold text-slate-700";

// DETERMINE PROPERTY STATUS
function getRecordStatus(record) {
  const serviceable = Number(record.physical_count_serviceable || 0);
  const unserviceable = Number(record.physical_count_unserviceable || 0);

  if (serviceable > 0 && unserviceable > 0) {
    return "Mixed";
  }

  if (serviceable > 0) {
    return "Serviceable";
  }

  if (unserviceable > 0) {
    return "Unserviceable";
  }

  return "No Count";
}

// STATUS BADGE COLORS
function getStatusClass(status) {
  switch (status) {
    case "Serviceable":
      return "bg-green-100 text-green-800";

    case "Unserviceable":
      return "bg-red-100 text-red-800";

    case "Mixed":
      return "bg-amber-100 text-amber-800";

    default:
      return "bg-slate-100 text-slate-600";
  }
}

export default function Inventory() {
  const [records, setRecords] = useState([]);
  const [offices, setOffices] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [search, setSearch] = useState("");
  const [officeFilter, setOfficeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // PAGINATION
  const [currentPage, setCurrentPage] = useState(1);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  // LOAD INVENTORY DATA
  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [inventoryData, officeData, categoryData] =
        await Promise.all([
          getPropertyRecords(),
          getActiveOffices(),
          getActiveCategories(),
        ]);

      setRecords(inventoryData || []);
      setOffices(officeData || []);
      setCategories(categoryData || []);
    } catch (err) {
      setError(err.message || "Failed to load inventory data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // SEARCH AND FILTER
  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        record.property_name?.toLowerCase().includes(searchText) ||
        record.offices?.office_name?.toLowerCase().includes(searchText) ||
        record.categories?.category_name?.toLowerCase().includes(searchText);

      const matchesOffice =
        officeFilter === "all" ||
        record.office_id === officeFilter;

      const matchesStatus =
        statusFilter === "all" ||
        getRecordStatus(record).toLowerCase() === statusFilter;

      return matchesSearch && matchesOffice && matchesStatus;
    });
  }, [records, search, officeFilter, statusFilter]);

  // RESET TO PAGE 1 WHEN SEARCH OR FILTER CHANGES
  useEffect(() => {
    setCurrentPage(1);
  }, [search, officeFilter, statusFilter]);

  // PAGINATION CALCULATIONS
  const totalPages = Math.max(
    1,
    Math.ceil(filteredRecords.length / ITEMS_PER_PAGE)
  );

  // PREVENT INVALID PAGE AFTER RECORD DELETION
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = Math.min(
    startIndex + ITEMS_PER_PAGE,
    filteredRecords.length
  );

  const paginatedRecords = filteredRecords.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  // OPEN ADD FORM
  function handleAdd() {
    setEditingId(null);

    setForm({
      ...EMPTY_FORM,
      office_id: offices[0]?.id || "",
      category_id: categories[0]?.id || "",
    });

    setFormError("");
    setError("");
    setMessage("");
    setShowForm(true);
  }

  // OPEN EDIT FORM
  function handleEdit(record) {
    setEditingId(record.id);

    setForm({
      office_id: record.office_id || "",
      category_id: record.category_id || "",
      property_name: record.property_name || "",
      unit_of_measure: record.unit_of_measure || "",
      unit_value: String(record.unit_value ?? 0),
      balance_pec: String(record.balance_pec ?? 0),
      physical_count_serviceable: String(
        record.physical_count_serviceable ?? 0
      ),
      physical_count_unserviceable: String(
        record.physical_count_unserviceable ?? 0
      ),
      remarks: record.remarks || "",
    });

    setFormError("");
    setError("");
    setMessage("");
    setShowForm(true);
  }

  // FORM INPUT HANDLER
  function handleFormChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // AUTOMATIC PHYSICAL COUNT
  const totalPhysicalCount =
    Number(form.physical_count_serviceable || 0) +
    Number(form.physical_count_unserviceable || 0);

  // CLOSE FORM
  function closeForm() {
    if (saving) return;

    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError("");
  }

  // SAVE OR UPDATE PROPERTY
  async function handleSubmit(event) {
    event.preventDefault();

    setFormError("");
    setError("");
    setMessage("");

    if (
      !form.office_id ||
      !form.category_id ||
      !form.property_name.trim() ||
      !form.unit_of_measure.trim()
    ) {
      setFormError("Please complete all required fields.");
      return;
    }

    const numericFields = [
      form.unit_value,
      form.balance_pec,
      form.physical_count_serviceable,
      form.physical_count_unserviceable,
    ];

    if (
      numericFields.some(
        (value) =>
          value === "" || !Number.isFinite(Number(value))
      )
    ) {
      setFormError("Please enter valid numeric values.");
      return;
    }

    if (numericFields.some((value) => Number(value) < 0)) {
      setFormError("Values and quantities cannot be negative.");
      return;
    }

    const quantityFields = [
      form.balance_pec,
      form.physical_count_serviceable,
      form.physical_count_unserviceable,
    ];

    if (
      quantityFields.some(
        (value) => !Number.isInteger(Number(value))
      )
    ) {
      setFormError("Property quantities must be whole numbers.");
      return;
    }

    setSaving(true);

    try {
      if (editingId) {
        await updatePropertyRecord(editingId, form);
        setMessage("Property record updated successfully.");
      } else {
        await createPropertyRecord(form);
        setMessage("Property record added successfully.");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);

      await loadData();
    } catch (err) {
      setFormError(err.message || "Failed to save property record.");
    } finally {
      setSaving(false);
    }
  }

  // DELETE PROPERTY
  async function handleDelete(record) {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${record.property_name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      await deletePropertyRecord(record.id);
      setMessage("Property record deleted successfully.");
      await loadData();
    } catch (err) {
      setError(err.message || "Failed to delete property record.");
    }
  }

  // TOTAL PHYSICAL UNITS IN FILTERED RECORDS
  const totalServiceable = filteredRecords.reduce(
    (sum, record) =>
      sum + Number(record.physical_count_serviceable || 0),
    0
  );

  const totalUnserviceable = filteredRecords.reduce(
    (sum, record) =>
      sum + Number(record.physical_count_unserviceable || 0),
    0
  );

  const totalPhysicalUnits = totalServiceable + totalUnserviceable;

  return (
    <div className="space-y-5">

      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-4 border-l-4 border-yellow-400 pl-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#042352]">
            Inventory Management
          </h1>

          <p className="mt-1 text-sm text-slate-600">
            Manage and monitor all barangay properties and equipment.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={offices.length === 0 || categories.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-yellow-400 px-5 py-3 text-sm font-bold text-[#042352] shadow-sm transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={18} strokeWidth={2.5} />
          Add Property
        </button>
      </div>

      {/* NOTIFICATIONS */}
      {error && (
        <div className="flex items-start justify-between border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>

          <button onClick={() => setError("")} type="button">
            <X size={16} />
          </button>
        </div>
      )}

      {message && (
        <div className="flex items-start justify-between border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <span>{message}</span>

          <button onClick={() => setMessage("")} type="button">
            <X size={16} />
          </button>
        </div>
      )}

      {offices.length === 0 && (
        <div className="border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          No active offices found. Create or activate an office before adding property records.
        </div>
      )}

      {categories.length === 0 && (
        <div className="border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          No active categories found. Create or activate a category before adding property records.
        </div>
      )}

      {/* SEARCH AND FILTER TOOLBAR */}
      <div className="border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(220px,1fr)_220px_200px_auto]">

          {/* SEARCH */}
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search property..."
              className={`${inputClass} h-full pl-10`}
            />
          </div>

          {/* OFFICE FILTER */}
          <select
            value={officeFilter}
            onChange={(event) => setOfficeFilter(event.target.value)}
            className={inputClass}
          >
            <option value="all">All Offices</option>

            {offices.map((office) => (
              <option key={office.id} value={office.id}>
                {office.office_name}
              </option>
            ))}
          </select>

          {/* STATUS FILTER */}
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className={inputClass}
          >
            <option value="all">All Status</option>
            <option value="serviceable">Serviceable</option>
            <option value="unserviceable">Unserviceable</option>
            <option value="mixed">Mixed</option>
            <option value="no count">No Count</option>
          </select>

          {/* REFRESH */}
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

        </div>
      </div>

      {/* INVENTORY SUMMARY */}
      
{/* INVENTORY SUMMARY */}
<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

  {/* TOTAL PHYSICAL UNITS */}
  <div className="border border-slate-200 bg-white p-4 shadow-sm">
    <div className="flex items-center justify-between">
      <p className="text-sm text-slate-500">
        Total Physical Units
      </p>

      <PackageCheck
        size={50}
        className="text-[#042352]"
      />
    </div>

    <p className="mt-2 text-2xl font-bold text-[#042352]">
      {totalPhysicalUnits}
    </p>
  </div>

  {/* SERVICEABLE UNITS */}
  <div className="border border-green-200 bg-white p-4 shadow-sm">
    <div className="flex items-center justify-between">
      <p className="text-sm text-slate-500">
        Serviceable Units
      </p>

      <CheckCircle2
        size={50}
        className="text-green-700"
      />
    </div>

    <p className="mt-2 text-2xl font-bold text-green-700">
      {totalServiceable}
    </p>
  </div>

  {/* UNSERVICEABLE UNITS */}
  <div className="border border-red-200 bg-white p-4 shadow-sm">
    <div className="flex items-center justify-between">
      <p className="text-sm text-slate-500">
        Unserviceable Units
      </p>

      <XCircle
        size={50}
        className="text-red-700"
      />
    </div>

    <p className="mt-2 text-2xl font-bold text-red-700">
      {totalUnserviceable}
    </p>
  </div>

</div>


      {/* INVENTORY TABLE */}
      <div className="overflow-hidden border border-slate-200 bg-white shadow-sm">

        {/* TABLE HEADER */}
        <div className="flex flex-col justify-between gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-[#042352]">
              Property Records
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Showing {filteredRecords.length} of {records.length} records
            </p>
          </div>

          <div className="text-xs font-medium text-slate-500">
            {offices.length} Active Office{offices.length !== 1 ? "s" : ""}
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-[250px] items-center justify-center">
            <div className="text-center">
              <RefreshCw
                size={24}
                className="mx-auto animate-spin text-blue-800"
              />

              <p className="mt-3 text-sm text-slate-500">
                Loading inventory records...
              </p>
            </div>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <Package
              size={38}
              className="mx-auto mb-3 text-slate-300"
            />

            <p className="font-semibold text-slate-700">
              No property records found.
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Add a property or adjust your search and filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left text-sm">

              {/* TABLE COLUMNS */}
              <thead className="bg-[#042352] text-xs uppercase tracking-wide text-white">
                <tr>
                  <th className="w-14 px-4 py-4 text-center">#</th>
                  <th className="px-4 py-4">Description</th>
                  <th className="px-4 py-4">Category</th>
                  <th className="px-4 py-4">Office</th>
                  <th className="px-4 py-4 text-center">Serviceable</th>
                  <th className="px-4 py-4 text-center">Unserviceable</th>
                  <th className="px-4 py-4 text-center">Status</th>
                  <th className="w-28 px-4 py-4 text-center">Action</th>
                </tr>
              </thead>

              {/* TABLE ROWS */}
              <tbody className="divide-y divide-slate-100">

                {paginatedRecords.map((record, index) => {
                  const status = getRecordStatus(record);

                  const serviceable = Number(
                    record.physical_count_serviceable || 0
                  );

                  const unserviceable = Number(
                    record.physical_count_unserviceable || 0
                  );

                  const total = serviceable + unserviceable;

                  return (
                    <tr
                      key={record.id}
                      className="transition hover:bg-blue-50/50"
                    >
                      {/* ROW NUMBER */}
                      <td className="px-4 py-4 text-center text-slate-500">
                        {startIndex + index + 1}
                      </td>

                      {/* DESCRIPTION */}
                      <td className="px-4 py-4">
                        <p className="font-semibold text-slate-800">
                          {record.property_name}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {record.unit_of_measure} · {total} physical unit{total !== 1 ? "s" : ""}
                        </p>
                      </td>

                      {/* CATEGORY */}
                      <td className="px-4 py-4 text-slate-600">
                        {record.categories?.category_name || "—"}
                      </td>

                      {/* OFFICE */}
                      <td className="px-4 py-4 text-slate-600">
                        {record.offices?.office_name || "—"}
                      </td>

                      {/* SERVICEABLE COUNT */}
                      <td className="px-4 py-4 text-center">
                        <span className="inline-flex min-w-10 items-center justify-center rounded-md bg-green-100 px-3 py-1.5 text-sm font-bold text-green-800">
                          {serviceable}
                        </span>
                      </td>

                      {/* UNSERVICEABLE COUNT */}
                      <td className="px-4 py-4 text-center">
                        <span className="inline-flex min-w-10 items-center justify-center rounded-md bg-red-100 px-3 py-1.5 text-sm font-bold text-red-800">
                          {unserviceable}
                        </span>
                      </td>

                      {/* STATUS */}
                      <td className="px-4 py-4 text-center">
                        <span
                          className={`inline-flex items-center rounded-md px-3 py-1 text-xs font-semibold ${getStatusClass(status)}`}
                        >
                          {status}
                        </span>
                      </td>

                      {/* ACTIONS */}
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-center gap-2">

                          <button
                            type="button"
                            onClick={() => handleEdit(record)}
                            title="Edit Property"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-blue-600 text-white transition hover:bg-blue-700"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(record)}
                            title="Delete Property"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-red-600 text-white transition hover:bg-red-700"
                          >
                            <Trash2 size={15} />
                          </button>

                        </div>
                      </td>
                    </tr>
                  );
                })}

              </tbody>
            </table>
          </div>
        )}

        {/* TABLE FOOTER */}
        {!loading && filteredRecords.length > 0 && (
          <div className="flex flex-col justify-between gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-500 sm:flex-row">
            <span>
              Showing {startIndex + 1}–{endIndex} of {filteredRecords.length} property records
            </span>

            <span>
              Total physical units:{" "}
              <strong className="text-slate-700">
                {totalPhysicalUnits}
              </strong>
            </span>
          </div>
        )}

        {/* PAGINATION */}
        {!loading && filteredRecords.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-200 bg-white px-5 py-4 sm:flex-row">

            <p className="text-xs font-medium text-slate-500">
              Page {currentPage} of {totalPages}
            </p>

            <div className="flex items-center gap-1.5">

              {/* PREVIOUS BUTTON */}
              <button
                type="button"
                onClick={() =>
                  setCurrentPage((previous) => Math.max(previous - 1, 1))
                }
                disabled={currentPage === 1}
                className="inline-flex h-9 items-center gap-1 rounded-md border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} />
                <span>Previous</span>
              </button>

              {/* PAGE NUMBERS */}
              {Array.from(
                { length: totalPages },
                (_, index) => index + 1
              ).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  aria-current={currentPage === page ? "page" : undefined}
                  className={`h-9 min-w-9 rounded-md border px-3 text-sm font-bold transition ${
                    currentPage === page
                      ? "border-yellow-400 bg-yellow-400 text-[#042352] shadow-sm"
                      : "border-slate-300 bg-white text-slate-600 hover:border-yellow-400 hover:bg-yellow-50"
                  }`}
                >
                  {page}
                </button>
              ))}

              {/* NEXT BUTTON */}
              <button
                type="button"
                onClick={() =>
                  setCurrentPage((previous) =>
                    Math.min(previous + 1, totalPages)
                  )
                }
                disabled={currentPage === totalPages}
                className="inline-flex h-9 items-center gap-1 rounded-md border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span>Next</span>
                <ChevronRight size={16} />
              </button>

            </div>
          </div>
        )}

      </div>

      {/* ADD / UPDATE PROPERTY MODAL */}
      <Modal
        isOpen={showForm}
        onClose={closeForm}
        title={editingId ? "Update Property" : "Add Property"}
        description={
          editingId
            ? "Update property information and physical condition quantities."
            : "Enter the details of the property or equipment."
        }
        size="lg"
      >
        <form onSubmit={handleSubmit}>
          <div className="space-y-6 p-6">

            {formError && (
              <div className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {formError}
              </div>
            )}

            {/* PROPERTY INFORMATION */}
            <section>
              <div className="mb-4 border-b border-slate-200 pb-2">
                <h3 className="text-sm font-bold uppercase tracking-wide text-[#042352]">
                  Property Information
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Basic identification and classification.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                <div>
                  <label className={labelClass}>
                    Office <span className="text-red-600">*</span>
                  </label>

                  <select
                    name="office_id"
                    value={form.office_id}
                    onChange={handleFormChange}
                    className={inputClass}
                    required
                  >
                    <option value="">Select Office</option>

                    {offices.map((office) => (
                      <option key={office.id} value={office.id}>
                        {office.office_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>
                    Category <span className="text-red-600">*</span>
                  </label>

                  <select
                    name="category_id"
                    value={form.category_id}
                    onChange={handleFormChange}
                    className={inputClass}
                    required
                  >
                    <option value="">Select Category</option>

                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.category_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>
                    Property Description <span className="text-red-600">*</span>
                  </label>

                  <input
                    type="text"
                    name="property_name"
                    value={form.property_name}
                    onChange={handleFormChange}
                    className={inputClass}
                    placeholder="Enter property description..."
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Unit of Measure <span className="text-red-600">*</span>
                  </label>

                  <input
                    type="text"
                    name="unit_of_measure"
                    value={form.unit_of_measure}
                    onChange={handleFormChange}
                    className={inputClass}
                    placeholder="e.g. Unit, Piece, Set"
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Unit Value (₱) <span className="text-red-600">*</span>
                  </label>

                  <input
                    type="number"
                    name="unit_value"
                    min="0"
                    step="0.01"
                    value={form.unit_value}
                    onChange={handleFormChange}
                    className={inputClass}
                    required
                  />
                </div>

              </div>
            </section>

            {/* INVENTORY DETAILS */}
            <section>
              <div className="mb-4 border-b border-slate-200 pb-2">
                <h3 className="text-sm font-bold uppercase tracking-wide text-[#042352]">
                  Inventory Details
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Record the PEC balance and actual physical quantities.
                </p>
              </div>

              <div className="mb-5">
                <label className={labelClass}>
                  Balance per PEC <span className="text-red-600">*</span>
                </label>

                <input
                  type="number"
                  name="balance_pec"
                  min="0"
                  step="1"
                  value={form.balance_pec}
                  onChange={handleFormChange}
                  className={inputClass}
                  required
                />

                <p className="mt-1 text-xs text-slate-500">
                  Total quantity recorded in the official property record.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                {/* SERVICEABLE */}
                <div className="border border-green-200 bg-green-50 p-4">
                  <label className="mb-2 block text-sm font-semibold text-green-800">
                    Physical Serviceable
                  </label>

                  <input
                    type="number"
                    name="physical_count_serviceable"
                    min="0"
                    step="1"
                    value={form.physical_count_serviceable}
                    onChange={handleFormChange}
                    className={inputClass}
                    required
                  />

                  <p className="mt-2 text-xs text-green-700">
                    Actual usable items found.
                  </p>
                </div>

                {/* UNSERVICEABLE */}
                <div className="border border-red-200 bg-red-50 p-4">
                  <label className="mb-2 block text-sm font-semibold text-red-800">
                    Physical Unserviceable
                  </label>

                  <input
                    type="number"
                    name="physical_count_unserviceable"
                    min="0"
                    step="1"
                    value={form.physical_count_unserviceable}
                    onChange={handleFormChange}
                    className={inputClass}
                    required
                  />

                  <p className="mt-2 text-xs text-red-700">
                    Actual broken or unusable items found.
                  </p>
                </div>

              </div>

              {/* AUTOMATIC TOTAL */}
              <div className="mt-4 border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-medium text-slate-500">
                  Total Physical Count
                </p>

                <p className="mt-1 text-3xl font-bold text-[#042352]">
                  {totalPhysicalCount}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Serviceable + Unserviceable
                </p>

                {totalPhysicalCount === Number(form.balance_pec || 0) ? (
                  <p className="mt-3 text-sm font-semibold text-green-700">
                    Total quantity matches the PEC balance.
                  </p>
                ) : (
                  <p className="mt-3 text-sm font-semibold text-amber-700">
                    Total quantity differs from the PEC balance.
                  </p>
                )}
              </div>
            </section>

            {/* REMARKS */}
            <section>
              <div className="mb-3 border-b border-slate-200 pb-2">
                <h3 className="text-sm font-bold uppercase tracking-wide text-[#042352]">
                  Remarks
                </h3>
              </div>

              <textarea
                name="remarks"
                value={form.remarks}
                onChange={handleFormChange}
                rows={3}
                className={inputClass}
                placeholder="Enter source, donation details, or other remarks..."
              />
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
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Property"
                  : "Save Property"}
            </button>

          </div>
        </form>
      </Modal>

    </div>
  );
}
