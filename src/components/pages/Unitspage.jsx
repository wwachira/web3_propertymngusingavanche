import React, { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { unitsAPI, propertiesAPI } from "../../services/api";
import Table from "../common/Table";
import Badge from "../common/Badge";
import Pagination from "../common/Pagination";
import Spinner from "../common/Spinner";
import Modal from "../common/Modal";

const STATUS_COLOR = { occupied: "green", vacant: "blue", reserved: "yellow", maintenance: "orange" };
const BLANK_UNIT = {
  property_id: "",
  unit_number: "",
  floor: 0,
  bedrooms: 1,
  bathrooms: 1,
  rent_amount: "",
  deposit_amount: "",
  features: "",
};

export default function UnitsPage() {
  const [data, setData] = useState({ items: [], total: 0, pages: 1 });
  const [properties, setProperties] = useState([]);
  const [page, setPage] = useState(1);
  const [filterStatus, setFilterStatus] = useState("");
  const [filterProperty, setFilterProperty] = useState("");
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(BLANK_UNIT);

  const load = useCallback(() => {
    setLoading(true);
    unitsAPI.list({ page, size: 20, status: filterStatus || undefined, property_id: filterProperty || undefined })
      .then((r) => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page, filterStatus, filterProperty]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    propertiesAPI.list({ size: 100 }).then((r) => setProperties(r.data.items)).catch(() => {});
  }, []);

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const handleCreate = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const { property_id: propertyId, features, ...values } = form;
      await unitsAPI.create(propertyId, {
        ...values,
        floor: Number(values.floor),
        bedrooms: Number(values.bedrooms),
        bathrooms: Number(values.bathrooms),
        rent_amount: Number(values.rent_amount),
        deposit_amount: Number(values.deposit_amount || 0),
        features: features.split(",").map((item) => item.trim()).filter(Boolean),
      });
      toast.success("Unit created!");
      setForm(BLANK_UNIT);
      setShowModal(false);
      load();
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to create unit");
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: "unit_number",   label: "Unit #",   render: (v) => <span className="font-semibold">{v}</span> },
    { key: "property_name", label: "Property" },
    { key: "floor",         label: "Floor" },
    { key: "bedrooms",      label: "Beds",   render: (v, r) => `${v}bd / ${r.bathrooms}ba` },
    { key: "rent_amount",   label: "Rent (KES)", render: (v) => Number(v).toLocaleString() },
    { key: "status",        label: "Status", render: (v) => <Badge label={v} color={STATUS_COLOR[v] || "gray"} dot /> },
    { key: "tenant_name",   label: "Tenant", render: (v) => v || <span className="text-gray-400 text-xs">Unoccupied</span> },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Units</h1>
          <p className="text-sm text-gray-500 mt-0.5">{data.total} total units</p>
        </div>
        <button type="button" onClick={() => setShowModal(true)} className="btn-primary" disabled={properties.length === 0}>
          <span className="text-lg leading-none">+</span>
          Add Unit
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <select value={filterProperty} onChange={(e) => { setFilterProperty(e.target.value); setPage(1); }} className="input max-w-[220px]">
          <option value="">All Properties</option>
          {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <div className="flex gap-2 flex-wrap">
          {["", "occupied", "vacant", "reserved", "maintenance"].map((s) => (
            <button key={s} onClick={() => { setFilterStatus(s); setPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${filterStatus === s ? "bg-primary-600 text-white border-primary-600" : "bg-white dark:bg-dark-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"}`}>
              {s === "" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        {loading ? <div className="flex justify-center py-12"><Spinner /></div> : (
          <Table columns={columns} data={data.items} />
        )}
      </div>
      <Pagination page={page} pages={data.pages} total={data.total} size={20} onPageChange={setPage} />

      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title="Add Unit"
        size="md"
        footer={(
          <>
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" form="unit-form" disabled={saving} className="btn-primary">
              {saving ? "Creating..." : "Create Unit"}
            </button>
          </>
        )}
      >
        <form id="unit-form" onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="label">Property *</label>
            <select required value={form.property_id} onChange={set("property_id")} className="input">
              <option value="">Select a property</option>
              {properties.map((property) => <option key={property.id} value={property.id}>{property.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Unit number *</label><input required value={form.unit_number} onChange={set("unit_number")} className="input" placeholder="A-101" /></div>
            <div><label className="label">Floor</label><input type="number" min="0" value={form.floor} onChange={set("floor")} className="input" /></div>
            <div><label className="label">Bedrooms</label><input type="number" min="0" value={form.bedrooms} onChange={set("bedrooms")} className="input" /></div>
            <div><label className="label">Bathrooms</label><input type="number" min="1" value={form.bathrooms} onChange={set("bathrooms")} className="input" /></div>
            <div><label className="label">Monthly rent (KES) *</label><input required type="number" min="1" value={form.rent_amount} onChange={set("rent_amount")} className="input" /></div>
            <div><label className="label">Deposit (KES)</label><input type="number" min="0" value={form.deposit_amount} onChange={set("deposit_amount")} className="input" /></div>
          </div>
          <div><label className="label">Features</label><input value={form.features} onChange={set("features")} className="input" placeholder="Balcony, parking, fibre" /></div>
        </form>
      </Modal>
    </div>
  );
}
