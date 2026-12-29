
import { useEffect, useState } from "react";

import Modal from "../../components/ui/Modal";

import {
  getOffices,
  createOffice,
  updateOffice,
  toggleOfficeStatus,
  deleteOffice,
} from "../../services/officeService";

import {
  Plus,
  Building2,
  CheckCircle2,
  XCircle,
  Pencil,
  Trash2,
  RefreshCw,
  X,
  MapPin,
} from "lucide-react";

const EMPTY_FORM = {
  office_name: "",
  address: "",
};

const inputClass =
  "w-full border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-700 focus:ring-1 focus:ring-blue-700";

const labelClass =
  "mb-1.5 block text-sm font-semibold text-slate-700";

// OFFICE STATUS BADGE
function getStatusClass(isActive) {
  return isActive
    ? "bg-green-100 text-green-800"
    : "bg-red-100 text-red-800";
}

export default function Offices() {
  const [offices, setOffices] = useState([]);

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);

  // LOAD OFFICES
  async function loadOffices() {
    setLoading(true);
    setError("");

    try {
      const data = await getOffices();
      setOffices(data || []);
    } catch (err) {
      setError(err.message || "Failed to load offices.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOffices();
  }, []);

  // OFFICE SUMMARY
  const totalOffices = offices.length;

  const activeOffices = offices.filter(
    (office) => office.is_active
  ).length;

  const inactiveOffices = offices.filter(
    (office) => !office.is_active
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
  function handleEdit(office) {
    setEditingId(office.id);

    setForm({
      office_name: office.office_name || "",
      address: office.address || "",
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

  // SAVE OR UPDATE OFFICE
  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.office_name.trim()) {
      setError("Office name is required.");
      return;
    }

    setSaving(true);

    try {
      const officeData = {
        office_name: form.office_name.trim(),
        address: form.address.trim(),
      };

      if (editingId) {
        await updateOffice(editingId, officeData);
        setSuccess("Office updated successfully.");
      } else {
        await createOffice(officeData);
        setSuccess("Office added successfully.");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);

      await loadOffices();
    } catch (err) {
      setError(err.message || "Unable to save office.");
    } finally {
      setSaving(false);
    }
  }

  // ACTIVATE OR DEACTIVATE OFFICE
  async function handleToggleStatus(office) {
    const action = office.is_active ? "deactivate" : "reactivate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${office.office_name}?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await toggleOfficeStatus(office.id, !office.is_active);

      setSuccess(`Office ${action}d successfully.`);
      await loadOffices();
    } catch (err) {
      setError(err.message || "Unable to update office status.");
    }
  }

  // DELETE OFFICE
  async function handleDelete(office) {
    const confirmed = window.confirm(
      `WARNING: You are about to permanently delete "${office.office_name}".\n\nThis action cannot be undone.\n\nContinue?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await deleteOffice(office.id);

      if (editingId === office.id) {
        setForm(EMPTY_FORM);
        setEditingId(null);
        setShowForm(false);
      }

      setSuccess("Office deleted successfully.");
      await loadOffices();
    } catch (err) {
      setError(
        err.code === "23503"
          ? "Cannot delete this office because it is being used by property records or signatories. Deactivate it instead."
          : err.message || "Unable to delete office."
      );
    }
  }

  return (
    <div className="space-y-5">

      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-4 border-l-4 border-yellow-400 pl-4 sm:flex-row sm:items-center">

        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#042352]">
            Office Management
          </h1>

          <p className="mt-1 text-sm text-slate-600">
            Manage and monitor the offices registered in BRGY. LOWER KATIPUNAN - PEIMS.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-yellow-400 px-5 py-3 text-sm font-bold text-[#042352] shadow-sm transition hover:bg-yellow-300"
        >
          <Plus size={18} strokeWidth={2.5} />
          Add Office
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

      {/* OFFICE SUMMARY */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        {/* TOTAL OFFICES */}
        <div className="border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Total Offices
            </p>

            <Building2 size={50} className="text-[#042352]" />
          </div>

          <p className="mt-2 text-2xl font-bold text-[#042352]">
            {totalOffices}
          </p>
        </div>

        {/* ACTIVE OFFICES */}
        <div className="border border-green-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Active Offices
            </p>

            <CheckCircle2 size={50} className="text-green-700" />
          </div>

          <p className="mt-2 text-2xl font-bold text-green-700">
            {activeOffices}
          </p>
        </div>

        {/* INACTIVE OFFICES */}
        <div className="border border-red-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Inactive Offices
            </p>

            <XCircle size={50} className="text-red-700" />
          </div>

          <p className="mt-2 text-2xl font-bold text-red-700">
            {inactiveOffices}
          </p>
        </div>

      </div>

      {/* REGISTERED OFFICES TABLE */}
      <div className="overflow-hidden border border-slate-200 bg-white shadow-sm">

        {/* TABLE HEADER */}
        <div className="flex flex-col justify-between gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center">

          <div>
            <h2 className="font-bold text-[#042352]">
              Registered Offices
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Showing {offices.length} registered office{offices.length !== 1 ? "s" : ""}
            </p>
          </div>

          <button
            type="button"
            onClick={loadOffices}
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
                Loading offices...
              </p>
            </div>
          </div>

        ) : offices.length === 0 ? (

          /* EMPTY STATE */
          <div className="px-6 py-16 text-center">
            <Building2
              size={38}
              className="mx-auto mb-3 text-slate-300"
            />

            <p className="font-semibold text-slate-700">
              No offices registered yet.
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Add an office to begin managing your barangay facilities.
            </p>
          </div>

        ) : (

          /* OFFICE TABLE */
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">

              {/* TABLE COLUMNS */}
              <thead className="bg-[#042352] text-xs uppercase tracking-wide text-white">
                <tr>
                  <th className="w-14 px-4 py-4 text-center">#</th>
                  <th className="px-4 py-4">Office Name</th>
                  <th className="px-4 py-4">Office Address</th>
                  <th className="px-4 py-4 text-center">Status</th>
                  <th className="w-44 px-4 py-4 text-center">Actions</th>
                </tr>
              </thead>

              {/* TABLE ROWS */}
              <tbody className="divide-y divide-slate-100">

                {offices.map((office, index) => (
                  <tr
                    key={office.id}
                    className="transition hover:bg-blue-50/50"
                  >

                    {/* ROW NUMBER */}
                    <td className="px-4 py-4 text-center text-slate-500">
                      {index + 1}
                    </td>

                    {/* OFFICE NAME */}
                    <td className="px-4 py-4">
                      <p className="font-semibold text-slate-800">
                        {office.office_name}
                      </p>
                    </td>

                    {/* ADDRESS */}
                    <td className="px-4 py-4 text-slate-600">
                      <div className="flex items-start gap-2">
                        <MapPin
                          size={15}
                          className="mt-0.5 shrink-0 text-slate-400"
                        />

                        <span>
                          {office.address || "No address provided"}
                        </span>
                      </div>
                    </td>

                    {/* STATUS */}
                    <td className="px-4 py-4 text-center">
                      <span
                        className={`inline-flex items-center rounded-md px-3 py-1 text-xs font-semibold ${getStatusClass(office.is_active)}`}
                      >
                        {office.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    {/* ACTIONS */}
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-center gap-2">

                        {/* EDIT */}
                        <button
                          type="button"
                          onClick={() => handleEdit(office)}
                          title="Edit Office"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-blue-600 text-white transition hover:bg-blue-700"
                        >
                          <Pencil size={15} />
                        </button>

                        {/* ACTIVATE / DEACTIVATE */}
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(office)}
                          title={office.is_active ? "Deactivate Office" : "Reactivate Office"}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-white transition ${
                            office.is_active
                              ? "bg-amber-500 hover:bg-amber-600"
                              : "bg-green-600 hover:bg-green-700"
                          }`}
                        >
                          {office.is_active ? (
                            <XCircle size={15} />
                          ) : (
                            <CheckCircle2 size={15} />
                          )}
                        </button>

                        {/* DELETE */}
                        <button
                          type="button"
                          onClick={() => handleDelete(office)}
                          title="Delete Office"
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
        {!loading && offices.length > 0 && (
          <div className="flex flex-col justify-between gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-500 sm:flex-row">

            <span>
              Total registered offices:{" "}
              <strong className="text-slate-700">
                {totalOffices}
              </strong>
            </span>

            <span>
              Active:{" "}
              <strong className="text-green-700">
                {activeOffices}
              </strong>

              <span className="mx-2">|</span>

              Inactive:{" "}
              <strong className="text-red-700">
                {inactiveOffices}
              </strong>
            </span>

          </div>
        )}

      </div>

      {/* ADD / UPDATE OFFICE MODAL */}
      <Modal
        isOpen={showForm}
        onClose={closeForm}
        title={editingId ? "Update Office" : "Add Office"}
        description={
          editingId
            ? "Update the office information."
            : "Enter the details of the office to register it in LOWER KATIPUNAN - PEIMS."
        }
        size="md"
      >
        <form onSubmit={handleSubmit}>

          <div className="space-y-6 p-6">

            {/* OFFICE INFORMATION */}
            <section>
              <div className="mb-4 border-b border-slate-200 pb-2">
                <h3 className="text-sm font-bold uppercase tracking-wide text-[#042352]">
                  Office Information
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Basic identification and location details.
                </p>
              </div>

              <div className="space-y-4">

                {/* OFFICE NAME */}
                <div>
                  <label className={labelClass}>
                    Office Name <span className="text-red-600">*</span>
                  </label>

                  <input
                    type="text"
                    name="office_name"
                    value={form.office_name}
                    onChange={handleChange}
                    placeholder="Enter office name..."
                    maxLength={150}
                    className={inputClass}
                    required
                  />
                </div>

                {/* OFFICE ADDRESS */}
                <div>
                  <label className={labelClass}>
                    Office Address
                  </label>

                  <textarea
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Enter office address..."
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
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Office"
                  : "Save Office"}
            </button>

          </div>

        </form>
      </Modal>

    </div>
  );
}
