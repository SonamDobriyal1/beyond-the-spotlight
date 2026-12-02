import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";
import { AuthShell } from "@/components/AuthShell";

export default function LoginPage() {
  return (
    <AuthShell
      title="Log in"
      subtitle="Continue tracking your speaking patterns and grounding practice."
      footer={
        <>
          New here? <Link href="/signup">Create an account</Link>
        </>
      }
    >
      <AuthForm mode="login" />
    </AuthShell>
  );
}
