import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FiAlertTriangle, FiCheckCircle, FiExternalLink, FiHome, FiShield } from "react-icons/fi";

import { auditAPI } from "../../services/api";
import Spinner from "../common/Spinner";

const money = (value) => `KES ${Number(value || 0).toLocaleString()}`;

export default function InvestorVerifyPage() {
  const { snapshotId } = useParams();
  const [snapshot, setSnapshot] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    auditAPI.publicSnapshot(snapshotId).then((response) => setSnapshot(response.data)).catch((requestError) => setError(requestError.response?.data?.detail || "This financial snapshot could not be found."));
  }, [snapshotId]);

  if (!snapshot && !error) return <div className="flex min-h-screen items-center justify-center bg-gray-50"><Spinner /></div>;

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 text-gray-900 dark:bg-dark-900 dark:text-white">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 flex items-center justify-between gap-4"><Link to="/" className="flex items-center gap-2 font-semibold"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-700 text-white"><FiHome /></span> PropManager</Link><span className="flex items-center gap-2 text-xs font-semibold uppercase text-red-700"><FiShield /> Avalanche audit</span></div>
        {error ? <section className="rounded-lg border border-rose-200 bg-white p-8 text-center shadow-sm dark:bg-dark-800"><FiAlertTriangle className="mx-auto h-10 w-10 text-rose-500" /><h1 className="mt-4 text-xl font-semibold">Verification unavailable</h1><p className="mt-2 text-sm text-gray-500">{error}</p></section> : <section className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-dark-800">
          <div className={`border-b p-6 ${snapshot.valid ? "border-emerald-200 bg-emerald-50" : "border-rose-200 bg-rose-50"}`}><div className="flex items-start gap-4">{snapshot.valid ? <FiCheckCircle className="mt-1 h-8 w-8 shrink-0 text-emerald-600" /> : <FiAlertTriangle className="mt-1 h-8 w-8 shrink-0 text-rose-600" />}<div><p className="text-xs font-semibold uppercase text-gray-600">Independent integrity check</p><h1 className="mt-1 text-2xl font-semibold text-gray-950">{snapshot.valid ? "Financial snapshot verified" : "Snapshot integrity failed"}</h1><p className="mt-2 text-sm text-gray-600">The stored report currently {snapshot.valid ? "matches" : "does not match"} its SHA-256 fingerprint.</p></div></div></div>
          <div className="space-y-6 p-6"><div><p className="text-xs font-semibold uppercase text-gray-500">Reporting period</p><h2 className="mt-1 text-xl font-semibold">{snapshot.period} Financial Report</h2></div><div className="grid grid-cols-2 gap-4 sm:grid-cols-4">{[["Revenue", snapshot.report_data.revenue], ["Expenses", snapshot.report_data.expenses], ["Net cash flow", snapshot.report_data.net_cash_flow]].map(([label, value]) => <div key={label}><p className="text-xs text-gray-500">{label}</p><p className="mt-1 text-sm font-semibold">{money(value)}</p></div>)}<div><p className="text-xs text-gray-500">Cash flow risk</p><p className="mt-1 text-sm font-semibold">{snapshot.report_data.cash_flow_risk}</p></div></div><div className="rounded-lg bg-gray-50 p-4 dark:bg-dark-900"><p className="text-xs font-semibold text-gray-600 dark:text-gray-300">Report SHA-256</p><p className="mt-2 break-all font-mono text-xs text-gray-500">{snapshot.report_hash}</p></div>{snapshot.avalanche_explorer_url ? <a href={snapshot.avalanche_explorer_url} target="_blank" rel="noreferrer" className="btn-primary"><FiExternalLink /> View immutable Avalanche transaction</a> : <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">The report hash is internally verified but has not yet been anchored to Avalanche.</p>}</div>
        </section>}
      </div>
    </main>
  );
}
