import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { authAPI } from "../../services/api";

const ROLES = [
  {
    value: "tenant",
    label: "Tenant",
    note: "View rent, payments, and maintenance requests.",
  },
  {
    value: "property_manager",
    label: "Property Manager",
    note: "Manage properties, units, tenants, and operations.",
  },
  {
    value: "property_owner",
    label: "Property Owner",
    note: "Track performance, reports, occupancy, and revenue.",
  },
  {
    value: "admin",
    label: "Admin",
    note: "Oversee users, portfolios, billing, and system settings.",
  },
];

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
    role: "tenant",
  });
  const [loading, setLoading] = useState(false);

  const selectedRole = ROLES.find((role) => role.value === form.role) || ROLES[0];
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const getErrorMessage = (err) => {
    if (!err.response) return "The server is unavailable. Please try again in a moment.";
    return err.response.data?.detail || "Registration failed";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (form.password !== form.confirm) {
      toast.error("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      await authAPI.register({
        full_name: form.full_name,
        email: form.email,
        phone: form.phone,
        password: form.password,
        role: form.role,
      });
      toast.success("Account created. Please sign in.");
      navigate("/login");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <div className="grid min-h-screen lg:grid-cols-[0.95fr_1.05fr]">
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8 text-slate-900 dark:bg-dark-900 dark:text-white sm:px-6">
          <div className="w-full max-w-xl">
            <div className="mb-7 text-center lg:text-left">
              <Link to="/" className="mb-5 inline-flex items-center text-sm font-medium text-gray-500 transition hover:text-primary-600">
                Back to home
              </Link>
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-600 text-white lg:mx-0">
                <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h1 className="text-2xl font-semibold text-gray-950 dark:text-white">Create your account</h1>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Choose the role that matches how you use the property system.</p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xl shadow-slate-200/70 dark:border-gray-700 dark:bg-dark-800 dark:shadow-none sm:p-8">
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="label">Full name</label>
                    <input type="text" required value={form.full_name} onChange={set("full_name")} placeholder="Jane Mwangi" className="input" />
                  </div>
                  <div>
                    <label className="label">Email</label>
                    <input type="email" required value={form.email} onChange={set("email")} placeholder="jane@example.com" className="input" />
                  </div>
                  <div>
                    <label className="label">Phone</label>
                    <input type="tel" value={form.phone} onChange={set("phone")} placeholder="+254 7XX XXX XXX" className="input" />
                  </div>
                </div>

                <div>
                  <label className="label">Account type</label>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {ROLES.map((role) => (
                      <label
                        key={role.value}
                        className={`cursor-pointer rounded-xl border p-3 transition ${
                          form.role === role.value
                            ? "border-primary-500 bg-primary-50 text-primary-900 ring-2 ring-primary-100 dark:bg-primary-900/20 dark:text-primary-100"
                            : "border-gray-200 bg-white text-gray-600 hover:border-gray-300 dark:border-gray-700 dark:bg-dark-700 dark:text-gray-300"
                        }`}
                      >
                        <input type="radio" name="role" value={role.value} checked={form.role === role.value} onChange={set("role")} className="sr-only" />
                        <span className="block text-sm font-semibold">{role.label}</span>
                        <span className="mt-1 block text-xs leading-5 opacity-75">{role.note}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label">Password</label>
                    <input type="password" required value={form.password} onChange={set("password")} placeholder="Min 8 characters" className="input" />
                  </div>
                  <div>
                    <label className="label">Confirm password</label>
                    <input type="password" required value={form.confirm} onChange={set("confirm")} placeholder="Repeat password" className="input" />
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600 dark:bg-dark-700 dark:text-gray-300">
                  <span className="font-semibold text-slate-900 dark:text-white">{selectedRole.label}</span>
                  <span className="mt-1 block">{selectedRole.note}</span>
                </div>

                <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5">
                  {loading && <span className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />}
                  {loading ? "Creating account..." : "Create Account"}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-gray-500">
                Already have an account?{" "}
                <Link to="/login" className="font-medium text-primary-600 hover:underline">
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </main>

        <section className="relative hidden overflow-hidden lg:block">
          <img
            src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1400&q=80"
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-slate-950/55" />
          <div className="relative flex h-full flex-col justify-end p-10 xl:p-14">
            <div className="max-w-xl pb-10">
              <h2 className="text-5xl font-semibold leading-tight text-white">One system, four focused workspaces.</h2>
              <p className="mt-5 text-base leading-7 text-slate-200">
                Registration now sets the experience each user sees after login, from tenant self-service to full admin control.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
