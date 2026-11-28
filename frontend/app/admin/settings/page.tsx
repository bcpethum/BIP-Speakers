"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { API_URL } from "../../../lib/api";

export default function AdminSettings() {
  const [token, setToken] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const storedToken = localStorage.getItem("bip_admin_token");
    if (!storedToken) {
      window.location.href = "/admin/login";
      return;
    }
    setToken(storedToken);
  }, []);

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const currentPassword = String(formData.get("currentPassword") || "");
    const newPassword = String(formData.get("newPassword") || "");
    const confirmPassword = String(formData.get("confirmPassword") || "");

    setError("");
    setNotice("");
    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(`${API_URL}/admin/settings/password`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const body = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("bip_admin_token");
        window.location.href = "/admin/login";
        return;
      }
      if (!response.ok) throw new Error(body.message || "Unable to update password.");

      form.reset();
      setNotice("Your password has been updated.");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to update password.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="admin-simple admin-settings">
      <div className="admin-top">
        <h1>Settings</h1>
        <Link className="button outline" href="/admin">Dashboard</Link>
      </div>
      <section className="admin-settings-card">
        <h2>Change password</h2>
        <p>Enter your current password, then choose a new password with at least 8 characters.</p>
        <form className="admin-settings-form" onSubmit={changePassword}>
          <label>
            Current password
            <input name="currentPassword" type="password" autoComplete="current-password" required />
          </label>
          <label>
            New password
            <input name="newPassword" type="password" autoComplete="new-password" minLength={8} required />
          </label>
          <label>
            Confirm new password
            <input name="confirmPassword" type="password" autoComplete="new-password" minLength={8} required />
          </label>
          {error && <p className="admin-settings-message error" role="alert">{error}</p>}
          {notice && <p className="admin-settings-message success" role="status">{notice}</p>}
          <button className="button primary" type="submit" disabled={saving || !token}>
            {saving ? "Updating..." : "Update password"}
          </button>
        </form>
      </section>
    </main>
  );
}
