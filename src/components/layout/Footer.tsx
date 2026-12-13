import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-line bg-canvas print:hidden">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-5 py-8 text-sm text-muted sm:flex-row sm:items-center sm:px-8">
        <p className="text-xs sm:text-sm">
          <span className="font-medium text-ink">© 2026 Motion &amp; Mechanics</span>
          <span className="mx-2 text-line" aria-hidden>·</span>
          <span>Introductory Physics</span>
        </p>
        <nav aria-label="Footer" className="flex items-center gap-6 text-xs sm:text-sm">
          <Link href="/" className="transition-colors hover:text-ink">Home</Link>
          <Link href="/dashboard" className="transition-colors hover:text-ink">Dashboard</Link>
          <Link href="/progress" className="transition-colors hover:text-ink">Progress</Link>
          <Link href="/settings" className="transition-colors hover:text-ink">Settings</Link>
        </nav>
      </div>
    </footer>
  );
}
