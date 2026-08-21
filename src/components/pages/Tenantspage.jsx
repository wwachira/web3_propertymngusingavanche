import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { tenantsAPI, usersAPI } from "../../services/api";
import Table from "../common/Table";
import Badge from "../common/Badge";
import Modal from "../common/Modal";
import Pagination from "../common/Pagination";
import Spinner from "../common/Spinner";

const BLANK = { user_id: "", national_id: "", emergency_contact_name: "", emergency_contact_phone: "", occupation: "" };

export default function TenantsPage() {
  const navigate = useNavigate();
  const [data, setData] = useState({ items: [], total: 0, pages: 1 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [tenantUsers, setTenantUsers] = useState([]);
  const [form, setForm] = useState(BLANK);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    tenantsAPI.list({ page, size: 20, search: search || undefined })
      .then((r) => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page, search]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    usersAPI.list({ role: "tenant", size: 100 })
      .then((response) => setTenantUsers(response.data.items || []))
      .catch(() => toast.error("Could not load registered tenant accounts"));
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await tenantsAPI.create(form);
      toast.success("Tenant profile created!");
      setShowModal(false);
      setForm(BLANK);
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to create tenant");
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: "user", label: "Tenant",
      render: (_, r) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-xs font-semibold text-primary-700 dark:text-primary-300 flex-shrink-0">
            {r.user?.full_name?.[0]?.toUpperCase() || "?"}
          </div>
          <div>
            <p className="font-medium text-gray-900 dark:text-white text-sm">{r.user?.full_name || "—"}</p>
            <p className="text-xs text-gray-500">{r.user?.email}</p>
          </div>
        </div>
      ),
    },
    { key: "national_id",  label: "National ID" },
    { key: "phone",        label: "Phone", render: (_, row) => row.user?.phone || "-" },
    { key: "occupation",   label: "Occupation", render: (v) => v || "—" },
    {
      key: "leases", label: "Status",
      render: (v) => {
        const active = v?.some((l) => l.is_active);
        return <Badge label={active ? "Active" : "Inactive"} color={active ? "green" : "gray"} dot />;
      },
    },
    {
      key: "id", label: "", width: "60px",
      render: (v) => (
        <button onClick={() => navigate(`/tenants/${v}`)} className="text-primary-600 hover:underline text-xs font-medium">View</button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Tenants</h1>
          <p className="text-sm text-gray-500 mt-0.5">{data.total} tenant profiles</p>
        </div>
        <button type="button" onClick={() => setShowModal(true)} className="btn-primary">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Add Tenant
        </button>
      </div>

      <div className="relative max-w-xs">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by name or ID…" className="input pl-9" />
      </div>

      <div className="card">
        {loading ? <div className="flex justify-center py-12"><Spinner /></div> : (
          <Table columns={columns} data={data.items} onRowClick={(r) => navigate(`/tenants/${r.id}`)} />
        )}
      </div>
      <Pagination page={page} pages={data.pages} total={data.total} size={20} onPageChange={setPage} />

      {/* Add Tenant Modal */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title="Create Tenant Profile" size="md"
        footer={<>
          <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
          <button form="tenant-form" type="submit" disabled={saving} className="btn-primary">
            {saving && <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
            {saving ? "Creating…" : "Create Tenant"}
          </button>
        </>}>
        <form id="tenant-form" onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="label">Registered tenant account *</label>
            <select required value={form.user_id} onChange={set("user_id")} className="input">
              <option value="">Select a tenant account</option>
              {tenantUsers.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.full_name} - {account.email}
                </option>
              ))}
            </select>
            {tenantUsers.length === 0 && (
              <p className="mt-1 text-xs text-amber-600">Register a user with the Tenant role before creating a profile.</p>
            )}
          </div>
          <div>
            <label className="label">National ID / Passport *</label>
            <input required value={form.national_id} onChange={set("national_id")} className="input" placeholder="12345678" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Emergency Contact Name</label>
              <input value={form.emergency_contact_name} onChange={set("emergency_contact_name")} className="input" />
            </div>
            <div>
              <label className="label">Emergency Contact Phone</label>
              <input value={form.emergency_contact_phone} onChange={set("emergency_contact_phone")} className="input" />
            </div>
          </div>
          <div>
            <label className="label">Occupation</label>
            <input value={form.occupation} onChange={set("occupation")} className="input" placeholder="Software Engineer" />
          </div>
        </form>
      </Modal>
    </div>
  );
}
