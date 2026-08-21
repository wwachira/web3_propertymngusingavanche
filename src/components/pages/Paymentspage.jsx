import React, { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { leasesAPI, paymentsAPI } from "../../services/api";
import Table from "../common/Table";
import Badge from "../common/Badge";
import Modal from "../common/Modal";
import StatCard from "../common/StatCard";
import Pagination from "../common/Pagination";
import Spinner from "../common/Spinner";

const STATUS_COLOR = { completed: "green", pending: "yellow", failed: "red", refunded: "orange" };
const METHODS = ["mpesa", "bank_transfer", "cash", "cheque", "card"];
const TODAY = format(new Date(), "yyyy-MM-dd");
const THIS_MONTH = format(new Date(), "yyyy-MM");

const BLANK = { lease_id: "", amount: "", payment_date: TODAY, due_date: TODAY, period_month: THIS_MONTH, method: "mpesa", reference: "", notes: "" };

export default function PaymentsPage() {
  const [data, setData] = useState({ items: [], total: 0, pages: 1 });
  const [arrears, setArrears] = useState([]);
  const [page, setPage] = useState(1);
  const [period, setPeriod] = useState("");
  const [tab, setTab] = useState("payments");
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [leases, setLeases] = useState([]);
  const [form, setForm] = useState(BLANK);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      paymentsAPI.list({ page, size: 20, period: period || undefined }),
      paymentsAPI.arrears(),
    ]).then(([p, a]) => { setData(p.data); setArrears(a.data); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page, period]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    leasesAPI.list({ active: true, size: 100 })
      .then((response) => setLeases(response.data.items || []))
      .catch(() => toast.error("Could not load active leases"));
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleRecord = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await paymentsAPI.record({ ...form, amount: Number(form.amount) });
      toast.success("Payment recorded!");
      setShowModal(false);
      setForm(BLANK);
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to record payment");
    } finally { setSaving(false); }
  };

  const downloadReceipt = async (id) => {
    try {
      const res = await paymentsAPI.receipt(id);
      const url = URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
      const a = document.createElement("a");
      a.href = url; a.download = `receipt-${id.slice(0, 8)}.pdf`; a.click();
      URL.revokeObjectURL(url);
    } catch { toast.error("Receipt not available"); }
  };

  const totalCollected = data.items.filter((p) => p.status === "completed").reduce((s, p) => s + Number(p.amount), 0);

  const columns = [
    { key: "lease_id",     label: "Lease ID",  render: (v) => <span className="font-mono text-xs">{v?.toString().slice(0,8)}…</span> },
    { key: "period_month", label: "Period" },
    { key: "amount",       label: "Amount",    render: (v) => `KES ${Number(v).toLocaleString()}` },
    { key: "method",       label: "Method",    render: (v) => v?.replace(/_/g, " ").toUpperCase() },
    { key: "payment_date", label: "Date" },
    { key: "reference",    label: "Reference", render: (v) => v || "—" },
    { key: "status",       label: "Status",    render: (v) => <Badge label={v} color={STATUS_COLOR[v] || "gray"} dot /> },
    {
      key: "id", label: "Receipt", width: "80px",
      render: (v, r) => r.status === "completed"
        ? <button onClick={() => downloadReceipt(v)} className="text-primary-600 hover:underline text-xs font-medium flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>PDF
          </button>
        : <span className="text-gray-300 text-xs">—</span>,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Payments</h1>
          <p className="text-sm text-gray-500 mt-0.5">Rent collection & financial records</p>
        </div>
        <button type="button" onClick={() => setShowModal(true)} className="btn-primary">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Record Payment
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Collected" value={`KES ${totalCollected.toLocaleString()}`} color="green"
          iconPath="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
          subtitle={period || "All time"} />
        <StatCard title="Total Records" value={data.total} color="blue"
          iconPath="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
          subtitle="Across all leases" />
        <StatCard title="Arrears" value={arrears.length} color="red"
          iconPath="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          subtitle="Tenants overdue" />
        <StatCard title="KES Overdue" value={`KES ${arrears.reduce((s, a) => s + (a.amount_due || 0), 0).toLocaleString()}`} color="yellow"
          iconPath="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
          subtitle="Pending collection" />
      </div>

      {/* Tabs */}
      <div className="flex gap-0 border-b border-gray-200 dark:border-gray-700">
        {[["payments", "Payments"], ["arrears", `Arrears (${arrears.length})`]].map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)}
            className={`px-5 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${tab === k ? "border-primary-600 text-primary-600" : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400"}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === "payments" && (
        <>
          <div className="flex items-center gap-3">
            <label className="text-sm text-gray-600 dark:text-gray-400 font-medium">Period:</label>
            <input type="month" value={period} onChange={(e) => { setPeriod(e.target.value); setPage(1); }} className="input max-w-[160px]" />
            {period && <button onClick={() => setPeriod("")} className="text-xs text-gray-400 hover:text-gray-600">Clear</button>}
          </div>
          <div className="card">
            {loading ? <div className="flex justify-center py-12"><Spinner /></div> : <Table columns={columns} data={data.items} />}
          </div>
          <Pagination page={page} pages={data.pages} total={data.total} size={20} onPageChange={setPage} />
        </>
      )}

      {tab === "arrears" && (
        <div className="space-y-3">
          {arrears.length === 0 ? (
            <div className="card p-12 text-center">
              <p className="text-gray-400 text-sm">🎉 No arrears — all tenants are up to date!</p>
            </div>
          ) : arrears.map((a, i) => (
            <div key={i} className="card p-4 flex items-center justify-between border-l-4 border-red-400">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">{a.tenant}</p>
                <p className="text-xs text-gray-500 mt-0.5">Unit {a.unit} · Period: {a.period}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-red-600 text-base">KES {(a.amount_due || 0).toLocaleString()}</p>
                <Badge label="Overdue" color="red" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Record Payment Modal */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title="Record Payment" size="md"
        footer={<>
          <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
          <button form="payment-form" type="submit" disabled={saving} className="btn-primary">
            {saving && <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
            {saving ? "Saving…" : "Record Payment"}
          </button>
        </>}>
        <form id="payment-form" onSubmit={handleRecord} className="space-y-4">
          <div>
            <label className="label">Active lease *</label>
            <select required value={form.lease_id} onChange={set("lease_id")} className="input">
              <option value="">Select a lease</option>
              {leases.map((lease) => (
                <option key={lease.id} value={lease.id}>
                  {lease.tenant_name} - {lease.property_name}, Unit {lease.unit_number} - KES {Number(lease.rent_amount).toLocaleString()}
                </option>
              ))}
            </select>
            {leases.length === 0 && (
              <p className="mt-1 text-xs text-amber-600">Create an active lease before recording a payment.</p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Amount (KES) *</label><input required type="number" min="1" value={form.amount} onChange={set("amount")} className="input" /></div>
            <div>
              <label className="label">Method *</label>
              <select value={form.method} onChange={set("method")} className="input">
                {METHODS.map((m) => <option key={m} value={m}>{m.replace(/_/g, " ").toUpperCase()}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Payment Date *</label><input required type="date" value={form.payment_date} onChange={set("payment_date")} className="input" /></div>
            <div><label className="label">Due Date *</label><input required type="date" value={form.due_date} onChange={set("due_date")} className="input" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Period (YYYY-MM) *</label><input required type="month" value={form.period_month} onChange={set("period_month")} className="input" /></div>
            <div><label className="label">Reference</label><input value={form.reference} onChange={set("reference")} className="input" placeholder="MPESA code…" /></div>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea rows={2} value={form.notes} onChange={set("notes")} className="input resize-none" />
          </div>
        </form>
      </Modal>
    </div>
  );
}
