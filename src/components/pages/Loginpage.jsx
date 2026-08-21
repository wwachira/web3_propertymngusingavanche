import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { getRoleHomePath } from "../../utils/roles";
import { FiBriefcase, FiHome, FiUser } from "react-icons/fi";

const QUICK_ROLES = [
  { role: "property_manager", label: "Manager", icon: FiBriefcase },
  { role: "property_owner", label: "Owner", icon: FiHome },
  { role: "tenant", label: "Tenant", icon: FiUser },
];

export default function LoginPage() {
  const { login, loginAsDemo } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [quickLoading, setQuickLoading] = useState("");

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const getErrorMessage = (err) => {
    if (!err.response) return "The server is unavailable. Please try again in a moment.";
    return err.response.data?.detail || "Invalid email or password";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      navigate(getRoleHomePath(user?.role));
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (role) => {
    setQuickLoading(role);
    try {
      const user = await loginAsDemo(role);
      navigate(getRoleHomePath(user?.role));
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setQuickLoading("");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="grid min-h-screen lg:grid-cols-[1.08fr_0.92fr]">
        <section className="relative hidden overflow-hidden lg:block">
          <img
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80"
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-slate-950/60" />
          <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
            <div className="inline-flex w-fit items-center gap-3 rounded-full bg-white/10 px-4 py-2 text-sm font-medium backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-emerald-300" />
              Property Management System
            </div>
            <div className="max-w-xl pb-10">
              <h1 className="text-5xl font-semibold leading-tight">Run every property desk from one calm dashboard.</h1>
              <p className="mt-5 max-w-lg text-base leading-7 text-slate-200">
                Admins, managers, owners, and tenants each land in the workspace that matches their day.
              </p>
            </div>
          </div>
        </section>

        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8 text-slate-900 dark:bg-dark-900 dark:text-white sm:px-6">
          <div className="w-full max-w-md">
            <div className="mb-7 text-center lg:text-left">
              <Link to="/" className="mb-5 inline-flex items-center text-sm font-medium text-gray-500 transition hover:text-primary-600">
                Back to home
              </Link>
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-600 text-white lg:mx-0">
                <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h1 className="text-2xl font-semibold text-gray-950 dark:text-white">Welcome back</h1>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Sign in to continue to your role-based workspace.</p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xl shadow-slate-200/70 dark:border-gray-700 dark:bg-dark-800 dark:shadow-none sm:p-8">
              <h2 className="mb-6 text-lg font-semibold text-gray-900 dark:text-white">Sign in</h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="label">Email address</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={set("email")}
                    placeholder="you@example.com"
                    className="input"
                    autoComplete="email"
                  />
                </div>
                <div>
                  <label className="label">Password</label>
                  <input
                    type="password"
                    required
                    value={form.password}
                    onChange={set("password")}
                    placeholder="Password"
                    className="input"
                    autoComplete="current-password"
                  />
                </div>

                <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5">
                  {loading && <span className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />}
                  {loading ? "Signing in..." : "Sign In"}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-gray-500">
                Don't have an account?{" "}
                <Link to="/register" className="font-medium text-primary-600 hover:underline">
                  Register
                </Link>
              </p>

              <div className="my-5 flex items-center gap-3 text-xs text-gray-400">
                <span className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
                Demo access
                <span className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
              </div>

              <div className="grid grid-cols-3 gap-2">
                {QUICK_ROLES.map(({ role, label, icon: Icon }) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => handleQuickLogin(role)}
                    disabled={Boolean(quickLoading) || loading}
                    className="flex min-h-20 flex-col items-center justify-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-2 py-3 text-xs font-semibold text-gray-700 transition hover:border-primary-400 hover:bg-primary-50 hover:text-primary-700 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-dark-700 dark:text-gray-200 dark:hover:border-primary-500"
                  >
                    {quickLoading === role ? (
                      <span className="h-5 w-5 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
                    ) : (
                      <Icon className="h-5 w-5" />
                    )}
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
