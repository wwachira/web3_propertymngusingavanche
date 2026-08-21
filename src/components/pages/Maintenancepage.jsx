import React, { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { maintenanceAPI, unitsAPI } from "../../services/api";
import Table from "../common/Table";
import Badge from "../common/Badge";
import Modal from "../common/Modal";
import Pagination from "../common/Pagination";
import Spinner from "../common/Spinner";

const STATUS_COLOR   = { pending: "yellow", in_progress: "blue", completed: "green", cancelled: "gray" };
const PRIORITY_COLOR = { low: "gray", medium: "yellow", high: "orange", urgent: "red" };
const CATEGORIES = ["plumbing", "electrical", "structural", "appliance", "pest_control", "cleaning", "other"];
const PRIORITIES = ["low", "medium", "high", "urgent"];
const STATUSES   = ["pending", "in_progress", "completed", "cancelled"];

const BLANK_CREATE = { unit_id: "", title: "", description: "", category: "other", priority: "medium" };
const BLANK_UPDATE = { status: "pending", assigned_to: "", technician_notes: "", estimated_cost: "" };

export default function MaintenancePage() {
  const [data, setData] = useState({ items: [], total: 0, pages: 1 });
  const [page, setPage] = useState(1);
  const [filterStatus, setFilterStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [selected, setSelected] = useState(null);
  const [createForm, setCreateForm] = useState(BLANK_CREATE);
  const [updateForm, setUpdateForm] = useState(BLANK_UPDATE);
  const [saving, setSaving] = useState(false);
  const [units, setUnits] = useState([]);

  const load = useCallback(() => {
    setLoading(true);
    maintenanceAPI.list({ page, size: 20, status: filterStatus || undefined })
      .then((r) => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page, filterStatus]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    unitsAPI.list({ size: 100 })
      .then((response) => setUnits(response.data.items || []))
      .catch(() => toast.error("Could not load units"));
  }, []);

  const setC = (k) => (e) => setCreateForm((f) => ({ ...f, [k]: e.target.value }));
  const setU = (k) => (e) => setUpdateForm((f) => ({ ...f, [k]: e.target.value }));

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await maintenanceAPI.create(createForm);
      toast.success("Request submitted!");
      setShowCreate(false);
      setCreateForm(BLANK_CREATE);
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to submit");
    } finally { setSaving(false); }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { status: updateForm.status, technician_notes: updateForm.technician_notes, estimated_cost: updateForm.estimated_cost };
      if (updateForm.assigned_to) payload.assigned_to = updateForm.assigned_to;
      await maintenanceAPI.update(selected.id, payload);
      toast.success("Request updated!");
      setSelected(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to update");
    } finally { setSaving(false); }
  };

  const openUpdate = (row) => {
    setSelected(row);
    setUpdateForm({ status: row.status, assigned_to: row.assigned_to || "", technician_notes: row.technician_notes || "", estimated_cost: row.estimated_cost || "" });
  };

  const columns = [
    { key: "title",      label: "Title",    render: (v) => <span className="font-medium">{v}</span> },
    { key: "category",   label: "Category", render: (v) => v?.replace(/_/g, " ") },
    { key: "priority",   label: "Priority", render: (v) => <Badge label={v}  color={PRIORITY_COLOR[v] || "gray"} /> },
    { key: "status",     label: "Status",   render: (v) => <Badge label={v.replace(/_/g, " ")} color={STATUS_COLOR[v] || "gray"} dot /> },
    { key: "created_at", label: "Submitted", render: (v) => v ? new Date(v).toLocaleDateString() : "—" },
    {
      key: "id", label: "", width: "60px",
      render: (v, r) => <button onClick={() => openUpdate(r)} className="text-primary-600 hover:underline text-xs font-medium">Update</button>,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Maintenance</h1>
          <p className="text-sm text-gray-500 mt-0.5">{data.total} total requests</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          New Request
        </button>
      </div>

      {/* Status filters */}
      <div className="flex gap-2 flex-wrap">
        {["", "pending", "in_progress", "completed", "cancelled"].map((s) => (
          <button key={s} onClick={() => { setFilterStatus(s); setPage(1); }}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors border ${filterStatus === s ? "bg-primary-600 text-white border-primary-600" : "bg-white dark:bg-dark-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"}`}>
            {s === "" ? "All" : s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
            {s === "" && ` (${data.total})`}
          </button>
        ))}
      </div>

      <div className="card">
        {loading ? <div className="flex justify-center py-12"><Spinner /></div> : (
          <Table columns={columns} data={data.items} onRowClick={openUpdate} />
        )}
      </div>
      <Pagination page={page} pages={data.pages} total={data.total} size={20} onPageChange={setPage} />

      {/* Create Modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Submit Maintenance Request" size="md"
        footer={<>
          <button onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
          <button form="create-maint" type="submit" disabled={saving} className="btn-primary">
            {saving && <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
            {saving ? "Submitting…" : "Submit Request"}
          </button>
        </>}>
        <form id="create-maint" onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="label">Unit *</label>
            <select required value={createForm.unit_id} onChange={setC("unit_id")} className="input">
              <option value="">Select a unit</option>
              {units.map((unit) => (
                <option key={unit.id} value={unit.id}>{unit.property_name} - Unit {unit.unit_number}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Title *</label>
            <input required value={createForm.title} onChange={setC("title")} className="input" placeholder="Brief description of the issue" />
          </div>
          <div>
            <label className="label">Description *</label>
            <textarea required rows={3} value={createForm.description} onChange={setC("description")} className="input resize-none" placeholder="Detailed description…" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Category</label>
              <select value={createForm.category} onChange={setC("category")} className="input">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c.replace(/_/g, " ").replace(/\b\w/g, x => x.toUpperCase())}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Priority</label>
              <select value={createForm.priority} onChange={setC("priority")} className="input">
                {PRIORITIES.map((p) => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
              </select>
            </div>
          </div>
        </form>
      </Modal>

      {/* Update Modal */}
      {selected && (
        <Modal open={!!selected} onClose={() => setSelected(null)} title="Update Maintenance Request" size="md"
          footer={<>
            <button onClick={() => setSelected(null)} className="btn-secondary">Cancel</button>
            <button form="update-maint" type="submit" disabled={saving} className="btn-primary">
              {saving && <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </>}>
          <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <p className="font-medium text-gray-900 dark:text-white text-sm">{selected.title}</p>
            <p className="text-xs text-gray-500 mt-1">{selected.description}</p>
            <div className="flex gap-2 mt-2">
              <Badge label={selected.category?.replace(/_/g, " ")} color="gray" />
              <Badge label={selected.priority} color={PRIORITY_COLOR[selected.priority]} />
            </div>
          </div>
          <form id="update-maint" onSubmit={handleUpdate} className="space-y-4">
            <div>
              <label className="label">Status</label>
              <select value={updateForm.status} onChange={setU("status")} className="input">
                {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ").replace(/\b\w/g, x => x.toUpperCase())}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Assigned To (User ID)</label>
              <input value={updateForm.assigned_to} onChange={setU("assigned_to")} className="input" placeholder="Technician user UUID (optional)" />
            </div>
            <div>
              <label className="label">Estimated Cost</label>
              <input value={updateForm.estimated_cost} onChange={setU("estimated_cost")} className="input" placeholder="KES 5,000" />
            </div>
            <div>
              <label className="label">Technician Notes</label>
              <textarea rows={3} value={updateForm.technician_notes} onChange={setU("technician_notes")} className="input resize-none" placeholder="Progress notes, parts needed…" />
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
