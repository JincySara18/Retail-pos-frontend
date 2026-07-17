import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { ArrowLeft, CalendarDays, RefreshCw, TrendingUp } from "lucide-react";

type Summary = {
  range: { from: string; to: string };
  sales_count: number;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
};

type TopItem = {
  sku: string;
  name: string;
  qty_sold: number;
  revenue: number;
};

type TopItemsResponse = {
  items: TopItem[];
  limit: number;
  range: { from: string; to: string };
};

function money(n: number) {
  return Number(n || 0).toFixed(2);
}

function yyyyMmDd(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function Reports() {
  const today = useMemo(() => new Date(), []);
  const [from, setFrom] = useState(
    yyyyMmDd(new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000))
  );
  const [to, setTo] = useState(yyyyMmDd(today));

  const [summary, setSummary] = useState<Summary | null>(null);
  const [topItems, setTopItems] = useState<TopItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadRange() {
    setBusy(true);
    setError(null);
    try {
      const [s, t] = await Promise.all([
        api.get<Summary>("/api/reports/range", { params: { from, to } }),
        api.get<TopItemsResponse>("/api/reports/top-items", {
          params: { from, to },
        }),
      ]);
      setSummary(s.data);
      setTopItems(t.data?.items || []);
    } catch (err: any) {
      setError(
        err?.response?.data?.error || err?.message || "Failed to load reports"
      );
    } finally {
      setBusy(false);
    }
  }

  async function loadToday() {
    setBusy(true);
    setError(null);
    try {
      const s = await api.get<Summary>("/api/reports/today");
      setSummary(s.data);

      const f = s.data?.range?.from;
      const tt = s.data?.range?.to;

      if (f && tt) {
        const t = await api.get<TopItemsResponse>("/api/reports/top-items", {
          params: { from: f, to: tt },
        });
        setTopItems(t.data?.items || []);
        setFrom(f);
        setTo(tt);
      } else {
        setTopItems([]);
      }
    } catch (err: any) {
      setError(
        err?.response?.data?.error ||
          err?.message ||
          "Failed to load today report"
      );
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    loadToday();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-6">
      <div className="mx-auto max-w-6xl space-y-4">
        <div className="flex items-center justify-between">
          <Link
            to="/pos"
            className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-white"
          >
            <ArrowLeft size={16} /> Back to POS
          </Link>

          <div className="flex items-center gap-2">
            <button
              onClick={loadToday}
              disabled={busy}
              className="inline-flex items-center gap-2 text-sm px-3 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 disabled:opacity-60"
            >
              <RefreshCw size={16} /> Today
            </button>
            <button
              onClick={loadRange}
              disabled={busy}
              className="inline-flex items-center gap-2 text-sm px-3 py-2 rounded-xl bg-white text-black font-semibold hover:opacity-90 disabled:opacity-60"
            >
              <RefreshCw size={16} /> Apply Range
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-6">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <div className="text-2xl font-semibold">Admin Reports</div>
              <div className="text-sm text-white/60 mt-1">
                Revenue, discounts, tax and top-selling items
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div>
                <div className="text-xs text-white/60 mb-1 inline-flex items-center gap-2">
                  <CalendarDays size={14} /> From
                </div>
                <input
                  type="date"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  className="w-full rounded-2xl bg-black/25 border border-white/10 px-3 py-2 outline-none"
                />
              </div>
              <div>
                <div className="text-xs text-white/60 mb-1">To</div>
                <input
                  type="date"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  className="w-full rounded-2xl bg-black/25 border border-white/10 px-3 py-2 outline-none"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={loadRange}
                  disabled={busy}
                  className="w-full rounded-2xl bg-white text-black font-semibold py-2.5 hover:opacity-90 disabled:opacity-60"
                >
                  {busy ? "Loading…" : "Apply"}
                </button>
              </div>
            </div>
          </div>

          {error && (
            <div className="mt-4 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-100">
              {error}
            </div>
          )}

          {!summary && !error && (
            <div className="mt-6 text-white/70">Loading report…</div>
          )}

          {summary && (
            <>
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <div className="rounded-3xl border border-white/10 bg-black/20 p-4">
                  <div className="text-xs text-white/60">Sales</div>
                  <div className="text-2xl font-semibold mt-1">
                    {summary.sales_count}
                  </div>
                </div>

                <div className="rounded-3xl border border-white/10 bg-black/20 p-4">
                  <div className="text-xs text-white/60">Subtotal</div>
                  <div className="text-2xl font-semibold mt-1">
                    ${money(summary.subtotal)}
                  </div>
                </div>

                <div className="rounded-3xl border border-white/10 bg-black/20 p-4">
                  <div className="text-xs text-white/60">Discount</div>
                  <div className="text-2xl font-semibold mt-1">
                    -${money(summary.discount)}
                  </div>
                </div>

                <div className="rounded-3xl border border-white/10 bg-black/20 p-4">
                  <div className="text-xs text-white/60">Tax</div>
                  <div className="text-2xl font-semibold mt-1">
                    ${money(summary.tax)}
                  </div>
                </div>

                <div className="rounded-3xl border border-white/10 bg-black/20 p-4">
                  <div className="text-xs text-white/60">Total</div>
                  <div className="text-2xl font-semibold mt-1">
                    ${money(summary.total)}
                  </div>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-3">
                <div className="rounded-3xl border border-white/10 bg-black/20 p-5">
                  <div className="flex items-center justify-between">
                    <div className="font-semibold inline-flex items-center gap-2">
                      <TrendingUp size={16} /> Top Items
                    </div>
                    <div className="text-xs text-white/60">
                      {summary.range.from} → {summary.range.to}
                    </div>
                  </div>

                  {topItems.length === 0 ? (
                    <div className="mt-4 text-sm text-white/60">
                      No items in this range.
                    </div>
                  ) : (
                    <div className="mt-4 space-y-3">
                      {topItems.slice(0, 8).map((it) => (
                        <div
                          key={it.sku}
                          className="rounded-2xl border border-white/10 bg-white/5 p-4 flex items-start justify-between gap-3"
                        >
                          <div>
                            <div className="font-medium">{it.name}</div>
                            <div className="text-xs text-white/60">
                              SKU: {it.sku}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-semibold">
                              ${money(it.revenue)}
                            </div>
                            <div className="text-xs text-white/60">
                              {it.qty_sold} sold
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-3xl border border-white/10 bg-black/20 p-5">
                  <div className="font-semibold mb-2">Notes</div>
                  <div className="text-sm text-white/60 leading-relaxed">
                    If this page shows all zeros, create a few sales in POS first
                    (cashier), then come back and load Today or choose a date
                    range that includes those sales.
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}