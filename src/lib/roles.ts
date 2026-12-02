import type { UserRole } from "./types";

/** NEXT_PUBLIC_ADMIN_EMAIL holds one email or a comma-separated list. */
export function getAdminEmails(): string[] {
  return (process.env.NEXT_PUBLIC_ADMIN_EMAIL || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function resolveRole(email: string | null | undefined): UserRole {
  if (!email) return "user";
  return getAdminEmails().includes(email.trim().toLowerCase()) ? "admin" : "user";
}

export function isAdminEmail(email: string | null | undefined): boolean {
  return resolveRole(email) === "admin";
}
