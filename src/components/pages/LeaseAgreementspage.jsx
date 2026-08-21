import React, { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  FiCalendar, FiCheck, FiCheckCircle, FiClock, FiEdit3, FiExternalLink,
  FiFileText, FiMapPin, FiShield, FiX,
} from "react-icons/fi";

import { useAuth } from "../../context/AuthContext";
import { leaseAgreementAPI } from "../../services/api";
import { anchorHashOnFuji } from "../../utils/avalanche";
import Modal from "../common/Modal";
import Spinner from "../common/Spinner";

const STAFF_ROLES = ["admin", "property_manager", "property_owner"];
const errorMessage = (error, fallback) => error.response?.data?.detail || error.message || fallback;
const minimumNoticeDate = () => {
  const value = new Date();
  value.setDate(value.getDate() + 30);
  return value.toISOString().slice(0, 10);
};

function StatusBadge({ value }) {
  const styles = {
    draft: "bg-gray-100 text-gray-700", awaiting_signature: "bg-amber-100 text-amber-800", signed: "bg-blue-100 text-blue-700",
    anchored: "bg-emerald-100 text-emerald-700", pending: "bg-amber-100 text-amber-800",
    approved: "bg-emerald-100 text-emerald-700", declined: "bg-rose-100 text-rose-700",
  };
  const label = value ? value.replaceAll("_", " ") : "not generated";
  return <span className={`rounded px-2 py-1 text-xs font-semibold capitalize ${styles[value] || styles.draft}`}>{label}</span>;
}

