import { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { api } from "../api/client";
import type { Product } from "../types/index";
import {
  LogOut,
  Search,
  Barcode,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  Banknote,
  LayoutDashboard,
  Boxes,
  ReceiptText,
} from "lucide-react";

type CartLine = { product: Product; qty: number };

function money(n: number) {
  return n.toFixed(2);
}

export default function POS() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  const [query, setQuery] = useState("");
  const [sku, setSku] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [discountType, setDiscountType] = useState<"NONE" | "PERCENT" | "FIXED">("NONE");
  const [discountValue, setDiscountValue] = useState<number>(0);

  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "CARD">("CASH");
  const [cashReceived, setCashReceived] = useState<number>(0);

  const [busy, setBusy] = useState(false);

  async function loadProducts(q = "") {
    const res = await api.get<Product[]>("/api/products", { params: { query: q } });
    setProducts(res.data);
  }

  useEffect(() => {
    loadProducts("").catch(() => setError("Failed to load products"));
  }, []);

  function addToCart(p: Product) {
    setCart((prev) => {
      const idx = prev.findIndex((x) => x.product.sku === p.sku);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + 1 };
        return copy;
      }
      return [{ product: p, qty: 1 }, ...prev];
    });
  }

  function inc(sku: string) {
    setCart((prev) => prev.map((x) => (x.product.sku === sku ? { ...x, qty: x.qty + 1 } : x)));
  }

  function dec(sku: string) {
    setCart((prev) =>
      prev
        .map((x) => (x.product.sku === sku ? { ...x, qty: x.qty - 1 } : x))
        .filter((x) => x.qty > 0)
    );
  }

  function removeLine(sku: string) {
    setCart((prev) => prev.filter((x) => x.product.sku !== sku));
  }

  function clearCart() {
    setCart([]);
    setDiscountType("NONE");
    setDiscountValue(0);
    setPaymentMethod("CASH");
    setCashReceived(0);
    setError(null);
  }

  const subtotal = useMemo(
    () => cart.reduce((sum, x) => sum + x.product.price * x.qty, 0),
    [cart]
  );

  const discountAmount = useMemo(() => {
    if (discountType === "NONE") return 0;
    if (discountType === "PERCENT") return Math.min(subtotal, subtotal * (discountValue / 100));
    return Math.min(subtotal, discountValue);
  }, [discountType, discountValue, subtotal]);

  const estimatedPayable = useMemo(() => Math.max(0, subtotal - discountAmount), [subtotal, discountAmount]);

  async function onSearch() {
    setError(null);
    try {
      await loadProducts(query.trim());
    } catch (e: any) {
      setError(e?.response?.data?.error || "Search failed");
    }
  }

  async function onScan() {
    setError(null);
    const s = sku.trim();
    if (!s) return;

    try {
      const res = await api.get<Product>("/api/products/lookup", { params: { sku: s } });
      addToCart(res.data);
      setSku("");
    } catch (e: any) {
      setError(e?.response?.data?.error || "SKU not found");
    }
  }

  async function onPay() {
    if (cart.length === 0) return;
    setError(null);
    setBusy(true);

    const payload: any = {
      items: cart.map((x) => ({ sku: x.product.sku, qty: x.qty })),
      payment_method: paymentMethod,
    };

    if (discountType !== "NONE") payload.discount = { type: discountType, value: discountValue };
    if (paymentMethod === "CASH") payload.cash_received = cashReceived;

    try {
      const res = await api.post("/api/sales", payload);
      const saleId = res.data.sale_id;
      clearCart();
      nav(`/receipt/${saleId}`);
    } catch (e: any) {
      setError(e?.response?.data?.error || "Payment failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Top bar */}
      <div className="sticky top-0 z-10 border-b border-white/10 bg-black/30 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center">
              <ShoppingCart size={18} />
            </div>
            <div>
              <div className="font-semibold leading-tight text-lg">Retail POS</div>
              <div className="text-xs text-white/60">
                {user?.name} • {user?.role}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {user?.role === "ADMIN" && (
              <>
                <Link
                  to="/reports"
                  className="px-3 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-sm inline-flex items-center gap-2"
                >
                  <LayoutDashboard size={16} /> Reports
                </Link>
                <Link
                  to="/inventory"
                  className="px-3 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-sm inline-flex items-center gap-2"
                >
                  <Boxes size={16} /> Inventory
                </Link>
              </>
            )}

            <button
              onClick={() => {
                logout();
                nav("/login");
              }}
              className="px-3 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-sm inline-flex items-center gap-2"
            >
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main */}
      <div className="mx-auto max-w-6xl p-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Products */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <div className="text-sm text-white/70 mb-2 inline-flex items-center gap-2">
                  <Search size={16} /> Search
                </div>
                <div className="flex gap-2">
                  <input
                    className="w-full rounded-2xl bg-black/25 border border-white/10 px-4 py-3 outline-none focus:ring-2 focus:ring-white/15"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="milk, oats, 1002…"
                    onKeyDown={(e) => e.key === "Enter" && onSearch()}
                  />
                  <button
                    onClick={onSearch}
                    className="rounded-2xl px-4 py-3 bg-white text-black font-semibold hover:opacity-90"
                  >
                    Go
                  </button>
                </div>
              </div>

              <div>
                <div className="text-sm text-white/70 mb-2 inline-flex items-center gap-2">
                  <Barcode size={16} /> Scan SKU
                </div>
                <div className="flex gap-2">
                  <input
                    className="w-full rounded-2xl bg-black/25 border border-white/10 px-4 py-3 outline-none focus:ring-2 focus:ring-white/15"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="Enter SKU and press Enter"
                    onKeyDown={(e) => e.key === "Enter" && onScan()}
                  />
                  <button
                    onClick={onScan}
                    className="rounded-2xl px-4 py-3 bg-white text-black font-semibold hover:opacity-90"
                  >
                    Scan
                  </button>
                </div>
              </div>
            </div>

            {error && (
              <div className="mt-3 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-100">
                {error}
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="font-semibold">Products</div>
              <div className="text-xs text-white/60">{products.length} items</div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {products.map((p) => (
                <button
                  key={p.id}
                  onClick={() => addToCart(p)}
                  className="text-left rounded-3xl border border-white/10 bg-black/20 hover:bg-white/10 p-4 transition"
                >
                  <div className="font-medium">{p.name}</div>
                  <div className="text-xs text-white/60 mt-1">SKU: {p.sku}</div>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="text-lg font-semibold">${money(p.price)}</div>
                    <div className="text-xs text-white/60">Stock: {p.stock_qty}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Cart */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="font-semibold inline-flex items-center gap-2">
                <ReceiptText size={16} /> Cart
              </div>
              <button
                onClick={clearCart}
                className="text-xs text-white/60 hover:text-white"
              >
                Clear
              </button>
            </div>

            <div className="space-y-2 max-h-[360px] overflow-auto pr-1">
              {cart.length === 0 ? (
                <div className="text-sm text-white/60">Add items to start.</div>
              ) : (
                cart.map((line) => (
                  <div
                    key={line.product.sku}
                    className="rounded-3xl border border-white/10 bg-black/20 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-medium">{line.product.name}</div>
                        <div className="text-xs text-white/60">SKU: {line.product.sku}</div>
                      </div>
                      <button
                        onClick={() => removeLine(line.product.sku)}
                        className="rounded-xl p-2 border border-white/10 hover:bg-white/10 text-white/70 hover:text-white"
                        title="Remove"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => dec(line.product.sku)}
                          className="h-10 w-10 rounded-2xl border border-white/10 hover:bg-white/10 flex items-center justify-center"
                        >
                          <Minus size={16} />
                        </button>
                        <div className="w-10 text-center font-semibold">{line.qty}</div>
                        <button
                          onClick={() => inc(line.product.sku)}
                          className="h-10 w-10 rounded-2xl border border-white/10 hover:bg-white/10 flex items-center justify-center"
                        >
                          <Plus size={16} />
                        </button>
                      </div>

                      <div className="font-semibold">${money(line.product.price * line.qty)}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-4">
            <div className="font-semibold mb-3">Totals</div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-white/60">Subtotal</span>
                <span className="font-medium">${money(subtotal)}</span>
              </div>

              <div className="grid grid-cols-3 gap-2 items-center">
                <select
                  className="col-span-1 rounded-2xl bg-black/25 border border-white/10 px-3 py-2 text-sm outline-none"
                  value={discountType}
                  onChange={(e) => setDiscountType(e.target.value as any)}
                >
                  <option value="NONE">No disc.</option>
                  <option value="PERCENT">% off</option>
                  <option value="FIXED">$ off</option>
                </select>

                <input
                  className="col-span-2 rounded-2xl bg-black/25 border border-white/10 px-3 py-2 outline-none"
                  type="number"
                  value={discountValue}
                  onChange={(e) => setDiscountValue(Number(e.target.value))}
                  disabled={discountType === "NONE"}
                  placeholder={discountType === "PERCENT" ? "10" : "5"}
                />
              </div>

              <div className="flex justify-between">
                <span className="text-white/60">Discount</span>
                <span className="font-medium">-${money(discountAmount)}</span>
              </div>

              <div className="flex justify-between pt-2 border-t border-white/10">
                <span className="text-white/60">Estimated (tax in backend)</span>
                <span className="text-base font-semibold">${money(estimatedPayable)}</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                onClick={() => setPaymentMethod("CASH")}
                className={`rounded-2xl border px-4 py-3 text-sm font-semibold inline-flex items-center justify-center gap-2 ${
                  paymentMethod === "CASH"
                    ? "border-white bg-white text-black"
                    : "border-white/10 bg-white/5 hover:bg-white/10"
                }`}
              >
                <Banknote size={16} /> Cash
              </button>
              <button
                onClick={() => setPaymentMethod("CARD")}
                className={`rounded-2xl border px-4 py-3 text-sm font-semibold inline-flex items-center justify-center gap-2 ${
                  paymentMethod === "CARD"
                    ? "border-white bg-white text-black"
                    : "border-white/10 bg-white/5 hover:bg-white/10"
                }`}
              >
                <CreditCard size={16} /> Card
              </button>
            </div>

            {paymentMethod === "CASH" && (
              <div className="mt-3">
                <div className="text-sm text-white/70 mb-2">Cash received</div>
                <input
                  className="w-full rounded-2xl bg-black/25 border border-white/10 px-4 py-3 outline-none focus:ring-2 focus:ring-white/15"
                  type="number"
                  value={cashReceived}
                  onChange={(e) => setCashReceived(Number(e.target.value))}
                />
              </div>
            )}

            <button
              disabled={busy || cart.length === 0}
              onClick={onPay}
              className="mt-4 w-full rounded-2xl bg-white text-black font-semibold py-3 hover:opacity-90 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {busy ? "Processing…" : "Pay & Create Sale"}
            </button>

            <div className="mt-2 text-xs text-white/50">
              After payment you’ll be redirected to a receipt.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}