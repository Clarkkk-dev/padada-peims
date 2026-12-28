
import { useEffect, useMemo, useState } from "react";

import Modal from "../../components/ui/Modal";

import {
  getSignatories,
  createSignatory,
  updateSignatory,
  toggleSignatoryStatus,
  deleteSignatory,
} from "../../services/signatoryService";

import { getActiveOffices } from "../../services/officeService";

import {
  Users,
  CheckCircle2,
  XCircle,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  X,
  UserRound,
  Building2,
} from "lucide-react";

const EMPTY_FORM = {
  office_id: "",
  signatory_name: "",
  position: "",
};

const inputClass =
  "w-full border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-700 focus:ring-1 focus:ring-blue-700";

const labelClass =
  "mb-1.5 block text-sm font-semibold text-slate-700";

// SIGNATORY STATUS BADGE
function getStatusClass(isActive) {
  return isActive
    ? "bg-green-100 text-green-800"
    : "bg-red-100 text-red-800";
}

export default function Signatories() {
  const [signatories, setSignatories] = useState([]);
  const [offices, setOffices] = useState([]);

  const [selectedOffice, setSelectedOffice] = useState("all");

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);

  // LOAD SIGNATORIES AND OFFICES
  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [signatoryData, officeData] = await Promise.all([
        getSignatories(),
        getActiveOffices(),
      ]);

      setSignatories(signatoryData || []);
      setOffices(officeData || []);
    } catch (err) {
      console.error("Error loading signatories:", err);
      setError(err.message || "Failed to load signatories.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // FILTER SIGNATORIES BY OFFICE
  const filteredSignatories = useMemo(() => {
    if (selectedOffice === "all") {
      return signatories;
    }

    return signatories.filter(
      (item) => item.office_id === selectedOffice
    );
  }, [signatories, selectedOffice]);

  // SIGNATORY SUMMARY
  const totalCount = filteredSignatories.length;

  const activeCount = filteredSignatories.filter(
    (item) => item.is_active
  ).length;

  const inactiveCount = filteredSignatories.filter(
    (item) => !item.is_active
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

    setForm({
      ...EMPTY_FORM,
      office_id:
        selectedOffice !== "all" ? selectedOffice : "",
    });

    setError("");
    setSuccess("");

    setShowForm(true);
  }

  // OPEN EDIT FORM
  function handleEdit(item) {
    setEditingId(item.id);

    setForm({
      office_id: item.office_id || "",
      signatory_name: item.signatory_name || "",
      position: item.position || "",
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
    setError("");
  }

  // SAVE OR UPDATE SIGNATORY
  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.office_id) {
      setError("Please select an office.");
      return;
    }

    if (!form.signatory_name.trim()) {
      setError("Signatory name is required.");
      return;
    }

    if (!form.position.trim()) {
      setError("Position or designation is required.");
      return;
    }

    setSaving(true);

    try {
      const signatoryData = {
        office_id: form.office_id,
        signatory_name: form.signatory_name.trim(),
        position: form.position.trim(),
      };

      if (editingId) {
        await updateSignatory(editingId, signatoryData);
        setSuccess("Signatory updated successfully.");
      } else {
        await createSignatory(signatoryData);
        setSuccess("Signatory added successfully.");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);

      await loadData();
    } catch (err) {
      console.error("Error saving signatory:", err);
      setError(err.message || "Unable to save signatory.");
    } finally {
      setSaving(false);
    }
  }

  // ACTIVATE OR DEACTIVATE SIGNATORY
  async function handleToggleStatus(item) {
    const action = item.is_active ? "deactivate" : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${item.signatory_name}?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await toggleSignatoryStatus(item.id, !item.is_active);

      setSuccess(
        `Signatory ${action}d successfully.`
      );

      await loadData();
    } catch (err) {
      console.error("Error updating signatory status:", err);
      setError(err.message || "Unable to update signatory status.");
    }
  }

  // DELETE SIGNATORY
  async function handleDelete(item) {
    const confirmed = window.confirm(
      `WARNING: You are about to permanently delete "${item.signatory_name}".\n\nThis action cannot be undone.\n\nContinue?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await deleteSignatory(item.id);

      if (editingId === item.id) {
        setForm(EMPTY_FORM);
        setEditingId(null);
        setShowForm(false);
      }

      setSuccess("Signatory deleted successfully.");

      await loadData();
    } catch (err) {
      console.error("Error deleting signatory:", err);
      setError(err.message || "Unable to delete signatory.");
    }
  }

  return (
    <div className="space-y-5">

      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-4 border-l-4 border-yellow-400 pl-4 sm:flex-row sm:items-center">

        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#042352]">
            Signatories Management
          </h1>

          <p className="mt-1 text-sm text-slate-600">
            Manage the default report signatories assigned to each office in BRGY. LOWER KATIPUNAN - PEIMS.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-yellow-400 px-5 py-3 text-sm font-bold text-[#042352] shadow-sm transition hover:bg-yellow-300"
        >
          <Plus size={18} strokeWidth={2.5} />
          Add Signatory
        </button>

      </div>

      {/* NOTIFICATIONS */}
      {error && !showForm && (
        <div className="flex items-start justify-between border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            title="Dismiss error"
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
            title="Dismiss notification"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* SIGNATORY SUMMARY */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        {/* TOTAL SIGNATORIES */}
        <div className="border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Total Signatories
            </p>

            <Users size={50} className="text-[#042352]" />
          </div>

          <p className="mt-2 text-2xl font-bold text-[#042352]">
            {totalCount}
          </p>
        </div>

        {/* ACTIVE SIGNATORIES */}
        <div className="border border-green-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Active Signatories
            </p>

            <CheckCircle2 size={50} className="text-green-700" />
          </div>

          <p className="mt-2 text-2xl font-bold text-green-700">
            {activeCount}
          </p>
        </div>

        {/* INACTIVE SIGNATORIES */}
        <div className="border border-red-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Inactive Signatories
            </p>

            <XCircle size={50} className="text-red-700" />
          </div>

          <p className="mt-2 text-2xl font-bold text-red-700">
            {inactiveCount}
          </p>
        </div>

      </div>

      {/* REGISTERED SIGNATORIES TABLE */}
      <div className="overflow-hidden border border-slate-200 bg-white shadow-sm">

        {/* TABLE HEADER */}
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center">

          <div>
            <h2 className="font-bold text-[#042352]">
              Registered Signatories
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Showing {filteredSignatories.length} signator{filteredSignatories.length !== 1 ? "ies" : "y"}
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">

            {/* OFFICE FILTER */}
            <div className="flex items-center gap-2">
              <Building2
                size={17}
                className="shrink-0 text-slate-500"
              />

              <select
                value={selectedOffice}
                onChange={(event) => setSelectedOffice(event.target.value)}
                className="border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-700 focus:ring-1 focus:ring-blue-700"
              >
                <option value="all">All Offices</option>

                {offices.map((office) => (
                  <option key={office.id} value={office.id}>
                    {office.office_name}
                  </option>
                ))}
              </select>
            </div>

            {/* REFRESH */}
            <button
              type="button"
              onClick={loadData}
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
                Loading signatories...
              </p>
            </div>
          </div>

        ) : filteredSignatories.length === 0 ? (

          /* EMPTY STATE */
          <div className="px-6 py-16 text-center">
            <UserRound
              size={38}
              className="mx-auto mb-3 text-slate-300"
            />

            <p className="font-semibold text-slate-700">
              No signatories registered yet.
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Add a signatory to begin managing the default report signatories for your offices.
            </p>
          </div>

        ) : (

          /* SIGNATORIES TABLE */
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">

              {/* TABLE COLUMNS */}
              <thead className="bg-[#042352] text-xs uppercase tracking-wide text-white">
                <tr>
                  <th className="w-14 px-4 py-4 text-center">#</th>
                  <th className="px-4 py-4">Signatory Name</th>
                  <th className="px-4 py-4">Position / Designation</th>
                  <th className="px-4 py-4">Assigned Office</th>
                  <th className="px-4 py-4 text-center">Status</th>
                  <th className="w-44 px-4 py-4 text-center">Actions</th>
                </tr>
              </thead>

              {/* TABLE ROWS */}
              <tbody className="divide-y divide-slate-100">

                {filteredSignatories.map((item, index) => (
                  <tr
                    key={item.id}
                    className="transition hover:bg-blue-50/50"
                  >

                    {/* ROW NUMBER */}
                    <td className="px-4 py-4 text-center text-slate-500">
                      {index + 1}
                    </td>

                    {/* SIGNATORY NAME */}
                    <td className="px-4 py-4">
                      <p className="font-semibold text-slate-800">
                        {item.signatory_name}
                      </p>
                    </td>

                    {/* POSITION */}
                    <td className="px-4 py-4 text-slate-600">
                      {item.position}
                    </td>

                    {/* ASSIGNED OFFICE */}
                    <td className="px-4 py-4 text-slate-600">
                      <div className="flex items-start gap-2">
                        <Building2
                          size={15}
                          className="mt-0.5 shrink-0 text-slate-400"
                        />

                        <span>
                          {item.offices?.office_name || "Unassigned"}
                        </span>
                      </div>
                    </td>

                    {/* STATUS */}
                    <td className="px-4 py-4 text-center">
                      <span
                        className={`inline-flex items-center rounded-md px-3 py-1 text-xs font-semibold ${getStatusClass(item.is_active)}`}
                      >
                        {item.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    {/* ACTIONS */}
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-center gap-2">

                        {/* EDIT */}
                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                          title="Edit Signatory"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-blue-600 text-white transition hover:bg-blue-700"
                        >
                          <Pencil size={15} />
                        </button>

                        {/* ACTIVATE / DEACTIVATE */}
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(item)}
                          title={item.is_active ? "Deactivate Signatory" : "Reactivate Signatory"}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-white transition ${
                            item.is_active
                              ? "bg-amber-500 hover:bg-amber-600"
                              : "bg-green-600 hover:bg-green-700"
                          }`}
                        >
                          {item.is_active ? (
                            <XCircle size={15} />
                          ) : (
                            <CheckCircle2 size={15} />
                          )}
                        </button>

                        {/* DELETE */}
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          title="Delete Signatory"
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
        {!loading && filteredSignatories.length > 0 && (
          <div className="flex flex-col justify-between gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-500 sm:flex-row">

            <span>
              Total registered signatories:{" "}
              <strong className="text-slate-700">
                {totalCount}
              </strong>
            </span>

            <span>
              Active:{" "}
              <strong className="text-green-700">
                {activeCount}
              </strong>

              <span className="mx-2">|</span>

              Inactive:{" "}
              <strong className="text-red-700">
                {inactiveCount}
              </strong>
            </span>

          </div>
        )}

      </div>

      {/* ADD / UPDATE SIGNATORY MODAL */}
      <Modal
        isOpen={showForm}
        onClose={closeForm}
        title={editingId ? "Update Signatory" : "Add Signatory"}
        description={
          editingId
            ? "Update the signatory information."
            : "Enter the details of the signatory to assign them to an office."
        }
        size="md"
      >
        <form onSubmit={handleSubmit}>

          <div className="space-y-6 p-6">

            {/* SIGNATORY INFORMATION */}
            <section>
              <div className="mb-4 border-b border-slate-200 pb-2">
                <h3 className="text-sm font-bold uppercase tracking-wide text-[#042352]">
                  Signatory Information
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Basic identification and office assignment details.
                </p>
              </div>

              <div className="space-y-4">

                {/* ASSIGNED OFFICE */}
                <div>
                  <label className={labelClass}>
                    Assigned Office <span className="text-red-600">*</span>
                  </label>

                  <select
                    name="office_id"
                    value={form.office_id}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  >
                    <option value="">Select Office</option>

                    {offices.map((office) => (
                      <option key={office.id} value={office.id}>
                        {office.office_name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* SIGNATORY NAME */}
                <div>
                  <label className={labelClass}>
                    Full Name <span className="text-red-600">*</span>
                  </label>

                  <input
                    type="text"
                    name="signatory_name"
                    value={form.signatory_name}
                    onChange={handleChange}
                    placeholder="Enter full name..."
                    maxLength={150}
                    className={inputClass}
                    required
                  />
                </div>

                {/* POSITION */}
                <div>
                  <label className={labelClass}>
                    Position / Designation <span className="text-red-600">*</span>
                  </label>

                  <input
                    type="text"
                    name="position"
                    value={form.position}
                    onChange={handleChange}
                    placeholder="e.g. Day Care Worker"
                    maxLength={150}
                    className={inputClass}
                    required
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
                  ? "Update Signatory"
                  : "Save Signatory"}
            </button>

          </div>

        </form>
      </Modal>

    </div>
  );
}
