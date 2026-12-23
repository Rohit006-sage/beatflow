import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "SOUNDRAGE — Sign In" },
      { name: "description", content: "Sign in or create a SOUNDRAGE account." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (user) navigate({ to: "/", replace: true });
  }, [user, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { name }, emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        if (!data.session) {
          toast.success("Account created. Check your email to confirm your account, then sign in.");
        } else {
          toast.success("Account created. You're in.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Auth failed");
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/auth` },
      });
      if (error) throw error;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Google sign-in failed");
      setBusy(false);
    }
  };

  useEffect(() => {
    // Supabase returns OAuth callback errors in the URL when the provider or
    // redirect configuration rejects the flow.
    const params = new URLSearchParams(
      `${window.location.search.slice(1)}&${window.location.hash.slice(1)}`,
    );
    const callbackError = params.get("error_description") || params.get("error");
    if (callbackError) toast.error(callbackError.replaceAll("+", " "));
  }, []);

  return (
    <div className="min-h-full flex items-center justify-center px-4 py-12 bg-grain">
      <div className="w-full max-w-md bg-surface border border-border rounded-md p-8 shadow-red">
        <Link to="/" className="block text-center mb-6">
          <div className="font-display text-3xl">
            SOUND<span className="text-primary">RAGE</span>
          </div>
        </Link>
        <div className="font-mono text-[11px] uppercase tracking-widest text-primary text-center mb-2">
          // {mode === "signin" ? "step into the noise" : "join the riot"}
        </div>
        <h1 className="text-display-section text-center mb-6">
          {mode === "signin" ? "SIGN IN" : "SIGN UP"}
        </h1>

        <button
          type="button"
          onClick={google}
          disabled={busy}
          className="w-full mb-4 border border-border bg-elevated hover:bg-overlay px-4 py-3 rounded-sm font-semibold uppercase tracking-widest text-sm transition disabled:opacity-50"
        >
          Continue with Google
        </button>

        <div className="flex items-center gap-3 my-4">
          <div className="flex-1 h-px bg-border" />
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            or
          </span>
          <div className="flex-1 h-px bg-border" />
        </div>

        <form onSubmit={submit} className="space-y-3">
          {mode === "signup" && (
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Display name"
              className="w-full bg-background border border-border focus:border-primary outline-none rounded-sm px-4 py-3 text-sm"
            />
          )}
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="w-full bg-background border border-border focus:border-primary outline-none rounded-sm px-4 py-3 text-sm"
          />
          <input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            minLength={6}
            className="w-full bg-background border border-border focus:border-primary outline-none rounded-sm px-4 py-3 text-sm"
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full bg-primary hover:bg-primary-glow text-primary-foreground px-4 py-3 rounded-sm font-semibold uppercase tracking-widest text-sm shadow-red transition disabled:opacity-50"
          >
            {busy ? "..." : mode === "signin" ? "Sign in" : "Create account"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
          className="block w-full mt-5 font-mono text-[11px] uppercase tracking-widest text-muted-foreground hover:text-primary"
        >
          {mode === "signin" ? "// no account? join the riot" : "// already on board? sign in"}
        </button>
      </div>
    </div>
  );
}
