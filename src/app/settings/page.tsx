"use client";

import { AppShell } from "@/components/AppShell";
import { QuestionManager } from "@/components/admin/QuestionManager";
import { RequireAuth } from "@/components/RequireAuth";
import { useAuth } from "@/context/AuthContext";

export default function SettingsPage() {
  return (
    <RequireAuth>
      <AppShell>
        <SettingsContent />
      </AppShell>
    </RequireAuth>
  );
}

function SettingsContent() {
  const { user, role, logOut } = useAuth();

  return (
    <div className="settings-stack">
      <section className="page-intro">
        <p className="eyebrow">Settings</p>
        <h1>Your studio</h1>
        <p className="section-lead">
          Account details and, for admins, dial question management.
        </p>
      </section>

      <section className="settings-card">
        <h2 style={{ margin: 0, fontFamily: "var(--font-display)" }}>Account</h2>
        <p className="section-lead">
          Signed in as <strong>{user?.email}</strong> · role{" "}
          <strong>{role}</strong>
        </p>
        <div style={{ marginTop: "1rem" }}>
          <button type="button" className="btn-soft" onClick={() => logOut()}>
            Log out
          </button>
        </div>
      </section>

      {role === "admin" && (
        <section>
          <div className="page-intro">
            <p className="eyebrow">Admin</p>
            <h1>Question library</h1>
            <p className="section-lead">
              Upload, edit, and delete dial questions.
            </p>
          </div>
          <QuestionManager />
        </section>
      )}
    </div>
  );
}
