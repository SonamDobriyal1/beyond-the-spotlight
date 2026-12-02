"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { LogoMark } from "@/components/icons";

type AuthShellProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
};

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="auth-layout">
      <aside className="auth-stage" aria-hidden="true">
        <div className="landing-brand" style={{ marginBottom: "auto" }}>
          <LogoMark className="studio-logo" />
          <strong>Beyond the Spotlight</strong>
        </div>
        <p className="auth-stage-brand">
          Growth happens <em style={{ color: "var(--purple)", fontStyle: "italic" }}>beyond</em> the
          spotlight.
        </p>
        <p className="auth-stage-copy">
          Small steps. Your own pace. A calm space to notice patterns and build
          evidence-based confidence.
        </p>
      </aside>

      <main className="auth-panel">
        <Link href="/" className="auth-back">
          ← Home
        </Link>
        <h1>{title}</h1>
        <p className="auth-subtitle">{subtitle}</p>
        {children}
        <div className="auth-footer">{footer}</div>
      </main>
    </div>
  );
}
