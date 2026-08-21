import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  FiAlertTriangle, FiCheckCircle, FiCopy, FiExternalLink, FiFileText,
  FiGitBranch, FiPlus, FiShield, FiUsers,
} from "react-icons/fi";

import { auditAPI, propertiesAPI } from "../../services/api";
import { anchorHashOnFuji } from "../../utils/avalanche";
import Modal from "../common/Modal";
import Spinner from "../common/Spinner";

const TABS = [
  { id: "snapshots", label: "Financial snapshots", icon: FiFileText },
  { id: "fraud", label: "Fraud alerts", icon: FiAlertTriangle },
  { id: "sharing", label: "Revenue sharing", icon: FiGitBranch },
];
const EMPTY_PLAN = { property_id: "", owner_wallet: "", investor_wallet: "", owner_percent: 80, investor_percent: 20, contract_address: "", network: "avalanche-fuji" };
const currentPeriod = () => new Date().toISOString().slice(0, 7);
const money = (value) => `KES ${Number(value || 0).toLocaleString()}`;
const errorMessage = (error, fallback) => error.response?.data?.detail || error.message || fallback;

function IntegrityBadge({ valid, anchored }) {
  return <span className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-semibold ${valid ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>{valid ? <FiCheckCircle /> : <FiAlertTriangle />}{valid ? (anchored ? "Verified on-chain" : "Hash verified") : "Integrity failed"}</span>;
}

export default function InvestorTransparencyPage() {
  const [tab, setTab] = useState("snapshots");
  const [period, setPeriod] = useState(currentPeriod());
  const [snapshots, setSnapshots] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [plans, setPlans] = useState([]);
  const [preview, setPreview] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [showPlan, setShowPlan] = useState(false);
  const [plan, setPlan] = useState(EMPTY_PLAN);

  const load = useCallback(async () => {
    try {
      const [snapshotRes, alertRes, planRes, previewRes, propertyRes] = await Promise.all([
        auditAPI.snapshots(), auditAPI.fraudAlerts(), auditAPI.revenuePlans(),
        auditAPI.revenuePreview(period), propertiesAPI.list({ size: 100 }),
      ]);
      setSnapshots(snapshotRes.data); setAlerts(alertRes.data); setPlans(planRes.data);
      setPreview(previewRes.data); setProperties(propertyRes.data.items || propertyRes.data);
    } catch (error) { toast.error(errorMessage(error, "Could not load investor audit data")); }
    finally { setLoading(false); }
  }, [period]);

  useEffect(() => { load(); }, [load]);

  const generate = async () => {
    setBusy("generate");
    try { await auditAPI.generateSnapshot(period); toast.success(`${period} snapshot generated`); await load(); }
    catch (error) { toast.error(errorMessage(error, "Could not generate snapshot")); }
    finally { setBusy(""); }
  };

  const anchor = async (type, item) => {
    setBusy(`${type}-${item.id}`);
    try {
      const hash = type === "snapshot" ? item.report_hash : item.alert_hash;
      const proof = await anchorHashOnFuji(hash);
      if (type === "snapshot") await auditAPI.anchorSnapshot(item.id, proof);
      else await auditAPI.anchorFraudAlert(item.id, proof);
      toast.success("Hash anchored on Avalanche Fuji"); await load();
    } catch (error) { toast.error(errorMessage(error, "Wallet transaction was not completed")); }
    finally { setBusy(""); }
  };

  const copyVerification = async (item) => {
    await navigator.clipboard.writeText(`${window.location.origin}/verify/${item.id}`);
    toast.success("Verification link copied");
  };

  const savePlan = async (event) => {
    event.preventDefault(); setBusy("plan");
    try {
      await auditAPI.saveRevenuePlan({ ...plan, owner_percent: Number(plan.owner_percent), investor_percent: Number(plan.investor_percent), contract_address: plan.contract_address || null });
      toast.success("Revenue-share plan saved"); setShowPlan(false); setPlan(EMPTY_PLAN); await load();
    } catch (error) { toast.error(errorMessage(error, "Could not save the plan")); }
    finally { setBusy(""); }
  };

  if (loading) return <div className="flex min-h-[50vh] items-center justify-center"><Spinner /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><p className="flex items-center gap-2 text-xs font-semibold uppercase text-red-700"><FiShield /> Avalanche-backed assurance</p><h1 className="mt-1 text-2xl font-semibold text-gray-950 dark:text-white">Investor Transparency</h1><p className="mt-1 max-w-2xl text-sm text-gray-500">Tamper-evident reports, explainable fraud signals, and transparent revenue allocation.</p></div>
        <div className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-right dark:border-gray-700 dark:bg-dark-800"><p className="text-xs text-gray-500">Avalanche network</p><p className="text-sm font-semibold text-red-700">Fuji C-Chain · 43113</p></div>
      </div>

      <div className="inline-flex max-w-full overflow-x-auto rounded-lg border border-gray-200 bg-white p-1 dark:border-gray-700 dark:bg-dark-800">
        {TABS.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => setTab(id)} className={`flex shrink-0 items-center gap-2 rounded-md px-4 py-2 text-sm font-medium ${tab === id ? "bg-gray-900 text-white dark:bg-white dark:text-gray-900" : "text-gray-600 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700"}`}><Icon /> {label}</button>)}
      </div>

      {tab === "snapshots" && <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><label className="label">Reporting month</label><input type="month" className="input w-48" value={period} onChange={(e) => setPeriod(e.target.value)} /></div>
          <button onClick={generate} disabled={busy !== ""} className="btn-primary"><FiPlus /> Generate immutable snapshot</button>
        </div>
        {snapshots.length === 0 ? <div className="card py-14 text-center text-sm text-gray-500">No financial snapshots have been generated.</div> : <div className="grid gap-4 xl:grid-cols-2">{snapshots.map((item) => <article key={item.id} className="card overflow-hidden">
          <div className="flex items-start justify-between gap-3 border-b border-gray-100 p-5 dark:border-gray-700"><div><h2 className="font-semibold text-gray-950 dark:text-white">{item.period} Financial Report</h2><p className="mt-1 text-xs text-gray-500">Generated {new Date(item.created_at).toLocaleString()}</p></div><IntegrityBadge valid={item.valid} anchored={Boolean(item.avalanche_tx_hash)} /></div>
          <div className="p-5"><div className="grid grid-cols-2 gap-4 sm:grid-cols-4">{[["Revenue", item.report_data.revenue], ["Expenses", item.report_data.expenses], ["Net cash flow", item.report_data.net_cash_flow]].map(([label, value]) => <div key={label}><p className="text-xs text-gray-500">{label}</p><p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">{money(value)}</p></div>)}<div><p className="text-xs text-gray-500">Risk</p><p className="mt-1 text-sm font-semibold">{item.report_data.cash_flow_risk}</p></div></div><p className="mt-4 break-all rounded-lg bg-gray-50 p-3 font-mono text-[11px] text-gray-500 dark:bg-dark-900">SHA-256: {item.report_hash}</p><div className="mt-4 flex flex-wrap gap-2">{!item.avalanche_tx_hash && <button onClick={() => anchor("snapshot", item)} disabled={busy !== ""} className="btn-primary"><FiShield /> Anchor on Fuji</button>}<button onClick={() => copyVerification(item)} className="btn-secondary"><FiCopy /> Copy verification link</button>{item.avalanche_explorer_url && <a className="btn-secondary" href={item.avalanche_explorer_url} target="_blank" rel="noreferrer"><FiExternalLink /> Explorer</a>}</div></div>
        </article>)}</div>}
      </section>}

      {tab === "fraud" && <section className="space-y-4">
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900"><strong>Automatic checks:</strong> duplicate payments within two minutes, large round-number payments, and missing electronic references.</div>
        {alerts.length === 0 ? <div className="card py-14 text-center"><FiCheckCircle className="mx-auto h-8 w-8 text-emerald-500" /><p className="mt-3 text-sm font-medium">No suspicious payment signals detected.</p></div> : <div className="grid gap-4 xl:grid-cols-2">{alerts.map((item) => <article key={item.id} className="card p-5"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase text-rose-700">{item.severity} risk</p><h2 className="mt-1 font-semibold capitalize text-gray-950 dark:text-white">{item.alert_type.replaceAll("_", " ")}</h2></div><IntegrityBadge valid={item.valid} anchored={Boolean(item.avalanche_tx_hash)} /></div><p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-300">{item.details.message}</p><p className="mt-3 break-all font-mono text-[11px] text-gray-400">{item.alert_hash}</p><div className="mt-4 flex gap-2">{!item.avalanche_tx_hash && <button onClick={() => anchor("fraud", item)} className="btn-secondary"><FiShield /> Anchor alert</button>}{item.avalanche_explorer_url && <a className="btn-secondary" href={item.avalanche_explorer_url} target="_blank" rel="noreferrer"><FiExternalLink /> Explorer</a>}</div></article>)}</div>}
      </section>}

      {tab === "sharing" && <section className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-base font-semibold text-gray-950 dark:text-white">Revenue allocation preview</h2><p className="mt-1 text-sm text-gray-500">Calculated from completed rent payments for {period}.</p></div><button onClick={() => setShowPlan(true)} className="btn-primary"><FiPlus /> Configure split</button></div>
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900"><strong>Execution boundary:</strong> these are allocation previews. Automatic payouts require a separately deployed, funded, and professionally reviewed smart contract. The platform will never move funds from a wallet without an approved transaction.</div>
        {plans.length === 0 ? <div className="card py-14 text-center"><FiUsers className="mx-auto h-8 w-8 text-gray-300" /><p className="mt-3 text-sm text-gray-500">No revenue-share plans configured.</p></div> : <div className="overflow-x-auto card"><table className="w-full"><thead><tr className="border-b border-gray-100 dark:border-gray-700"><th className="table-th">Property</th><th className="table-th">Collected</th><th className="table-th">Owner</th><th className="table-th">Investor</th><th className="table-th">Execution</th></tr></thead><tbody>{preview.map((item) => <tr key={item.id} className="border-b border-gray-100 last:border-0 dark:border-gray-700"><td className="table-td font-medium">{item.property_name}</td><td className="table-td">{money(item.total_revenue)}</td><td className="table-td">{item.owner_percent}% · {money(item.owner_share)}</td><td className="table-td">{item.investor_percent}% · {money(item.investor_share)}</td><td className="table-td"><span className={`rounded px-2 py-1 text-xs font-semibold ${item.execution_ready ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-600"}`}>{item.execution_ready ? "Contract linked" : "Preview only"}</span></td></tr>)}</tbody></table></div>}
      </section>}

      <Modal open={showPlan} onClose={() => setShowPlan(false)} title="Configure Revenue Share" size="lg" footer={<><button onClick={() => setShowPlan(false)} className="btn-secondary">Cancel</button><button type="submit" form="share-plan-form" disabled={busy === "plan"} className="btn-primary">Save plan</button></>}>
        <form id="share-plan-form" onSubmit={savePlan} className="space-y-4"><div><label className="label">Property *</label><select required className="input" value={plan.property_id} onChange={(e) => setPlan((v) => ({ ...v, property_id: e.target.value }))}><option value="">Select property</option>{properties.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div><div className="grid gap-4 sm:grid-cols-2"><div><label className="label">Owner share % *</label><input className="input" type="number" min="0" max="100" step="0.01" value={plan.owner_percent} onChange={(e) => setPlan((v) => ({ ...v, owner_percent: e.target.value, investor_percent: 100 - Number(e.target.value) }))} /></div><div><label className="label">Investor share %</label><input className="input" readOnly value={plan.investor_percent} /></div></div><div><label className="label">Owner Fuji wallet *</label><input required pattern="0x[a-fA-F0-9]{40}" className="input font-mono" value={plan.owner_wallet} onChange={(e) => setPlan((v) => ({ ...v, owner_wallet: e.target.value }))} placeholder="0x..." /></div><div><label className="label">Investor Fuji wallet *</label><input required pattern="0x[a-fA-F0-9]{40}" className="input font-mono" value={plan.investor_wallet} onChange={(e) => setPlan((v) => ({ ...v, investor_wallet: e.target.value }))} placeholder="0x..." /></div><div><label className="label">Reviewed contract address (optional)</label><input pattern="0x[a-fA-F0-9]{40}" className="input font-mono" value={plan.contract_address} onChange={(e) => setPlan((v) => ({ ...v, contract_address: e.target.value }))} placeholder="Leave blank for preview mode" /></div></form>
      </Modal>
    </div>
  );
}
