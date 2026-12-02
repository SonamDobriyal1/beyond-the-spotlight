import type { UserRole } from "./types";

export function getAdminEmail(): string {
  return (process.env.NEXT_PUBLIC_ADMIN_EMAIL || "").trim().toLowerCase();
}

export function resolveRole(email: string | null | undefined): UserRole {
  if (!email) return "user";
  const adminEmail = getAdminEmail();
  if (adminEmail && email.trim().toLowerCase() === adminEmail) {
    return "admin";
  }
  return "user";
}

export function isAdminEmail(email: string | null | undefined): boolean {
  return resolveRole(email) === "admin";
}