export default function LeaseAgreementsPage() {
  const { user } = useAuth();
  const isStaff = STAFF_ROLES.includes(user?.role);
  const isTenant = user?.role === "tenant";
  const [leases, setLeases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [selected, setSelected] = useState(null);
  const [signing, setSigning] = useState(null);
  const [noticeLease, setNoticeLease] = useState(null);
  const [signature, setSignature] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [notice, setNotice] = useState({ intended_move_out_date: minimumNoticeDate(), reason: "" });

  const load = useCallback(async () => {
    try {
      const response = await leaseAgreementAPI.workspace();
      setLeases(response.data);
    } catch (error) {
      toast.error(errorMessage(error, "Could not load lease agreements"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const activeCount = useMemo(() => leases.filter((item) => item.is_active).length, [leases]);
  const signedCount = useMemo(() => leases.filter((item) => item.agreement?.tenant_signed_at).length, [leases]);
  const noticeCount = useMemo(() => leases.filter((item) => item.notice?.status === "pending").length, [leases]);

  const perform = async (key, action, success) => {
    setBusy(key);
    try {
      await action();
      toast.success(success);
      await load();
    } catch (error) {
      toast.error(errorMessage(error, "The request could not be completed"));
    } finally {
      setBusy("");
    }
  };

  const generate = (lease) => perform(`generate-${lease.lease_id}`, () => leaseAgreementAPI.generate(lease.lease_id), "Agreement generated");

  const sign = async (event) => {
    event.preventDefault();
    if (!accepted) return toast.error("Confirm that you accept the agreement");
    await perform(`sign-${signing.lease_id}`, () => leaseAgreementAPI.sign(signing.lease_id, { signature_name: signature, accepted: true }), "Agreement signed successfully");
    setSigning(null); setSignature(""); setAccepted(false);
  };

  const anchorAgreement = async (lease) => {
    setBusy(`anchor-${lease.lease_id}`);
    try {
      const proof = await anchorHashOnFuji(lease.agreement.document_hash);
      await leaseAgreementAPI.anchor(lease.lease_id, proof);
      toast.success("Agreement hash anchored on Avalanche Fuji");
      await load();
    } catch (error) {
      toast.error(errorMessage(error, "Wallet transaction was not completed"));
    } finally { setBusy(""); }
  };

  const verify = async (lease) => {
    try {
      const response = await leaseAgreementAPI.verify(lease.lease_id);
      toast[response.data.valid ? "success" : "error"](response.data.valid ? "Agreement integrity verified" : "Agreement content has changed");
    } catch (error) { toast.error(errorMessage(error, "Could not verify agreement")); }
  };

  const submitNotice = async (event) => {
    event.preventDefault();
    await perform(`notice-${noticeLease.lease_id}`, () => leaseAgreementAPI.submitNotice(noticeLease.lease_id, notice), "30-day notice submitted");
    setNoticeLease(null); setNotice({ intended_move_out_date: minimumNoticeDate(), reason: "" });
  };

  const reviewNotice = (lease, status) => perform(`review-${lease.notice.id}`, () => leaseAgreementAPI.reviewNotice(lease.notice.id, status), `Notice ${status}`);

  if (loading) return <div className="flex min-h-[50vh] items-center justify-center"><Spinner /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase text-red-700"><FiShield /> Digital lease integrity</p>
          <h1 className="mt-1 text-2xl font-semibold text-gray-950 dark:text-white">Lease Agreements & Notices</h1>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">Sign leases electronically, submit relocation notice, and anchor signed document hashes on Avalanche.</p>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          {[['Active', activeCount], ['Signed', signedCount], ['Notices', noticeCount]].map(([label, value]) => (
            <div key={label} className="rounded-lg border border-gray-200 bg-white px-4 py-2 dark:border-gray-700 dark:bg-dark-800">
              <p className="text-lg font-semibold text-gray-950 dark:text-white">{value}</p><p className="text-[11px] text-gray-500">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {leases.length === 0 ? (
        <div className="card py-16 text-center"><FiFileText className="mx-auto h-9 w-9 text-gray-300" /><p className="mt-3 text-sm font-medium">No leases are available for this account.</p></div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {leases.map((lease) => (
            <article key={lease.lease_id} className="card overflow-hidden">
              <div className="flex items-start justify-between gap-3 border-b border-gray-100 p-5 dark:border-gray-700">
                <div>
                  <h2 className="text-base font-semibold text-gray-950 dark:text-white">{lease.property_name} · Unit {lease.unit_number}</h2>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-500"><FiMapPin /> {lease.tenant_name} · KES {Number(lease.rent_amount).toLocaleString()}/month</p>
                </div>
                <StatusBadge value={lease.agreement?.status} />
              </div>
              <div className="space-y-4 p-5">
                <div className="grid gap-3 text-sm sm:grid-cols-2">
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300"><FiCalendar className="text-gray-400" /> {lease.start_date} to {lease.end_date}</div>
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300"><FiClock className="text-gray-400" /> Rent due on day {lease.payment_day}</div>
                </div>

                {lease.notice && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                    <div><p className="font-semibold">Move-out: {lease.notice.intended_move_out_date}</p><p className="text-xs opacity-80">{lease.notice.reason || "No reason provided"}</p></div>
                    <StatusBadge value={lease.notice.status} />
                  </div>
                )}

                {lease.agreement?.avalanche_explorer_url && (
                  <a href={lease.agreement.avalanche_explorer_url} target="_blank" rel="noreferrer" className="flex items-center gap-2 font-mono text-xs text-red-700 hover:underline">
                    <FiExternalLink /> View Avalanche proof {lease.agreement.avalanche_tx_hash.slice(0, 10)}...
                  </a>
                )}

                <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-4 dark:border-gray-700">
                  {isStaff && !lease.agreement && <button onClick={() => generate(lease)} disabled={busy !== ""} className="btn-primary"><FiFileText /> Generate agreement</button>}
                  {lease.agreement && <button onClick={() => setSelected(lease)} className="btn-secondary"><FiFileText /> View</button>}
                  {isTenant && ["draft", "awaiting_signature"].includes(lease.agreement?.status) && <button onClick={() => { setSigning(lease); setSignature(user.full_name || ""); }} className="btn-primary"><FiEdit3 /> Sign agreement</button>}
                  {lease.agreement?.tenant_signed_at && !lease.agreement.avalanche_tx_hash && <button onClick={() => anchorAgreement(lease)} disabled={busy !== ""} className="btn-secondary"><FiShield /> Anchor on Fuji</button>}
                  {lease.agreement && <button onClick={() => verify(lease)} className="btn-secondary"><FiCheckCircle /> Verify</button>}
                  {isTenant && lease.is_active && !["pending", "approved"].includes(lease.notice?.status) && <button onClick={() => setNoticeLease(lease)} className="btn-secondary"><FiCalendar /> Give 30-day notice</button>}
                  {isStaff && lease.notice?.status === "pending" && <><button onClick={() => reviewNotice(lease, "approved")} className="btn-secondary"><FiCheck /> Approve notice</button><button onClick={() => reviewNotice(lease, "declined")} className="btn-secondary"><FiX /> Decline</button></>}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title="Residential Lease Agreement" size="xl">
        {selected?.agreement && <div className="space-y-4"><pre className="whitespace-pre-wrap rounded-lg bg-gray-50 p-5 font-sans text-sm leading-6 text-gray-700 dark:bg-dark-900 dark:text-gray-200">{selected.agreement.content}</pre><div className="rounded-lg border border-gray-200 p-4 text-xs dark:border-gray-700"><p className="font-semibold text-gray-700 dark:text-gray-200">Document SHA-256</p><p className="mt-1 break-all font-mono text-gray-500">{selected.agreement.document_hash}</p>{selected.agreement.tenant_signature_name && <p className="mt-3"><strong>Signed by:</strong> {selected.agreement.tenant_signature_name} on {new Date(selected.agreement.tenant_signed_at).toLocaleString()}</p>}</div></div>}
      </Modal>

      <Modal open={Boolean(signing)} onClose={() => setSigning(null)} title="Sign Lease Agreement" footer={<><button onClick={() => setSigning(null)} className="btn-secondary">Cancel</button><button type="submit" form="lease-sign-form" className="btn-primary"><FiEdit3 /> Sign agreement</button></>}>
        <form id="lease-sign-form" onSubmit={sign} className="space-y-4"><p className="text-sm leading-6 text-gray-600 dark:text-gray-300">Your typed legal name and timestamp will form the electronic signature. Review the full agreement before signing.</p><div><label className="label">Full legal name *</label><input className="input" required minLength={3} value={signature} onChange={(e) => setSignature(e.target.value)} /></div><label className="flex items-start gap-3 rounded-lg border border-gray-200 p-3 text-sm dark:border-gray-700"><input className="mt-1" type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} /><span>I have read and accept the lease terms and intend this electronic signature to be binding.</span></label></form>
      </Modal>

      <Modal open={Boolean(noticeLease)} onClose={() => setNoticeLease(null)} title="Submit Move-out Notice" footer={<><button onClick={() => setNoticeLease(null)} className="btn-secondary">Cancel</button><button type="submit" form="notice-form" className="btn-primary"><FiCalendar /> Submit notice</button></>}>
        <form id="notice-form" onSubmit={submitNotice} className="space-y-4"><p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">The intended move-out date must be at least 30 calendar days from today.</p><div><label className="label">Intended move-out date *</label><input className="input" required type="date" min={minimumNoticeDate()} value={notice.intended_move_out_date} onChange={(e) => setNotice((v) => ({ ...v, intended_move_out_date: e.target.value }))} /></div><div><label className="label">Reason (optional)</label><textarea className="input min-h-24" maxLength={500} value={notice.reason} onChange={(e) => setNotice((v) => ({ ...v, reason: e.target.value }))} placeholder="Tell the property team anything useful for the handover" /></div></form>
      </Modal>
    </div>
  );
}
