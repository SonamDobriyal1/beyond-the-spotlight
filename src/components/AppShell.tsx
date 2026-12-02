"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  IconBreath,
  IconCalendar,
  IconDashboard,
  IconLeaf,
  IconPanel,
  IconPencil,
  IconPeople,
  IconPerson,
  IconProgress,
  IconScales,
  IconSettings,
  LogoMark,
} from "@/components/icons";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: IconDashboard },
  { href: "/before-you-speak", label: "Before You Speak", icon: IconPerson },
  { href: "/experiences", label: "My Speaking Experiences", icon: IconPeople },
  { href: "/prediction", label: "Prediction vs Reality", icon: IconScales },
  { href: "/progress", label: "My Progress", icon: IconProgress },
  { href: "/settings", label: "Settings", icon: IconSettings },
] as const;

function formatToday() {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  }).format(new Date());
}

export function AppShell({
  children,
  termLabel = "Term 2 — Week 6",
  paceLabel = "A gentle, steady pace.",
}: {
  children: ReactNode;
  termLabel?: string;
  paceLabel?: string;
}) {
  const pathname = usePathname();
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  const displayName = useMemo(() => {
    if (user?.displayName?.trim()) return user.displayName.trim();
    if (user?.email) return user.email.split("@")[0];
    return "You";
  }, [user]);

  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className={`studio${collapsed ? " studio--collapsed" : ""}`}>
      <aside className="studio-sidebar">
        <div className="studio-brand">
          <LogoMark className="studio-logo" />
          <div>
            <p className="studio-brand-title">Beyond the Spotlight</p>
            <p className="studio-brand-tag">Compassionate Studio</p>
          </div>
        </div>

        <nav className="studio-nav" aria-label="Studio">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`studio-nav-link${active ? " is-active" : ""}`}
              >
                <Icon className="studio-nav-icon" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="studio-sidebar-foot">
          <p className="studio-motto">
            <IconLeaf className="studio-motto-icon" />
            Small steps. Your own pace.
          </p>

          <div className="studio-user-card">
            <div className="studio-user-avatar" aria-hidden>
              {initial}
            </div>
            <div className="studio-user-meta">
              <p className="studio-user-name">{displayName}</p>
              <p className="studio-user-sub">Your personal growth journey</p>
            </div>
            <Link
              href="/settings"
              className="studio-user-edit"
              aria-label="Open settings"
              title="Settings"
            >
              <IconPencil className="studio-top-icon" />
            </Link>
          </div>
        </div>
      </aside>

      <div className="studio-main">
        <header className="studio-topbar">
          <div className="studio-topbar-left">
            <button
              type="button"
              className="studio-icon-btn"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={() => setCollapsed((v) => !v)}
            >
              <IconPanel className="studio-top-icon" />
            </button>
            <span className="studio-pill studio-pill--green">{termLabel}</span>
            <span className="studio-pace">{paceLabel}</span>
          </div>

          <div className="studio-topbar-right">
            <span className="studio-date">
              <IconCalendar className="studio-top-icon" />
              {formatToday()}
            </span>
            <button type="button" className="studio-breath-btn">
              <IconBreath className="studio-top-icon" />
              Take a breath
            </button>
            <div className="studio-avatar-sm" aria-hidden>
              {initial}
            </div>
          </div>
        </header>

        <div className="studio-content">{children}</div>
      </div>
    </div>
  );
}
