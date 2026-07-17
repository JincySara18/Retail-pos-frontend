import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../api/client";
import { ArrowLeft, Printer } from "lucide-react";

type ReceiptItem = {
  sku: string;
  name: string;
  qty: number;
  unit_price: number;
  line_total: number;
  tax_exempt: boolean;
};

type ReceiptData = {
  id: number;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  payment_method: string;
  cash_received: number | null;
  change_due: number | null;
  created_at: string;
  items: ReceiptItem[];
};

function money(n: number) {
  return Number(n || 0).toFixed(2);
}

export default function Receipt() {
  const { id } = useParams();
  const [data, setData] = useState<ReceiptData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setError(null);
        const res = await api.get<ReceiptData>(`/api/sales/${id}`);
        setData(res.data);
      } catch (err: any) {
        setError(err?.response?.data?.error || err?.message || "Failed to load receipt");
      }
    })();
  }, [id]);

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-6">
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="flex items-center justify-between">
          <Link to="/pos" className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-white">
            <ArrowLeft size={16} /> Back to POS
          </Link>

          <button
            className="inline-flex items-center gap-2 text-sm px-3 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10"
            onClick={() => window.print()}
          >
            <Printer size={16} /> Print
          </button>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-6">
          {!data && !error && <div className="text-white/70">Loading receipt…</div>}

          {error && (
            <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-100">
              {error}
            </div>
          )}

          {data && (
            <>
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-2xl font-semibold">Receipt</div>
                  <div className="text-sm text-white/60">Sale #{data.id}</div>
                  <div className="text-xs text-white/40 mt-1">{data.created_at}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-white/60">Payment</div>
                  <div className="font-medium">{data.payment_method}</div>
                </div>
              </div>

              <div className="mt-6 border-t border-white/10 pt-4 space-y-3">
                {data.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between items-start text-sm">
                    <div>
                      <div className="font-medium">{it.name}</div>
                      <div className="text-xs text-white/50">
                        SKU: {it.sku} • {it.qty} × ${money(it.unit_price)}
                      </div>
                    </div>
                    <div className="font-semibold">${money(it.line_total)}</div>
                  </div>
                ))}
              </div>

              <div className="mt-6 border-t border-white/10 pt-4 text-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-white/60">Subtotal</span>
                  <span className="font-medium">${money(data.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/60">Discount</span>
                  <span className="font-medium">-${money(data.discount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/60">Tax (HST)</span>
                  <span className="font-medium">${money(data.tax)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-white/10 text-base">
                  <span className="font-semibold">Total</span>
                  <span className="font-semibold">${money(data.total)}</span>
                </div>

                {data.cash_received != null && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-white/60">Cash received</span>
                      <span className="font-medium">${money(data.cash_received)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/60">Change due</span>
                      <span className="font-medium">${money(data.change_due || 0)}</span>
                    </div>
                  </>
                )}
              </div>
            </>
          )}
        </div>

        <Link
          to="/pos"
          className="block text-center rounded-2xl bg-white text-black font-semibold py-3 hover:opacity-90"
        >
          New Sale
        </Link>
      </div>
    </div>
  );
}