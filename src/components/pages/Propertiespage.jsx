import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { propertiesAPI } from "../../services/api";
import Modal from "../common/Modal";
import Badge from "../common/Badge";
import Pagination from "../common/Pagination";
import Spinner from "../common/Spinner";

const TYPES = ["apartment", "bedsitter", "office", "commercial"];
const TYPE_COLOR = { apartment: "blue", bedsitter: "green", office: "yellow", commercial: "purple" };
const BLANK = { name: "", property_type: "apartment", address: "", city: "", county: "", total_units: 1, description: "", amenities: "" };

function PropertyCard({ p, onClick }) {
  const rate = p.total_units_count > 0 ? Math.round((p.occupied_units / p.total_units_count) * 100) : 0;
  const gradients = { apartment: "from-blue-700 to-blue-500", bedsitter: "from-emerald-700 to-emerald-500", office: "from-amber-700 to-amber-500", commercial: "from-purple-700 to-purple-500" };
  return (
    <div onClick={onClick} className="card overflow-hidden cursor-pointer hover:border-primary-400 dark:hover:border-primary-500 transition-colors group">
      <div className={`h-32 bg-gradient-to-br ${gradients[p.property_type] || "from-gray-600 to-gray-400"} relative flex items-center justify-center`}>
        {p.images?.[0] ? (
          <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
        ) : (
          <svg className="w-12 h-12 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        )}
        <div className="absolute top-2 left-2">
          <Badge label={p.property_type} color={TYPE_COLOR[p.property_type] || "gray"} />
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-0.5 truncate">{p.name}</h3>
        <p className="text-xs text-gray-500 mb-3 truncate">{p.city}{p.county ? `, ${p.county}` : ""}</p>
        <div className="grid grid-cols-3 gap-2 text-center mb-3">
          {[["Units", p.total_units_count], ["Occupied", p.occupied_units], ["Rate", `${rate}%`]].map(([l, v]) => (
            <div key={l}>
              <p className="text-base font-semibold text-gray-900 dark:text-white">{v}</p>
              <p className="text-[10px] text-gray-400 uppercase tracking-wide">{l}</p>
            </div>
          ))}
        </div>
        <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-1.5">
          <div className="h-1.5 rounded-full bg-primary-500 transition-all" style={{ width: `${rate}%` }} />
        </div>
      </div>
    </div>
  );
}

export default function PropertiesPage() {
  const navigate = useNavigate();
  const [data, setData] = useState({ items: [], total: 0, pages: 1 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(BLANK);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    propertiesAPI.list({ page, size: 12, search: search || undefined, property_type: filterType || undefined })
      .then((r) => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page, search, filterType]);

  useEffect(() => { load(); }, [load]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await propertiesAPI.create({
        ...form,
        total_units: Number(form.total_units),
        amenities: form.amenities.split(",").map((a) => a.trim()).filter(Boolean),
      });
      toast.success("Property created!");
      setShowModal(false);
      setForm(BLANK);
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to create property");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Properties</h1>
          <p className="text-sm text-gray-500 mt-0.5">{data.total} properties found</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Add Property
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search properties…" className="input pl-9" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {["", ...TYPES].map((t) => (
            <button key={t} onClick={() => { setFilterType(t); setPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${filterType === t ? "bg-primary-600 text-white border-primary-600" : "bg-white dark:bg-dark-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"}`}>
              {t === "" ? "All" : t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex justify-center py-16"><Spinner /></div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {data.items.map((p) => (
              <PropertyCard key={p.id} p={p} onClick={() => navigate(`/properties/${p.id}`)} />
            ))}
            {data.items.length === 0 && (
              <div className="col-span-full text-center py-16 text-gray-400">No properties found.</div>
            )}
          </div>
          <Pagination page={page} pages={data.pages} total={data.total} size={12} onPageChange={setPage} />
        </>
      )}

      {/* Add Modal */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title="Add New Property" size="lg"
        footer={<>
          <button onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
          <button form="prop-form" type="submit" disabled={saving} className="btn-primary">
            {saving && <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
            {saving ? "Creating…" : "Create Property"}
          </button>
        </>}>
        <form id="prop-form" onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="label">Property Name *</label>
              <input required value={form.name} onChange={set("name")} className="input" placeholder="Kilimani Heights" />
            </div>
            <div>
              <label className="label">Type *</label>
              <select value={form.property_type} onChange={set("property_type")} className="input">
                {TYPES.map((t) => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Total Units</label>
              <input type="number" min="1" value={form.total_units} onChange={set("total_units")} className="input" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Address *</label>
              <input required value={form.address} onChange={set("address")} className="input" placeholder="123 Ngong Road" />
            </div>
            <div>
              <label className="label">City *</label>
              <input required value={form.city} onChange={set("city")} className="input" placeholder="Nairobi" />
            </div>
            <div>
              <label className="label">County</label>
              <input value={form.county} onChange={set("county")} className="input" placeholder="Nairobi County" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Amenities (comma-separated)</label>
              <input value={form.amenities} onChange={set("amenities")} className="input" placeholder="WiFi, Parking, Gym, Security" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Description</label>
              <textarea rows={3} value={form.description} onChange={set("description")} className="input resize-none" placeholder="Brief property description…" />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
