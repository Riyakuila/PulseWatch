"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { apiFetch, getToken } from "@/lib/api";

interface CheckLog {
  id: string;
  statusCode: number | null;
  latencyMs: number;
  isSuccess: boolean;
  errorMessage: string | null;
  checkedAt: string;
}

interface Incident {
  id: string;
  status: "OPEN" | "RESOLVED";
  cause: string;
  startedAt: string;
  resolvedAt: string | null;
}

interface MonitorDetail {
  id: string;
  name: string;
  url: string;
  status: "PENDING" | "UP" | "DOWN" | "PAUSED";
  intervalSec: number;
  checkLogs: CheckLog[];
  incidents: Incident[];
}

function MonitorDetailContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [monitor, setMonitor] = useState<MonitorDetail | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }

    let ignore = false;

    const fetchDetail = async () => {
      try {
        const data = await apiFetch<{ monitor: MonitorDetail }>(`/monitors/${id}`);
        if (!ignore) setMonitor(data.monitor);
      } catch (err: unknown) {
        if (!ignore) {
          setError(err instanceof Error ? err.message : "Failed to load monitor");
        }
      }
    };

    fetchDetail();
    const timer = setInterval(fetchDetail, 15000);

    return () => {
      ignore = true;
      clearInterval(timer);
    };
  }, [id, router]);

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 text-white p-10">
        <p className="text-red-400">{error}</p>
        <Link href="/dashboard" className="text-emerald-400 underline mt-4 inline-block">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  if (!monitor) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center">
        Loading monitor details...
      </div>
    );
  }


  const totalChecks = monitor.checkLogs.length;
  const successChecks = monitor.checkLogs.filter((l) => l.isSuccess).length;
  const uptimePct =
    totalChecks > 0 ? ((successChecks / totalChecks) * 100).toFixed(2) : "—";
  const avgLatency =
    totalChecks > 0
      ? Math.round(
          monitor.checkLogs.reduce((acc, l) => acc + l.latencyMs, 0) / totalChecks
        )
      : 0;

  const chartData = [...monitor.checkLogs].reverse().map((log) => ({
    time: new Date(log.checkedAt).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }),
    latency: log.latencyMs,
    status: log.statusCode ?? "ERR",
  }));

  const badgeColor =
    monitor.status === "UP"
      ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40"
      : monitor.status === "DOWN"
        ? "bg-red-500/20 text-red-400 border-red-500/40"
        : "bg-amber-500/20 text-amber-400 border-amber-500/40";

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="space-y-2">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white"
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </Link>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold">{monitor.name}</h1>
                <span
                  className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${badgeColor}`}
                >
                  {monitor.status}
                </span>
              </div>
              <p className="text-sm text-slate-400 mt-1">{monitor.url}</p>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Clock size={15} /> Checks every {monitor.intervalSec}s
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <p className="text-xs uppercase tracking-wider text-slate-400">
              Uptime (Last {totalChecks} checks)
            </p>
            <p className="text-3xl font-bold mt-2 text-emerald-400">
              {uptimePct === "—" ? "—" : `${uptimePct}%`}
            </p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <p className="text-xs uppercase tracking-wider text-slate-400">
              Avg Response Time
            </p>
            <p className="text-3xl font-bold mt-2">{avgLatency} ms</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <p className="text-xs uppercase tracking-wider text-slate-400">
              Total Incidents
            </p>
            <p className="text-3xl font-bold mt-2">{monitor.incidents.length}</p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-4">Response Time (ms)</h2>
          {chartData.length === 0 ? (
            <p className="text-slate-400 text-sm py-10 text-center">
              Waiting for the first check log...
            </p>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} unit="ms" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      border: "1px solid #334155",
                      borderRadius: "8px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="latency"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold">Incident History</h2>
          {monitor.incidents.length === 0 ? (
            <p className="text-sm text-slate-400 flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-400" />
              No incidents recorded. Everything looks healthy.
            </p>
          ) : (
            <div className="space-y-3">
              {monitor.incidents.map((inc) => (
                <div
                  key={inc.id}
                  className="flex flex-wrap items-center justify-between gap-2 bg-slate-950 border border-slate-800 rounded-lg p-4"
                >
                  <div className="flex items-start gap-3">
                    <AlertTriangle
                      size={18}
                      className={
                        inc.status === "OPEN"
                          ? "text-red-400 mt-0.5"
                          : "text-amber-400 mt-0.5"
                      }
                    />
                    <div>
                      <p className="font-medium text-sm">{inc.cause}</p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Started: {new Date(inc.startedAt).toLocaleString()}
                        {inc.resolvedAt &&
                          ` • Resolved: ${new Date(inc.resolvedAt).toLocaleString()}`}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                      inc.status === "OPEN"
                        ? "bg-red-500/20 text-red-400"
                        : "bg-emerald-500/20 text-emerald-400"
                    }`}
                  >
                    {inc.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold">Recent Checks</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2 pr-4">Time</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Latency</th>
                  <th className="py-2">Message</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {monitor.checkLogs.slice(0, 15).map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 pr-4 text-slate-300">
                      {new Date(log.checkedAt).toLocaleTimeString()}
                    </td>
                    <td className="py-2.5 pr-4">
                      <span
                        className={
                          log.isSuccess ? "text-emerald-400" : "text-red-400"
                        }
                      >
                        {log.statusCode ?? "ERR"}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 text-slate-300">
                      {log.latencyMs} ms
                    </td>
                    <td className="py-2.5 text-slate-400">
                      {log.errorMessage || "OK"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MonitorDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center">
          Loading monitor details...
        </div>
      }
    >
      <MonitorDetailContent />
    </Suspense>
  );
}