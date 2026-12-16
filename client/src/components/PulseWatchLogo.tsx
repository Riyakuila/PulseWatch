import Link from "next/link";

export function PulseWatchLogo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5 group">
      <span className="h-8 w-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center group-hover:border-emerald-400/60 transition">
        <svg
          className="h-4 w-4 text-emerald-400"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 12h4.5l2.5-6 4 12 2.5-6H21" />
        </svg>
      </span>
      <span className="text-lg font-bold tracking-tight text-white">
        PulseWatch
      </span>
    </Link>
  );
}