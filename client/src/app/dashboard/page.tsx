"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Activity, Plus, Trash2, LogOut } from "lucide-react";
import { apiFetch, clearToken, getToken } from "@/lib/api";
import { toast } from "sonner";

interface Monitor {
  id: string;
  name: string;
  url: string;
  status: "PENDING" | "UP" | "DOWN" | "PAUSED";
  intervalSec: number;
  lastCheckedAt: string | null;
}

export default function DashboardPage() {
  const router = useRouter();
  const [monitors, setMonitors] = useState<Monitor[]>([]);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [intervalSec, setIntervalSec] = useState(60);
  const [webhookUrl, setWebhookUrl] = useState("");
  const [error, setError] = useState("");

  const loadMonitors = async () => {
    try {
      const data = await apiFetch<{ monitors: Monitor[] }>("/monitors");
      setMonitors(data.monitors);
    } catch {
      router.push("/login");
    }
  };

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }

    let ignore = false;

    const fetchMonitors = async () => {
      try {
        const data = await apiFetch<{ monitors: Monitor[] }>("/monitors");
        if (!ignore) setMonitors(data.monitors);
      } catch {
        if (!ignore) router.push("/login");
      }
    };

    fetchMonitors();
    const timer = setInterval(fetchMonitors, 15000);

    return () => {
      ignore = true;
      clearInterval(timer);
    };
  }, [router]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await apiFetch("/monitors", {
        method: "POST",
        body: JSON.stringify({ 
          name, 
          url, 
          intervalSec: Number(intervalSec),
          ...(webhookUrl ? { webhookUrl } : {}),
         }),
      });
      toast.success(`Monitor "${name}" created successfully`);
      setName("");
      setUrl("");
      setWebhookUrl("");
      loadMonitors();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create monitor");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/monitors/${id}`, { method: "DELETE" });
      toast.success("Monitor deleted successfully");
      loadMonitors();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to delete monitor");
    }
  };

  const badgeColor = (status: Monitor["status"]) => {
    if (status === "UP") return "bg-emerald-500/20 text-emerald-400 border-emerald-500/40";
    if (status === "DOWN") return "bg-red-500/20 text-red-400 border-red-500/40";
    return "bg-amber-500/20 text-amber-400 border-amber-500/40";
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10">
      <div className="max-w-5xl mx-auto space-y-8">
        <header className="flex items-center justify-between border-b border-slate-800 pb-5">
          <div className="flex items-center gap-2.5">
            <Activity className="text-emerald-400" />
            <h1 className="text-2xl font-bold">PulseWatch</h1>
          </div>
          <button
            onClick={() => {
              clearToken();
              toast.info("Logged out successfully");
              router.push("/login");
            }}
            className="flex items-center gap-2 text-sm text-slate-400 hover:text-white"
          >
            <LogOut size={16} /> Logout
          </button>
        </header>

        {/* Create Monitor Form */}
        <form
          onSubmit={handleCreate}
          className="bg-slate-900 border border-slate-800 rounded-xl p-5 grid grid-cols-1 md:grid-cols-5 gap-3"
        >
          <input
            placeholder="Monitor Name (e.g. Portfolio API)"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm"
          />
          <input
            type="url"
            placeholder="https://example.com"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm"
          />
          <input
            type="url"
            placeholder="Webhook URL (optional)"
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm"
          />
          <select
            value={intervalSec}
            onChange={(e) => setIntervalSec(Number(e.target.value))}
            className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm"
          >
            <option value={30}>Every 30 sec</option>
            <option value={60}>Every 1 min</option>
            <option value={300}>Every 5 min</option>
          </select>
          <button className="flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 rounded-lg px-4 py-2 text-sm font-medium">
            <Plus size={16} /> Add Monitor
          </button>
          {error && <p className="col-span-full text-sm text-red-400">{error}</p>}
        </form>

        {/* Monitors List */}
        <div className="space-y-3">
          {monitors.length === 0 ? (
            <p className="text-slate-400 text-center py-12">
              No monitors yet. Add a URL above to start tracking uptime.
            </p>
          ) : (
            monitors.map((m) => (
              <div
                key={m.id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between hover:border-slate-700"
              >
                <Link href={`/dashboard/monitors/${m.id}`} className="flex-1">
                  <div className="flex items-center gap-3">
                    <span className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${badgeColor(m.status)}`}>
                      {m.status}
                    </span>
                    <span className="font-semibold">{m.name}</span>
                  </div>
                  <p className="text-sm text-slate-400 mt-1">{m.url}</p>
                </Link>

                <button
                  onClick={() => handleDelete(m.id)}
                  className="p-2 text-slate-500 hover:text-red-400"
                  title="Delete monitor"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}