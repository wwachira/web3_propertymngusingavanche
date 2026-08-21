import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  FiArrowRight,
  FiBarChart2,
  FiCheck,
  FiChevronRight,
  FiCreditCard,
  FiHome,
  FiMenu,
  FiMessageSquare,
  FiShield,
  FiTool,
  FiUsers,
  FiX,
} from "react-icons/fi";

const FEATURES = [
  {
    icon: FiBarChart2,
    title: "A clear view of performance",
    text: "Track occupancy, rent collection, arrears, expenses, and maintenance from one reliable source.",
  },
  {
    icon: FiCreditCard,
    title: "Rent records that stay current",
    text: "Give teams and tenants a shared payment history with receipts and balances that are easy to follow.",
  },
  {
    icon: FiTool,
    title: "Maintenance without the chase",
    text: "Capture requests, assign priorities, and follow each issue from report to resolution.",
  },
];

const WORKSPACES = [
  {
    icon: FiShield,
    role: "Administrators",
    text: "Oversee users, portfolios, reporting, and system-wide activity.",
    accent: "bg-emerald-100 text-emerald-800",
  },
  {
    icon: FiHome,
    role: "Property teams",
    text: "Manage properties, units, leases, tenants, and daily operations.",
    accent: "bg-blue-100 text-blue-800",
  },
  {
    icon: FiUsers,
    role: "Owners",
    text: "See occupancy, income, expenses, and portfolio performance at a glance.",
    accent: "bg-amber-100 text-amber-900",
  },
  {
    icon: FiMessageSquare,
    role: "Tenants",
    text: "Review rent, keep payment records, and raise maintenance requests directly.",
    accent: "bg-rose-100 text-rose-800",
  },
];

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white text-slate-950">
      <header className="absolute inset-x-0 top-0 z-20 border-b border-white/20 text-white">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
          <Link to="/" className="flex items-center gap-3 font-semibold" aria-label="Property Management System home">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-400 text-slate-950">
              <FiHome className="h-5 w-5" />
            </span>
            <span className="text-base">Property Management</span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium lg:flex" aria-label="Primary navigation">
            <a href="#platform" className="text-white/80 transition hover:text-white">Platform</a>
            <a href="#workspaces" className="text-white/80 transition hover:text-white">Workspaces</a>
            <a href="#contact" className="text-white/80 transition hover:text-white">Contact</a>
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <Link to="/login" className="px-4 py-2 text-sm font-semibold text-white hover:text-emerald-200">Sign in</Link>
            <Link to="/register" className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-100">
              Create account <FiArrowRight />
            </Link>
          </div>

          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/30 lg:hidden"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <FiX className="h-5 w-5" /> : <FiMenu className="h-5 w-5" />}
          </button>
        </div>

        {menuOpen && (
          <div className="border-t border-white/20 bg-slate-950 px-5 py-5 lg:hidden">
            <nav className="mx-auto flex max-w-7xl flex-col gap-1 text-sm font-medium" aria-label="Mobile navigation">
              <a href="#platform" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-3 hover:bg-white/10">Platform</a>
              <a href="#workspaces" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-3 hover:bg-white/10">Workspaces</a>
              <a href="#contact" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-3 hover:bg-white/10">Contact</a>
              <div className="mt-3 grid grid-cols-2 gap-3 border-t border-white/15 pt-4">
                <Link to="/login" className="rounded-lg border border-white/30 px-4 py-3 text-center">Sign in</Link>
                <Link to="/register" className="rounded-lg bg-emerald-400 px-4 py-3 text-center font-semibold text-slate-950">Register</Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main>
        <section className="relative flex min-h-[88vh] items-end overflow-hidden bg-slate-950 text-white">
          <img
            src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=2000&q=88"
            alt="Modern residential and commercial property"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-slate-950/70" />
          <div className="relative mx-auto w-full max-w-7xl px-5 pb-14 pt-32 sm:px-8 sm:pb-20 lg:px-10 lg:pb-24">
            <div className="max-w-4xl">
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-300/50 bg-slate-950/30 px-4 py-2 text-xs font-semibold uppercase text-emerald-200 backdrop-blur-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-300" />
                Built for modern property operations
              </p>
              <h1 className="max-w-3xl text-4xl font-semibold leading-[1.08] sm:text-6xl lg:text-7xl">Property Management System</h1>
              <p className="mt-6 max-w-2xl text-base leading-7 text-slate-200 sm:text-lg sm:leading-8">
                Bring properties, tenants, rent, reporting, and maintenance into one calm workspace designed for every person involved.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link to="/register" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-emerald-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300">
                  Start managing <FiArrowRight />
                </Link>
                <Link to="/login" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/40 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20">
                  Open your workspace <FiChevronRight />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-slate-200 bg-emerald-50">
          <div className="mx-auto grid max-w-7xl gap-6 px-5 py-8 sm:grid-cols-3 sm:px-8 lg:px-10">
            {[
              ["One source", "for property operations"],
              ["Four roles", "with focused workspaces"],
              ["Real-time", "visibility for every team"],
            ].map(([value, label]) => (
              <div key={value} className="flex items-baseline gap-3 border-l-2 border-emerald-500 pl-4">
                <strong className="text-xl text-slate-950">{value}</strong>
                <span className="text-sm text-slate-600">{label}</span>
              </div>
            ))}
          </div>
        </section>

        <section id="platform" className="scroll-mt-20 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
              <div>
                <p className="text-sm font-semibold uppercase text-emerald-700">The platform</p>
                <h2 className="mt-3 max-w-md text-3xl font-semibold leading-tight sm:text-4xl">Every moving part, finally moving together.</h2>
                <p className="mt-5 max-w-lg leading-7 text-slate-600">
                  Replace scattered files and follow-up calls with a shared operating picture that stays useful from the front desk to the owner report.
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                {FEATURES.map(({ icon: Icon, title, text }) => (
                  <article key={title} className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
                    <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-slate-950 text-emerald-300"><Icon className="h-5 w-5" /></span>
                    <h3 className="mt-6 text-lg font-semibold">{title}</h3>
                    <p className="mt-3 text-sm leading-6 text-slate-600">{text}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="bg-slate-950 py-20 text-white sm:py-24">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:px-10">
            <div className="relative min-h-[420px] overflow-hidden rounded-lg">
              <img
                src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=86"
                alt="Property manager reviewing a building portfolio"
                className="absolute inset-0 h-full w-full object-cover"
              />
            </div>
            <div className="max-w-xl">
              <p className="text-sm font-semibold uppercase text-emerald-300">Designed for clarity</p>
              <h2 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl">Know what needs attention before it becomes urgent.</h2>
              <p className="mt-5 leading-7 text-slate-300">
                Role-based dashboards surface the work and numbers that matter to each user, while keeping the wider operation connected.
              </p>
              <ul className="mt-8 space-y-4">
                {["Live occupancy and income overview", "Rent arrears and payment history", "Maintenance status and recent activity"].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm text-slate-200">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-400 text-slate-950"><FiCheck /></span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="workspaces" className="scroll-mt-20 bg-slate-50 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase text-emerald-700">Focused workspaces</p>
              <h2 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl">The right view for every role.</h2>
              <p className="mt-5 leading-7 text-slate-600">One platform can feel different for each person without splitting the truth across separate systems.</p>
            </div>
            <div className="mt-10 grid gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-cols-4">
              {WORKSPACES.map(({ icon: Icon, role, text, accent }) => (
                <article key={role} className="bg-white p-6 sm:p-7">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-lg ${accent}`}><Icon className="h-5 w-5" /></span>
                  <h3 className="mt-6 text-lg font-semibold">{role}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="scroll-mt-20 bg-emerald-400 py-16 sm:py-20">
          <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-5 sm:px-8 lg:flex-row lg:items-center lg:px-10">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase text-emerald-950/70">Your properties, one clear system</p>
              <h2 className="mt-3 text-3xl font-semibold leading-tight text-slate-950 sm:text-4xl">Give the whole property team a better place to work.</h2>
            </div>
            <Link to="/register" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800">
              Create your account <FiArrowRight />
            </Link>
          </div>
        </section>
      </main>

      <footer className="bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <div className="flex items-center gap-2 font-semibold text-slate-900"><FiHome /> Property Management System</div>
          <p>Properties in order. People in sync.</p>
        </div>
      </footer>
    </div>
  );
}
