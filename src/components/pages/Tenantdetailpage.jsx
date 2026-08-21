import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { tenantsAPI, leasesAPI, paymentsAPI, unitsAPI } from "../../services/api";
import Badge from "../common/Badge";
import Modal from "../common/Modal";
import Spinner from "../common/Spinner";
import Table from "../common/Table";

export default function TenantDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tenant, setTenant] = useState(null);
  const [leases, setLeases] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("leases");
  const [availableUnits, setAvailableUnits] = useState([]);

  const [showLease, setShowLease] = useState(false);
  const [leaseForm, setLeaseForm] = useState({ unit_id: "", start_date: "", end_date: "", rent_amount: "", deposit_paid: "", payment_day: "1" });
  const [savingLease, setSavingLease] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      tenantsAPI.get(id),
      leasesAPI.list({ tenant_id: id, size: 20 }),
      paymentsAPI.list({ size: 20 }),
    ]).then(([t, l, p]) => {
      setTenant(t.data);
      setLeases(l.data.items);
      setPayments(p.data.items);
    }).catch(() => { toast.error("Tenant not found"); navigate("/tenants"); })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    unitsAPI.list({ status: "vacant", size: 100 })
      .then((response) => setAvailableUnits(response.data.items || []))
      .catch(() => toast.error("Could not load vacant units"));
  }, []);

  const setL = (k) => (e) => setLeaseForm((f) => ({ ...f, [k]: e.target.value }));
  const selectUnit = (event) => {
    const unit = availableUnits.find((item) => item.id === event.target.value);
    setLeaseForm((current) => ({
      ...current,
      unit_id: event.target.value,
      rent_amount: unit ? String(unit.rent_amount) : current.rent_amount,
    }));
  };

  const handleAddLease = async (e) => {
    e.preventDefault();
    setSavingLease(true);
    try {
      await leasesAPI.create({ ...leaseForm, tenant_id: id, rent_amount: Number(leaseForm.rent_amount), deposit_paid: Number(leaseForm.deposit_paid) });
      toast.success("Lease created!");
      setShowLease(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to create lease");
    } finally { setSavingLease(false); }
  };

  const leaseColumns = [
    { key: "unit_id",     label: "Unit ID",    render: (v) => <span className="font-mono text-xs">{v?.toString().slice(0,8)}…</span> },
    { key: "start_date",  label: "Start" },
    { key: "end_date",    label: "End" },
    { key: "rent_amount", label: "Rent (KES)", render: (v) => Number(v).toLocaleString() },
    { key: "is_active",   label: "Status",     render: (v) => <Badge label={v ? "Active" : "Ended"} color={v ? "green" : "gray"} dot /> },
  ];

  const paymentColumns = [
    { key: "period_month",  label: "Period" },
    { key: "amount",        label: "Amount",  render: (v) => `KES ${Number(v).toLocaleString()}` },
    { key: "method",        label: "Method",  render: (v) => v?.replace(/_/g, " ").toUpperCase() },
    { key: "payment_date",  label: "Date" },
    { key: "status",        label: "Status",  render: (v) => <Badge label={v} color={{ completed: "green", pending: "yellow", failed: "red" }[v] || "gray"} dot /> },
  ];

  if (loading) return <div className="flex justify-center py-16"><Spinner /></div>;
  if (!tenant) return null;

  const u = tenant.user || {};
  const initials = u.full_name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "?";

  return (
    <div className="space-y-6">
      <button onClick={() => navigate("/tenants")} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        Back to Tenants
      </button>

      {/* Profile card */}
      <div className="card p-6">
        <div className="flex flex-wrap items-start gap-5">
          <div className="w-16 h-16 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-2xl font-bold text-primary-700 dark:text-primary-300 flex-shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-semibold text-gray-900 dark:text-white">{u.full_name}</h1>
            <p className="text-sm text-gray-500">{u.email} · {u.phone}</p>
            <div className="flex flex-wrap gap-3 mt-3 text-sm">
              <span className="text-gray-500">National ID: <strong className="text-gray-900 dark:text-white">{tenant.national_id}</strong></span>
              {tenant.occupation && <span className="text-gray-500">Occupation: <strong className="text-gray-900 dark:text-white">{tenant.occupation}</strong></span>}
              {tenant.emergency_contact_name && (
                <span className="text-gray-500">Emergency: <strong className="text-gray-900 dark:text-white">{tenant.emergency_contact_name} ({tenant.emergency_contact_phone})</strong></span>
              )}
            </div>
          </div>
          <button onClick={() => setShowLease(true)} className="btn-primary">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            New Lease
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700 flex gap-0">
        {[["leases", "Leases"], ["payments", "Payment History"]].map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)}
            className={`px-5 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${tab === k ? "border-primary-600 text-primary-600" : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400"}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === "leases" && (
        <div className="card">
          <Table columns={leaseColumns} data={leases} />
        </div>
      )}
      {tab === "payments" && (
        <div className="card">
          <Table columns={paymentColumns} data={payments} />
        </div>
      )}

      {/* New Lease Modal */}
      <Modal open={showLease} onClose={() => setShowLease(false)} title="Create New Lease" size="md"
        footer={<>
          <button onClick={() => setShowLease(false)} className="btn-secondary">Cancel</button>
          <button form="lease-form" type="submit" disabled={savingLease} className="btn-primary">
            {savingLease && <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
            {savingLease ? "Creating…" : "Create Lease"}
          </button>
        </>}>
        <form id="lease-form" onSubmit={handleAddLease} className="space-y-4">
          <div>
            <label className="label">Vacant unit *</label>
            <select required value={leaseForm.unit_id} onChange={selectUnit} className="input">
              <option value="">Select a vacant unit</option>
              {availableUnits.map((unit) => (
                <option key={unit.id} value={unit.id}>{unit.property_name} - Unit {unit.unit_number}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Start Date *</label><input required type="date" value={leaseForm.start_date} onChange={setL("start_date")} className="input" /></div>
            <div><label className="label">End Date *</label><input required type="date" value={leaseForm.end_date} onChange={setL("end_date")} className="input" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Rent Amount (KES) *</label><input required type="number" min="0" value={leaseForm.rent_amount} onChange={setL("rent_amount")} className="input" /></div>
            <div><label className="label">Deposit Paid (KES)</label><input type="number" min="0" value={leaseForm.deposit_paid} onChange={setL("deposit_paid")} className="input" /></div>
          </div>
          <div>
            <label className="label">Payment Day of Month</label>
            <input type="number" min="1" max="28" value={leaseForm.payment_day} onChange={setL("payment_day")} className="input" />
          </div>
        </form>
      </Modal>
    </div>
  );
}
