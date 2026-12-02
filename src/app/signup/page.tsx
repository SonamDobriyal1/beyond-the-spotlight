import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";
import { AuthShell } from "@/components/AuthShell";

export default function SignupPage() {
  return (
    <AuthShell
      title="Sign up"
      subtitle="Start noticing fear, anticipation, and what actually happens when you speak."
      footer={
        <>
          Already have an account? <Link href="/login">Log in</Link>
        </>
      }
    >
      <AuthForm mode="signup" />
    </AuthShell>
  );
}
