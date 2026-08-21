import React, { useState, useEffect } from "react";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import { reportsAPI } from "../../services/api";
import StatCard from "../common/StatCard";
import Spinner from "../common/Spinner";

const PIE_COLORS = ["#2563eb", "#16a34a", "#d97706", "#dc2626", "#7c3aed", "#0891b2", "#db2777"];
const THIS_YEAR = new Date().getFullYear();

export default function ReportsPage() {
  const [tab, setTab] = useState("rent");
  const [year, setYear] = useState(THIS_YEAR);
  const [rentData, setRentData]     = useState([]);
  const [occData, setOccData]       = useState([]);
  const [expData, setExpData]       = useState([]);
  const [maintData, setMaintData]   = useState({ by_status: [], by_category: [] });
  const [tenantData, setTenantData] = useState(null);
  const [loading, setLoading]       = useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      reportsAPI.rentCollection({ year }),
      reportsAPI.occupancy(),
      reportsAPI.expenses({ year }),
      reportsAPI.maintenance({ year }),
      reportsAPI.tenants(),
    ]).then(([r, o, e, m, t]) => {
      setRentData(r.data);
      setOccData(o.data);
      setExpData(e.data);
      setMaintData(m.data);
      setTenantData(t.data);
    }).catch(console.error).finally(() => setLoading(false));
  }, [year]);

  const totalRevenue = rentData.reduce((s, r) => s + (r.total_collected || 0), 0);
  const avgOccupancy = occData.length ? Math.round(occData.reduce((s, o) => s + o.occupancy_rate, 0) / occData.length) : 0;
  const totalExpenses = expData.reduce((s, e) => s + (e.total || 0), 0);

  const TABS = [
    { id: "rent",       label: "Rent Collection" },
    { id: "occupancy",  label: "Occupancy" },
    { id: "expenses",   label: "Expenses" },
    { id: "maintenance",label: "Maintenance" },
    { id: "tenants",    label: "Tenants" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Reports & Analytics</h1>
          <p className="text-sm text-gray-500 mt-0.5">Business insights and property performance</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Year:</label>
          <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="input max-w-[110px]">
            {[THIS_YEAR, THIS_YEAR - 1, THIS_YEAR - 2].map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Annual Revenue" value={`KES ${(totalRevenue / 1000).toFixed(0)}K`} color="green"
          iconPath="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" subtitle={String(year)} />
        <StatCard title="Avg Occupancy" value={`${avgOccupancy}%`} color="blue"
          iconPath="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" subtitle="Across all properties" />
        <StatCard title="Total Expenses" value={`KES ${(totalExpenses / 1000).toFixed(0)}K`} color="red"
          iconPath="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" subtitle={String(year)} />
        <StatCard title="Total Tenants" value={tenantData?.total_tenants ?? "—"} color="purple"
          iconPath="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
          subtitle={`${tenantData?.active_tenants ?? "—"} active`} />
      </div>

      {/* Tabs */}
      <div className="flex gap-0 border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
        {TABS.map(({ id, label }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`px-5 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors whitespace-nowrap ${tab === id ? "border-primary-600 text-primary-600" : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400"}`}>
            {label}
          </button>
        ))}
      </div>

      {loading ? <div className="flex justify-center py-16"><Spinner /></div> : (
        <>
          {/* RENT COLLECTION */}
          {tab === "rent" && (
            <div className="space-y-5">
              <div className="card p-5">
                <h3 className="text-sm font-semibold mb-4 text-gray-800 dark:text-white">Monthly Rent Collection — {year}</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={rentData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="period" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
                    <Tooltip formatter={(v) => `KES ${v.toLocaleString()}`} />
                    <Legend />
                    <Bar dataKey="total_collected" name="Collected" fill="#2563eb" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="card overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-800/60">
                    <tr>
                      {["Period", "Payments", "Collected (KES)", "Penalties (KES)"].map((h) => (
                        <th key={h} className="table-th">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-700 bg-white dark:bg-dark-800">
                    {rentData.map((r) => (
                      <tr key={r.period} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                        <td className="table-td font-medium">{r.period}</td>
                        <td className="table-td">{r.payment_count}</td>
                        <td className="table-td font-semibold text-green-600">KES {(r.total_collected || 0).toLocaleString()}</td>
                        <td className="table-td text-red-500">KES {(r.total_penalties || 0).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* OCCUPANCY */}
          {tab === "occupancy" && (
            <div className="space-y-5">
              <div className="card p-5">
                <h3 className="text-sm font-semibold mb-4 text-gray-800 dark:text-white">Occupancy Rate by Property</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={occData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" domain={[0, 100]} tickFormatter={(v) => `${v}%`} tick={{ fontSize: 11 }} />
                    <YAxis dataKey="property_name" type="category" width={130} tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(v) => `${v}%`} />
                    <Bar dataKey="occupancy_rate" name="Occupancy %" fill="#2563eb" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="card overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-800/60">
                    <tr>{["Property", "Type", "City", "Total", "Occupied", "Vacant", "Reserved", "Rate"].map((h) => <th key={h} className="table-th">{h}</th>)}</tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-700 bg-white dark:bg-dark-800">
                    {occData.map((r) => (
                      <tr key={r.property_id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                        <td className="table-td font-medium">{r.property_name}</td>
                        <td className="table-td capitalize">{r.property_type}</td>
                        <td className="table-td">{r.city}</td>
                        <td className="table-td">{r.total_units}</td>
                        <td className="table-td text-green-600 font-medium">{r.occupied}</td>
                        <td className="table-td text-blue-600">{r.vacant}</td>
                        <td className="table-td text-yellow-600">{r.reserved}</td>
                        <td className="table-td font-semibold">{r.occupancy_rate}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* EXPENSES */}
          {tab === "expenses" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="card p-5">
                <h3 className="text-sm font-semibold mb-4 text-gray-800 dark:text-white">Expenses by Category — {year}</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={expData} cx="50%" cy="50%" outerRadius={100} dataKey="total" nameKey="category"
                      label={({ category, percent }) => `${category} ${(percent * 100).toFixed(0)}%`}>
                      {expData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v) => `KES ${v.toLocaleString()}`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="card overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-800/60">
                    <tr>{["Category", "Count", "Total (KES)"].map((h) => <th key={h} className="table-th">{h}</th>)}</tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-700 bg-white dark:bg-dark-800">
                    {expData.map((r) => (
                      <tr key={r.category} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                        <td className="table-td capitalize font-medium">{r.category?.replace(/_/g, " ")}</td>
                        <td className="table-td">{r.count}</td>
                        <td className="table-td font-semibold text-red-600">KES {(r.total || 0).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MAINTENANCE */}
          {tab === "maintenance" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="card p-5">
                <h3 className="text-sm font-semibold mb-4 text-gray-800 dark:text-white">By Status — {year}</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie data={maintData.by_status} cx="50%" cy="50%" outerRadius={90} dataKey="count" nameKey="status">
                      {maintData.by_status.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="card p-5">
                <h3 className="text-sm font-semibold mb-4 text-gray-800 dark:text-white">By Category — {year}</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={maintData.by_category}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="category" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* TENANTS */}
          {tab === "tenants" && tenantData && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard title="Total Tenants"    value={tenantData.total_tenants}    color="blue"   iconPath="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" subtitle="Registered profiles" />
              <StatCard title="Active Tenants"   value={tenantData.active_tenants}   color="green"  iconPath="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" subtitle="With active leases" />
              <StatCard title="Inactive Tenants" value={tenantData.inactive_tenants} color="gray"   iconPath="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" subtitle="No active lease" />
            </div>
          )}
        </>
      )}
    </div>
  );
}
