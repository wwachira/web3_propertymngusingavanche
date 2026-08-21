import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { usersAPI, authAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

export default function SettingsPage() {
  const { user, updateUser } = useAuth();
  const { dark, toggle } = useTheme();
  const [tab, setTab] = useState("profile");
  const [compactTables, setCompactTables] = useState(() => localStorage.getItem("compact_tables") === "true");
  const [emailNotifications, setEmailNotifications] = useState(() => localStorage.getItem("email_notifications") !== "false");

  /* Profile */
  const [profile, setProfile] = useState({ full_name: user?.full_name || "", phone: user?.phone || "" });
  const [savingProfile, setSavingProfile] = useState(false);

  /* Password */
  const [pwd, setPwd] = useState({ current_password: "", new_password: "", confirm: "" });
  const [savingPwd, setSavingPwd] = useState(false);

  const setP = (k) => (e) => setProfile((f) => ({ ...f, [k]: e.target.value }));
  const setPw = (k) => (e) => setPwd((f) => ({ ...f, [k]: e.target.value }));

  const togglePreference = (key, value, setter, label) => {
    const next = !value;
    setter(next);
    localStorage.setItem(key, String(next));
    if (key === "compact_tables") document.documentElement.classList.toggle("compact-tables", next);
    toast.success(`${label} ${next ? "enabled" : "disabled"}`);
  };

  useEffect(() => {
    document.documentElement.classList.toggle("compact-tables", compactTables);
  }, [compactTables]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await usersAPI.update(user.id, { full_name: profile.full_name, phone: profile.phone });
      updateUser(res.data);
      toast.success("Profile updated!");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to update profile");
    } finally { setSavingProfile(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwd.new_password !== pwd.confirm) { toast.error("Passwords do not match"); return; }
    if (pwd.new_password.length < 8) { toast.error("Password must be at least 8 characters"); return; }
    setSavingPwd(true);
    try {
      await authAPI.changePassword({ current_password: pwd.current_password, new_password: pwd.new_password });
      toast.success("Password changed!");
      setPwd({ current_password: "", new_password: "", confirm: "" });
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to change password");
    } finally { setSavingPwd(false); }
  };

  const ROLE_LABEL = { admin: "Administrator", property_manager: "Property Manager", property_owner: "Property Owner", tenant: "Tenant" };
  const initials = user?.full_name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "?";

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Settings</h1>
        <p className="text-sm text-gray-500 mt-0.5">Manage your account and preferences</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-0 border-b border-gray-200 dark:border-gray-700">
        {[["profile", "Profile"], ["security", "Security"], ["appearance", "Appearance"]].map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)}
            className={`px-5 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${tab === k ? "border-primary-600 text-primary-600" : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400"}`}>
            {label}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {tab === "profile" && (
        <div className="space-y-5">
          {/* Avatar row */}
          <div className="card p-5 flex items-center gap-5">
            <div className="w-16 h-16 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-2xl font-bold text-primary-700 dark:text-primary-300 flex-shrink-0">
              {initials}
            </div>
            <div>
              <p className="font-semibold text-gray-900 dark:text-white">{user?.full_name}</p>
              <p className="text-sm text-gray-500">{user?.email}</p>
              <span className="inline-block mt-1 text-xs bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 px-2 py-0.5 rounded-full font-medium">
                {ROLE_LABEL[user?.role] || user?.role}
              </span>
            </div>
          </div>

          {/* Edit form */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-gray-800 dark:text-white mb-4">Personal Information</h3>
            <form onSubmit={handleProfileSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Full Name</label>
                  <input value={profile.full_name} onChange={setP("full_name")} className="input" />
                </div>
                <div>
                  <label className="label">Phone</label>
                  <input value={profile.phone} onChange={setP("phone")} className="input" placeholder="+254 7XX XXX XXX" />
                </div>
                <div>
                  <label className="label">Email</label>
                  <input value={user?.email || ""} disabled className="input opacity-60 cursor-not-allowed" />
                  <p className="text-xs text-gray-400 mt-1">Email cannot be changed.</p>
                </div>
                <div>
                  <label className="label">Role</label>
                  <input value={ROLE_LABEL[user?.role] || user?.role || ""} disabled className="input opacity-60 cursor-not-allowed" />
                </div>
              </div>
              <div className="flex justify-end">
                <button type="submit" disabled={savingProfile} className="btn-primary">
                  {savingProfile && <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                  {savingProfile ? "Saving…" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Security Tab */}
      {tab === "security" && (
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-800 dark:text-white mb-4">Change Password</h3>
          <form onSubmit={handlePasswordChange} className="space-y-4 max-w-sm">
            <div>
              <label className="label">Current Password</label>
              <input type="password" required value={pwd.current_password} onChange={setPw("current_password")} className="input" />
            </div>
            <div>
              <label className="label">New Password</label>
              <input type="password" required minLength={8} value={pwd.new_password} onChange={setPw("new_password")} className="input" />
            </div>
            <div>
              <label className="label">Confirm New Password</label>
              <input type="password" required value={pwd.confirm} onChange={setPw("confirm")} className="input" />
            </div>
            <button type="submit" disabled={savingPwd} className="btn-primary">
              {savingPwd && <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
              {savingPwd ? "Changing…" : "Change Password"}
            </button>
          </form>
        </div>
      )}

      {/* Appearance Tab */}
      {tab === "appearance" && (
        <div className="card p-5 space-y-5">
          <h3 className="text-sm font-semibold text-gray-800 dark:text-white">Appearance</h3>
          <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">Dark Mode</p>
              <p className="text-xs text-gray-500 mt-0.5">Switch between light and dark theme</p>
            </div>
            <button onClick={toggle}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${dark ? "bg-primary-600" : "bg-gray-200"}`}>
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${dark ? "translate-x-6" : "translate-x-1"}`} />
            </button>
          </div>
          <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">Compact Tables</p>
              <p className="text-xs text-gray-500 mt-0.5">Reduce table row height</p>
            </div>
            <button type="button" aria-label="Toggle compact tables" onClick={() => togglePreference("compact_tables", compactTables, setCompactTables, "Compact tables")} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${compactTables ? "bg-primary-600" : "bg-gray-200"}`}>
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${compactTables ? "translate-x-6" : "translate-x-1"}`} />
            </button>
          </div>
          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">Email Notifications</p>
              <p className="text-xs text-gray-500 mt-0.5">Receive rent reminders and alerts</p>
            </div>
            <button type="button" aria-label="Toggle email notifications" onClick={() => togglePreference("email_notifications", emailNotifications, setEmailNotifications, "Email notifications")} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${emailNotifications ? "bg-primary-600" : "bg-gray-200"}`}>
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${emailNotifications ? "translate-x-6" : "translate-x-1"}`} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

