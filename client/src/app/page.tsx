import Link from "next/link";
import { PulseWatchLogo } from "@/components/PulseWatchLogo";

const sampleMonitors = [
  {
    name: "Production API",
    url: "https://api.example.com/health",
    status: "UP",
    latency: "118 ms",
    interval: "Every 1 min",
  },
  {
    name: "Main Web App",
    url: "https://app.example.com",
    status: "UP",
    latency: "204 ms",
    interval: "Every 1 min",
  },
  {
    name: "Payment Webhook",
    url: "https://hooks.example.com/stripe",
    status: "UP",
    latency: "92 ms",
    interval: "Every 1 min",
  },
];

const features = [
  {
    title: "Automated Background Checks",
    description:
      "Queue-backed workers ping your HTTP and HTTPS endpoints on a fixed schedule around the clock without manual intervention.",
  },
  {
    title: "Instant Webhook Alerts",
    description:
      "Attach a Discord, Slack, or custom webhook URL to any monitor so you get alerted the moment an endpoint fails.",
  },
  {
    title: "Response Latency & Status",
    description:
      "Track live UP/DOWN state and response times from one dashboard to catch slowdowns before users report outages.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col">
      <header className="border-b border-slate-800/80 bg-[#0b0f19]/90 backdrop-blur sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <PulseWatchLogo href="/" />

          <nav className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition"
            >
              Get Started
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-6 pt-16 pb-20 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-xs font-medium mb-6">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              24/7 Website & API Uptime Monitoring
            </div>

            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
              Know your service is down before your users do.
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-400 leading-relaxed">
              PulseWatch continuously checks your websites and APIs, measures
              response latency, and fires instant webhook alerts when an
              endpoint stops responding.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/register"
                className="px-6 py-3 rounded-lg bg-emerald-500 text-slate-950 font-semibold text-sm hover:bg-emerald-400 transition"
              >
                Create Free Account
              </Link>
              <Link
                href="/login"
                className="px-6 py-3 rounded-lg border border-slate-700 bg-slate-900/60 text-slate-200 font-medium text-sm hover:border-slate-600 hover:text-white transition"
              >
                Sign In to Dashboard
              </Link>
            </div>
          </div>

          {/* Live Dashboard Preview Card */}
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <p className="text-sm font-semibold text-white">
                  Active Monitors
                </p>
                <p className="text-xs text-slate-400">
                  Live status overview
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-md bg-emerald-500/15 text-emerald-400 text-xs font-semibold">
                All Systems Operational
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {sampleMonitors.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between rounded-lg border border-slate-800/90 bg-[#0b0f19] px-4 py-3"
                >
                  <div className="min-w-0 pr-3">
                    <div className="flex items-center gap-2.5">
                      <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-500/15 text-emerald-400">
                        {item.status}
                      </span>
                      <p className="text-sm font-medium text-white truncate">
                        {item.name}
                      </p>
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-1">
                      {item.url}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-sm font-mono text-slate-200">
                      {item.latency}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {item.interval}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Feature Highlights */}
        <section className="border-t border-slate-800/80 bg-[#0e1320]">
          <div className="max-w-6xl mx-auto px-6 py-16">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold text-white">
                Built for reliable incident detection
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-400">
                Add any public URL in seconds and let background workers handle
                scheduled checks and failure notifications.
              </p>
            </div>

            <div className="mt-10 grid md:grid-cols-3 gap-6">
              {features.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-xl border border-slate-800 bg-[#111827] p-6"
                >
                  <h3 className="text-base font-semibold text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-400 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3-Step Workflow */}
        <section className="max-w-6xl mx-auto px-6 py-16">
          <div className="rounded-2xl border border-slate-800 bg-[#111827] p-8 sm:p-10">
            <div className="grid md:grid-cols-3 gap-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Step 01
                </span>
                <h3 className="mt-2 text-lg font-semibold text-white">
                  Register your endpoint
                </h3>
                <p className="mt-1.5 text-sm text-slate-400">
                  Enter a target URL, choose your check interval, and optionally
                  paste a webhook URL.
                </p>
              </div>

              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Step 02
                </span>
                <h3 className="mt-2 text-lg font-semibold text-white">
                  Automated worker checks
                </h3>
                <p className="mt-1.5 text-sm text-slate-400">
                  BullMQ workers execute scheduled HTTP checks and log status
                  codes and response times.
                </p>
              </div>

              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Step 03
                </span>
                <h3 className="mt-2 text-lg font-semibold text-white">
                  Get alerted immediately
                </h3>
                <p className="mt-1.5 text-sm text-slate-400">
                  Receive instant webhook notifications when downtime occurs so
                  you can respond fast.
                </p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-slate-300">
                Ready to monitor your first endpoint?
              </p>
              <Link
                href="/register"
                className="px-5 py-2.5 rounded-lg bg-emerald-500 text-slate-950 font-semibold text-sm hover:bg-emerald-400 transition"
              >
                Start Monitoring Now
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-6">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>PulseWatch — Uptime & Endpoint Monitoring</span>
          <span>Powered by Next.js, Express, BullMQ & PostgreSQL</span>
        </div>
      </footer>
    </div>
  );
}