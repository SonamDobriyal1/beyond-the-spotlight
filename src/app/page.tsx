import Link from "next/link";
import { LogoMark } from "@/components/icons";

export default function HomePage() {
  return (
    <main className="landing">
      <header className="landing-header">
        <div className="landing-brand">
          <LogoMark className="studio-logo" />
          <strong>Beyond the Spotlight</strong>
        </div>
        <nav className="landing-nav">
          <Link href="/login">Log in</Link>
          <Link href="/signup" className="btn-primary">
            Sign up
          </Link>
        </nav>
      </header>

      <section className="landing-hero">
        <p className="dash-kicker">Compassionate Studio</p>
        <h1>
          Your growth happens <em>beyond the spotlight.</em>
        </h1>
        <p>
          Track fears, anticipations, and real speaking moments — so confidence
          grows from evidence, not avoidance.
        </p>
        <div className="landing-actions">
          <Link href="/signup" className="btn-dark">
            Begin
          </Link>
          <Link href="/login" className="btn-soft">
            Log in
          </Link>
        </div>
      </section>
    </main>
  );
}
