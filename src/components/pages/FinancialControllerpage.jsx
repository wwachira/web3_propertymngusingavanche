import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  FiActivity,
  FiAlertTriangle,
  FiArrowDownRight,
  FiArrowUpRight,
  FiCheckCircle,
  FiExternalLink,
  FiLink,
  FiShield,
  FiTrendingUp,
} from "react-icons/fi";

import { financialControllerAPI, paymentsAPI } from "../../services/api";
import Modal from "../common/Modal";
import Spinner from "../common/Spinner";
import MonthlyControlPanel from "../financial/MonthlyControlPanel";

const EMPTY_LINK = { payment_id: "", tx_hash: "", network: "avalanche-fuji" };

const INSIGHT_STYLES = {
  positive: "border-emerald-200 bg-emerald-50 text-emerald-800",
  warning: "border-amber-200 bg-amber-50 text-amber-900",
  critical: "border-rose-200 bg-rose-50 text-rose-800",
  info: "border-blue-200 bg-blue-50 text-blue-800",
};

function MoneyMetric({ label, value, tone = "slate", icon: Icon, note }) {
  const tones = {
    emerald: "bg-emerald-100 text-emerald-700",
    rose: "bg-rose-100 text-rose-700",
    amber: "bg-amber-100 text-amber-800",
    slate: "bg-slate-100 text-slate-700",
  };

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase text-gray-500">{label}</p>
          <p className="mt-2 text-2xl font-semibold text-gray-950 dark:text-white">KES {Number(value || 0).toLocaleString()}</p>
          <p className="mt-1 text-xs text-gray-500">{note}</p>
        </div>
        <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${tones[tone]}`}><Icon /></span>
      </div>
    </div>
  );
}

export default function FinancialControllerPage() {
  const [overview, setOverview] = useState(null);
  const [records, setRecords] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showLink, setShowLink] = useState(false);
  const [linkForm, setLinkForm] = useState(EMPTY_LINK);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [overviewResponse, recordsResponse, paymentsResponse] = await Promise.all([
        financialControllerAPI.overview(),
        financialControllerAPI.blockchainRecords(),
        paymentsAPI.list({ size: 100 }),
      ]);
      setOverview(overviewResponse.data);
      setRecords(recordsResponse.data);
      setPayments(paymentsResponse.data.items || []);
    } catch (error) {
      toast.error(error.response?.data?.detail || "Could not load financial controller");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const set = (key) => (event) => setLinkForm((current) => ({ ...current, [key]: event.target.value }));

  const handleLink = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await financialControllerAPI.linkBlockchainRecord(linkForm);
      toast.success("Avalanche transaction linked");
      setLinkForm(EMPTY_LINK);
      setShowLink(false);
      load();
    } catch (error) {
      toast.error(error.response?.data?.detail || "Could not link transaction");
    } finally {
      setSaving(false);
    }
  };

  if (loading && !overview) {
    return <div className="flex min-h-[50vh] items-center justify-center"><Spinner /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase text-emerald-700"><FiActivity /> Automated financial intelligence</div>
          <h1 className="mt-1 text-2xl font-semibold text-gray-950 dark:text-white">AI Financial Controller</h1>
          <p className="mt-1 text-sm text-gray-500">Cash flow, risk signals, forecasting, and Avalanche C-Chain payment evidence.</p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
          <FiShield /> Risk level: {overview?.risk_level || "low"}
        </div>
      </div>

      <MonthlyControlPanel />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MoneyMetric label="Collected" value={overview?.income} tone="emerald" icon={FiArrowUpRight} note={overview?.period} />
        <MoneyMetric label="Expenses" value={overview?.expenses} tone="rose" icon={FiArrowDownRight} note="Current month" />
        <MoneyMetric label="Net cash flow" value={overview?.net_cash_flow} tone={overview?.net_cash_flow >= 0 ? "emerald" : "rose"} icon={FiTrendingUp} note="Income less expenses" />
        <MoneyMetric label="90-day forecast" value={overview?.forecast_profit} tone="amber" icon={FiActivity} note="Expected monthly profit" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <section className="card overflow-hidden">
          <div className="border-b border-gray-100 px-5 py-4 dark:border-gray-700">
            <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Controller insights</h2>
          </div>
          <div className="space-y-3 p-5">
            {(overview?.insights || []).map((insight) => (
              <article key={insight.title} className={`rounded-lg border p-4 ${INSIGHT_STYLES[insight.level] || INSIGHT_STYLES.info}`}>
                <div className="flex items-start gap-3">
                  {insight.level === "positive" ? <FiCheckCircle className="mt-0.5 shrink-0" /> : <FiAlertTriangle className="mt-0.5 shrink-0" />}
                  <div>
                    <h3 className="text-sm font-semibold">{insight.title}</h3>
                    <p className="mt-1 text-xs leading-5 opacity-80">{insight.message}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4 dark:border-gray-700">
            <div>
              <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Avalanche payment ledger</h2>
              <p className="mt-0.5 text-xs text-gray-500">Linked C-Chain transactions for recorded rent payments.</p>
            </div>
            <button type="button" onClick={() => setShowLink(true)} disabled={payments.length === 0} className="btn-primary">
              <FiLink /> Link transaction
            </button>
          </div>

          {records.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <FiShield className="mx-auto h-8 w-8 text-gray-300" />
              <p className="mt-3 text-sm font-medium text-gray-700 dark:text-gray-200">No Avalanche transactions linked</p>
              <p className="mt-1 text-xs text-gray-500">Record a payment first, then attach its C-Chain transaction hash.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead><tr className="border-b border-gray-100 dark:border-gray-700">
                  <th className="table-th">Period</th><th className="table-th">Amount</th><th className="table-th">Network</th><th className="table-th">Transaction</th>
                </tr></thead>
                <tbody>
                  {records.map((record) => (
                    <tr key={record.id} className="border-b border-gray-50 last:border-0 dark:border-gray-700">
                      <td className="table-td">{record.period_month}</td>
                      <td className="table-td font-medium">KES {Number(record.amount || 0).toLocaleString()}</td>
                      <td className="table-td"><span className="rounded bg-red-50 px-2 py-1 text-xs font-medium text-red-700">{record.chain_id === 43114 ? "Mainnet" : "Fuji"}</span></td>
                      <td className="table-td">
                        <a href={record.explorer_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-mono text-xs text-primary-600 hover:underline">
                          {record.tx_hash.slice(0, 10)}...{record.tx_hash.slice(-6)} <FiExternalLink />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <Modal
        open={showLink}
        onClose={() => setShowLink(false)}
        title="Link Avalanche Transaction"
        size="md"
        footer={(
          <>
            <button type="button" onClick={() => setShowLink(false)} className="btn-secondary">Cancel</button>
            <button type="submit" form="avalanche-link-form" disabled={saving} className="btn-primary">{saving ? "Linking..." : "Link Transaction"}</button>
          </>
        )}
      >
        <form id="avalanche-link-form" onSubmit={handleLink} className="space-y-4">
          <div>
            <label className="label">Payment *</label>
            <select required value={linkForm.payment_id} onChange={set("payment_id")} className="input">
              <option value="">Select a recorded payment</option>
              {payments.map((payment) => (
                <option key={payment.id} value={payment.id}>{payment.period_month} - KES {Number(payment.amount).toLocaleString()} - {payment.reference || payment.id.slice(0, 8)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Avalanche network *</label>
            <select value={linkForm.network} onChange={set("network")} className="input">
              <option value="avalanche-fuji">Fuji Testnet (Chain ID 43113)</option>
              <option value="avalanche-mainnet">C-Chain Mainnet (Chain ID 43114)</option>
            </select>
          </div>
          <div>
            <label className="label">Transaction hash *</label>
            <input required value={linkForm.tx_hash} onChange={set("tx_hash")} className="input font-mono" placeholder="0x..." minLength={66} maxLength={66} />
          </div>
          <p className="rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-800">
            This links an existing on-chain transaction to the payment record. Fund transfers remain controlled by the connected wallet or smart contract.
          </p>
        </form>
      </Modal>
    </div>
  );
}
