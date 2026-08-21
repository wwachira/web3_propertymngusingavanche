import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { Link } from "react-router-dom";
import { dashboardAPI, paymentsAPI } from "../../services/api";
import StatCard from "../common/StatCard";
import { useAuth } from "../../context/AuthContext";
import { getRoleLabel } from "../../utils/roles";

const PIE_COLORS = ["#2563eb", "#16a34a", "#d97706"];

const ROLE_COPY = {
  admin: {
    title: "Executive control center",
    subtitle: "Full portfolio, finance, operations, and user visibility.",
    actions: [
      { to: "/properties", label: "Review properties" },
      { to: "/tenants", label: "Manage tenants" },
      { to: "/reports", label: "Open reports" },
      { to: "/financial-controller", label: "Financial controller" },
    ],
  },
  property_manager: {
    title: "Manager operations desk",
    subtitle: "Focus on units, tenants, maintenance, and daily rent collection.",
    actions: [
      { to: "/properties", label: "Update properties" },
      { to: "/maintenance", label: "Maintenance queue" },
      { to: "/payments", label: "Record payments" },
      { to: "/financial-controller", label: "Financial controller" },
    ],
  },
  property_owner: {
    title: "Owner performance view",
    subtitle: "Track occupancy, revenue, arrears, and portfolio performance.",
    actions: [
      { to: "/reports", label: "View analytics" },
      { to: "/properties", label: "Portfolio" },
      { to: "/payments", label: "Payment history" },
      { to: "/financial-controller", label: "Financial controller" },
    ],
  },
  tenant: {
    title: "Tenant self-service",
    subtitle: "See rent status, payments, and maintenance updates in one place.",
    actions: [
      { to: "/payments", label: "View payments" },
      { to: "/maintenance", label: "Request maintenance" },
      { to: "/settings", label: "Account settings" },
    ],
  },
};

function QuickActions({ actions }) {
  return (
    <div className="flex flex-wrap gap-2">
      {actions.map((action) => (
        <Link key={action.to} to={action.to} className="btn-secondary">
          {action.label}
        </Link>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [arrears, setArrears] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  const role = user?.role || "tenant";
  const roleCopy = ROLE_COPY[role] || ROLE_COPY.tenant;
  const isTenant = role === "tenant";

  useEffect(() => {
    Promise.all([
      dashboardAPI.stats(),
      paymentsAPI.arrears(),
      dashboardAPI.activity(5),
    ]).then(([s, a, act]) => {
      setStats(s.data);
      setArrears((a.data || []).slice(0, 5));
      setActivity(act.data || []);
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const pieData = useMemo(() => [
    { name: "Occupied", value: stats?.occupied_units || 0 },
    { name: "Vacant", value: stats?.vacant_units || 0 },
    { name: "Reserved", value: stats?.reserved_units || 0 },
  ], [stats]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 rounded-full border-4 border-primary-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl bg-slate-950 text-white">
        <div className="grid gap-6 p-6 lg:grid-cols-[1fr_auto] lg:p-8">
          <div>
            <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-slate-200">
              {getRoleLabel(role)}
            </span>
            <h1 className="mt-4 text-2xl font-semibold sm:text-3xl">{roleCopy.title}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              Welcome back, {user?.full_name}. {roleCopy.subtitle}
            </p>
          </div>
          <div className="self-end">
            <QuickActions actions={roleCopy.actions} />
          </div>
        </div>
      </section>

      {isTenant ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <StatCard title="Rent Status" value="Up to date" color="green" subtitle="Based on current account records" iconPath="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          <StatCard title="Open Requests" value={stats?.open_maintenance ?? 0} color="yellow" subtitle="Maintenance in progress" iconPath="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <StatCard title="Payment Window" value="Monthly" color="blue" subtitle="Use Payments for receipts" iconPath="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard title="Properties" value={stats?.total_properties ?? 0} color="blue" subtitle="Active portfolio" iconPath="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          <StatCard title="Occupancy" value={`${stats?.occupancy_rate ?? 0}%`} color="green" subtitle={`${stats?.occupied_units ?? 0} / ${stats?.total_units ?? 0} units`} iconPath="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
          <StatCard title="Monthly Revenue" value={`KES ${(stats?.monthly_revenue || 0).toLocaleString()}`} color="purple" subtitle="Collected this month" iconPath="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
          <StatCard title="Maintenance" value={stats?.open_maintenance ?? 0} color="yellow" subtitle="Pending and in progress" iconPath="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        </div>
      )}

      {!isTenant && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="card p-5 lg:col-span-2">
            <h3 className="mb-4 text-sm font-semibold text-gray-800 dark:text-white">Revenue, Last 6 Months</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={stats?.revenue_trend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`} />
                <Tooltip formatter={(value) => [`KES ${value.toLocaleString()}`, "Revenue"]} />
                <Bar dataKey="revenue" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card p-5">
            <h3 className="mb-4 text-sm font-semibold text-gray-800 dark:text-white">Unit Status</h3>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} dataKey="value" paddingAngle={3}>
                  {pieData.map((item, index) => (
                    <Cell key={item.name} fill={PIE_COLORS[index]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend iconType="circle" iconSize={8} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 dark:border-gray-700">
            <h3 className="text-sm font-semibold text-gray-800 dark:text-white">{isTenant ? "Payment Notes" : "Rent Arrears"}</h3>
            <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
              {arrears.length} overdue
            </span>
          </div>
          {arrears.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-400">{isTenant ? "No overdue payment notices." : "All tenants are up to date."}</p>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {arrears.map((item, index) => (
                <div key={`${item.lease_id}-${index}`} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{item.tenant}</p>
                    <p className="text-xs text-gray-500">Unit {item.unit} - {item.period}</p>
                  </div>
                  <span className="text-sm font-semibold text-red-600">KES {(item.amount_due || 0).toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="border-b border-gray-100 px-5 py-4 dark:border-gray-700">
            <h3 className="text-sm font-semibold text-gray-800 dark:text-white">{isTenant ? "Account Updates" : "Recent Activity"}</h3>
          </div>
          {activity.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-400">No recent activity.</p>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {activity.map((item) => (
                <div key={item.id} className="flex items-start gap-3 px-5 py-3">
                  <div className="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30">
                    <div className="h-2 w-2 rounded-full bg-blue-500" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-800 dark:text-gray-200">{item.action}</p>
                    <p className="mt-0.5 text-xs text-gray-400">{new Date(item.created_at).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
