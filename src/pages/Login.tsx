import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { Eye, EyeOff, Store } from "lucide-react";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();

  const [email, setEmail] = useState("cashier@pos.com");
  const [password, setPassword] = useState("cashier123");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = useMemo(() => {
    return email.trim().length > 3 && password.length > 2 && !busy;
  }, [email, password, busy]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);

    try {
      await login(email.trim().toLowerCase(), password);
      nav("/pos");
    } catch (err: any) {
      setError(err?.response?.data?.error || "Invalid email or password");
    } finally {
      setBusy(false);
    }
  }

  return (
    
    <div className="min-h-screen relative overflow-hidden bg-zinc-950 text-white">
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-fuchsia-500/20 blur-3xl" />
        <div className="absolute top-20 -right-24 h-80 w-80 rounded-full bg-cyan-500/20 blur-3xl" />
        <div className="absolute bottom-[-120px] left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.05)_1px,transparent_0)] [background-size:22px_22px] opacity-40" />
      </div>

      {/* Content */}
      <div className="relative flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="mb-6 flex items-start gap-3">
            <div className="h-12 w-12 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center">
              <Store size={20} />
            </div>
            <div>
              <div className="text-3xl font-semibold tracking-tight">Retail POS</div>
              <div className="text-sm text-white/60 mt-1">
                Sign in to start a checkout session
              </div>
            </div>
          </div>

          {/* Card */}
          <div className="rounded-3xl border border-white/10 bg-white/[0.06] shadow-2xl backdrop-blur-xl p-6">
            {/* Error */}
            {error && (
              <div className="mb-4 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-100">
                {error}
              </div>
            )}

            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="block text-sm text-white/70 mb-2">Email</label>
                <input
                  className="w-full rounded-2xl bg-black/25 border border-white/10 px-4 py-3 outline-none focus:ring-2 focus:ring-white/15"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="cashier@pos.com"
                  autoComplete="email"
                />
              </div>

              <div>
                <label className="block text-sm text-white/70 mb-2">Password</label>
                <div className="relative">
                  <input
                    className="w-full rounded-2xl bg-black/25 border border-white/10 px-4 py-3 pr-12 outline-none focus:ring-2 focus:ring-white/15"
                    type={show ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShow((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-xl p-2 hover:bg-white/10 text-white/70 hover:text-white"
                    aria-label="Toggle password visibility"
                  >
                    {show ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                disabled={!canSubmit}
                className="w-full rounded-2xl bg-white text-black font-semibold py-3 hover:opacity-90 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {busy ? "Signing in…" : "Login"}
              </button>

              {/* Quick fill */}
              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  className="rounded-2xl border border-white/10 bg-white/5 py-2.5 text-sm hover:bg-white/10"
                  onClick={() => {
                    setEmail("cashier@pos.com");
                    setPassword("cashier123");
                    setError(null);
                  }}
                >
                  Use Cashier
                </button>
                <button
                  type="button"
                  className="rounded-2xl border border-white/10 bg-white/5 py-2.5 text-sm hover:bg-white/10"
                  onClick={() => {
                    setEmail("admin@pos.com");
                    setPassword("admin123");
                    setError(null);
                  }}
                >
                  Use Admin
                </button>
              </div>
            </form>

            <div className="mt-5 rounded-2xl border border-white/10 bg-black/20 p-4 text-xs text-white/60 leading-relaxed">
              <div className="text-white/80 font-medium mb-1">Demo credentials</div>
              Cashier: <span className="text-white/80">cashier@pos.com</span> /{" "}
              <span className="text-white/80">cashier123</span>
              <br />
              Admin: <span className="text-white/80">admin@pos.com</span> /{" "}
              <span className="text-white/80">admin123</span>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-6 text-xs text-white/40">
            Tip: Create a sale as Cashier → then login as Admin to view Reports.
          </div>
        </div>
      </div>
    </div>
  );
}