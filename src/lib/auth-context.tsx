import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";

type AuthCtx = {
  user: User | null;
  session: Session | null;
  loading: boolean;
};

const Ctx = createContext<AuthCtx>({ user: null, session: null, loading: true });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const qc = useQueryClient();
  const router = useRouter();

  useEffect(() => {
    let authEventReceived = false;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_evt, s) => {
      authEventReceived = true;
      setSession(s);
      setLoading(false);
      if (!s) qc.clear();
      else void qc.invalidateQueries();
      router.invalidate();
    });
    supabase.auth
      .getSession()
      .then(({ data }) => {
        // A sign-in event can arrive while getSession() is still resolving.
        // Don't let that initial read overwrite the newer auth state.
        if (!authEventReceived) setSession(data.session);
        setLoading(false);
      })
      .catch((error: unknown) => {
        console.error("Could not restore the Supabase session", error);
        if (!authEventReceived) setSession(null);
        setLoading(false);
      });
    return () => subscription.unsubscribe();
  }, [qc, router]);

  return (
    <Ctx.Provider value={{ user: session?.user ?? null, session, loading }}>
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => useContext(Ctx);
