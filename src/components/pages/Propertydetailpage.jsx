import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { propertiesAPI, unitsAPI } from "../../services/api";
import Badge from "../common/Badge";
import Modal from "../common/Modal";
import Spinner from "../common/Spinner";

const STATUS_COLOR = { occupied: "green", vacant: "blue", reserved: "yellow", maintenance: "orange" };
const BLANK_UNIT = { unit_number: "", floor: 0, bedrooms: 1, bathrooms: 1, size_sqft: "", rent_amount: "", deposit_amount: "", description: "", features: "" };

export default function PropertyDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUnitModal, setShowUnitModal] = useState(false);
  const [editingUnit, setEditingUnit] = useState(null);
  const [form, setForm] = useState(BLANK_UNIT);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([propertiesAPI.get(id), unitsAPI.listByProperty(id)])
      .then(([p, u]) => { setProperty(p.data); setUnits(u.data.items || u.data); })
      .catch(() => { toast.error("Property not found"); navigate("/properties"); })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  useEffect(() => { load(); }, [load]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const openAdd = () => { setEditingUnit(null); setForm(BLANK_UNIT); setShowUnitModal(true); };
  const openEdit = (u) => {
    setEditingUnit(u);
    setForm({ ...u, features: (u.features || []).join(", ") });
    setShowUnitModal(true);
  };

  const handleSaveUnit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      floor: Number(form.floor),
      bedrooms: Number(form.bedrooms),
      bathrooms: Number(form.bathrooms),
      rent_amount: Number(form.rent_amount),
      deposit_amount: Number(form.deposit_amount),
      size_sqft: form.size_sqft ? Number(form.size_sqft) : null,
      features: form.features.split(",").map((f) => f.trim()).filter(Boolean),
    };
    try {
      if (editingUnit) {
        await unitsAPI.update(editingUnit.id, payload);
        toast.success("Unit updated!");
      } else {
        await unitsAPI.create(id, payload);
        toast.success("Unit added!");
      }
      setShowUnitModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to save unit");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex justify-center py-16"><Spinner /></div>;
  if (!property) return null;

  const occupied = units.filter((u) => u.status === "occupied").length;

  return (
    <div className="space-y-6">
      {/* Back */}
      <button onClick={() => navigate("/properties")} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        Back to Properties
      </button>

      {/* Header card */}
      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">{property.name}</h1>
              <Badge label={property.property_type} color={{ apartment: "blue", bedsitter: "green", office: "yellow", commercial: "purple" }[property.property_type] || "gray"} />
            </div>
            <p className="text-sm text-gray-500">{property.address}, {property.city}{property.county ? `, ${property.county}` : ""}</p>
            {property.amenities?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {property.amenities.map((a) => (
                  <span key={a} className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full">{a}</span>
                ))}
              </div>
            )}
          </div>
          <div className="flex gap-3">
            <button onClick={openAdd} className="btn-primary">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              Add Unit
            </button>
          </div>
        </div>
        {/* Stats strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-5 border-t border-gray-100 dark:border-gray-700">
          {[["Total Units", units.length], ["Occupied", occupied], ["Vacant", units.filter(u => u.status === "vacant").length], ["Occupancy", `${units.length ? Math.round(occupied / units.length * 100) : 0}%`]].map(([l, v]) => (
            <div key={l} className="text-center">
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">{v}</p>
              <p className="text-xs text-gray-500 uppercase tracking-wide mt-0.5">{l}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Units table */}
      <div className="card">
        <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700">
          <h2 className="text-sm font-semibold text-gray-800 dark:text-white">Units ({units.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-800/60">
              <tr>
                {["Unit #", "Floor", "Beds/Bath", "Size", "Rent (KES)", "Deposit", "Status", ""].map((h) => (
                  <th key={h} className="table-th">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700 bg-white dark:bg-dark-800">
              {units.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-10 text-sm text-gray-400">No units added yet.</td></tr>
              ) : units.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                  <td className="table-td font-semibold">{u.unit_number}</td>
                  <td className="table-td">{u.floor}</td>
                  <td className="table-td">{u.bedrooms}bd / {u.bathrooms}ba</td>
                  <td className="table-td">{u.size_sqft ? `${u.size_sqft} sqft` : "—"}</td>
                  <td className="table-td font-medium">{Number(u.rent_amount).toLocaleString()}</td>
                  <td className="table-td">{Number(u.deposit_amount).toLocaleString()}</td>
                  <td className="table-td"><Badge label={u.status} color={STATUS_COLOR[u.status] || "gray"} dot /></td>
                  <td className="table-td">
                    <button onClick={() => openEdit(u)} className="text-primary-600 hover:underline text-xs font-medium">Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Unit Modal */}
      <Modal open={showUnitModal} onClose={() => setShowUnitModal(false)}
        title={editingUnit ? "Edit Unit" : "Add Unit"} size="lg"
        footer={<>
          <button onClick={() => setShowUnitModal(false)} className="btn-secondary">Cancel</button>
          <button form="unit-form" type="submit" disabled={saving} className="btn-primary">
            {saving && <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
            {saving ? "Saving…" : editingUnit ? "Update Unit" : "Add Unit"}
          </button>
        </>}>
        <form id="unit-form" onSubmit={handleSaveUnit} className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="label">Unit Number *</label>
            <input required value={form.unit_number} onChange={set("unit_number")} className="input" placeholder="A-101" />
          </div>
          <div><label className="label">Floor</label><input type="number" min="0" value={form.floor} onChange={set("floor")} className="input" /></div>
          <div><label className="label">Bedrooms</label><input type="number" min="0" value={form.bedrooms} onChange={set("bedrooms")} className="input" /></div>
          <div><label className="label">Bathrooms</label><input type="number" min="0" value={form.bathrooms} onChange={set("bathrooms")} className="input" /></div>
          <div><label className="label">Size (sqft)</label><input type="number" value={form.size_sqft} onChange={set("size_sqft")} className="input" placeholder="650" /></div>
          <div><label className="label">Rent Amount (KES) *</label><input required type="number" min="0" value={form.rent_amount} onChange={set("rent_amount")} className="input" /></div>
          <div><label className="label">Deposit (KES)</label><input type="number" min="0" value={form.deposit_amount} onChange={set("deposit_amount")} className="input" /></div>
          <div className="col-span-2"><label className="label">Features (comma-separated)</label><input value={form.features} onChange={set("features")} className="input" placeholder="Balcony, AC, Parking" /></div>
          <div className="col-span-2"><label className="label">Description</label><textarea rows={2} value={form.description} onChange={set("description")} className="input resize-none" /></div>
        </form>
      </Modal>
    </div>
  );
}
