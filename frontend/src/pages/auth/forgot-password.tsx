import { useState } from "react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { Activity, CheckCircle2 } from "lucide-react";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/auth/forgot-password", { email });
    } finally {
      setSent(true);
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4">
      <Card className="w-full max-w-sm p-8">
        <div className="mb-6 flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-sm bg-ink">
            <Activity className="h-4 w-4 text-white" strokeWidth={2.5} />
          </span>
          <span className="font-display text-base font-semibold tracking-tight">Pulse</span>
        </div>

        {sent ? (
          <div className="flex flex-col items-center gap-2 py-4 text-center">
            <CheckCircle2 className="h-8 w-8 text-available" />
            <p className="text-sm text-ink">If that email exists, a reset link is on its way.</p>
            <Link to="/login" className="mt-2 text-xs font-medium text-accent hover:underline">
              Back to sign in
            </Link>
          </div>
        ) : (
          <>
            <h1 className="font-display text-xl font-semibold tracking-tight">Reset your password</h1>
            <p className="mt-1 text-sm text-muted">We'll email you a link to get back in.</p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-3.5">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded-sm border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
                />
              </div>
              <Button className="w-full" type="submit" disabled={loading}>
                {loading ? "Sending..." : "Send reset link"}
              </Button>
            </form>

            <p className="mt-5 text-center text-xs text-muted">
              <Link to="/login" className="font-medium text-accent hover:underline">
                Back to sign in
              </Link>
            </p>
          </>
        )}
      </Card>
    </div>
  );
}
