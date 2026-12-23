import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { getMyProfile, updateMyProfile } from "@/lib/profile.functions";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "SOUNDRAGE — Profile" },
      { name: "description", content: "Manage your SOUNDRAGE profile." },
    ],
  }),
  loader: ({ context }) =>
    context.queryClient.ensureQueryData({ queryKey: ["profile"], queryFn: () => getMyProfile() }),
  component: ProfilePage,
  errorComponent: ({ error }: { error: unknown }) => (
    <div className="p-10 text-muted-foreground">
      Couldn't load profile: {error instanceof Error ? error.message : String(error)}
    </div>
  ),
});

function ProfilePage() {
  const { user } = useAuth();
  const { data } = useSuspenseQuery({ queryKey: ["profile"], queryFn: () => getMyProfile() });
  const [name, setName] = useState(data?.display_name ?? "");
  const [avatar, setAvatar] = useState(data?.avatar_url ?? "");
  const [bio, setBio] = useState(data?.bio ?? "");
  const qc = useQueryClient();
  const navigate = useNavigate();

  useEffect(() => {
    setName(data?.display_name ?? "");
    setAvatar(data?.avatar_url ?? "");
    setBio(data?.bio ?? "");
  }, [data]);

  const save = useMutation({
    mutationFn: () =>
      updateMyProfile({
        data: {
          display_name: name || undefined,
          avatar_url: avatar || null,
          bio: bio || null,
        },
      }),
    onSuccess: () => {
      toast.success("Profile saved.");
      qc.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Save failed"),
  });

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error(error.message);
      return;
    }
    qc.clear();
    toast.success("Signed out.");
    await navigate({ to: "/", replace: true });
  };

  return (
    <div className="px-8 py-10 max-w-2xl space-y-8">
      <header>
        <div className="font-mono text-[11px] uppercase tracking-widest text-primary mb-2">
          // your profile
        </div>
        <h1 className="text-display-section">PROFILE</h1>
        <p className="text-sm text-muted-foreground mt-2">{user?.email}</p>
      </header>

      <div className="flex items-center gap-5">
        <div className="w-24 h-24 rounded-full bg-overlay border-2 border-primary overflow-hidden grid place-items-center text-2xl font-display">
          {avatar ? (
            <img src={avatar} alt="" className="w-full h-full object-cover" />
          ) : (
            (name?.[0] ?? "?").toUpperCase()
          )}
        </div>
        <div className="flex-1">
          <label className="block font-mono text-[11px] uppercase tracking-widest text-muted-foreground mb-1">
            Avatar URL
          </label>
          <input
            value={avatar}
            onChange={(e) => setAvatar(e.target.value)}
            placeholder="https://..."
            className="w-full bg-surface border border-border focus:border-primary outline-none rounded-sm px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block font-mono text-[11px] uppercase tracking-widest text-muted-foreground mb-1">
          Display name
        </label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full bg-surface border border-border focus:border-primary outline-none rounded-sm px-3 py-2"
        />
      </div>

      <div>
        <label className="block font-mono text-[11px] uppercase tracking-widest text-muted-foreground mb-1">
          Bio
        </label>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={4}
          className="w-full bg-surface border border-border focus:border-primary outline-none rounded-sm px-3 py-2 text-sm"
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={() => save.mutate()}
          disabled={save.isPending}
          className="bg-primary hover:bg-primary-glow text-primary-foreground px-5 py-2.5 rounded-sm font-semibold uppercase tracking-widest text-sm shadow-red transition disabled:opacity-50"
        >
          {save.isPending ? "Saving..." : "Save"}
        </button>
        <button
          onClick={signOut}
          className="border border-border bg-surface hover:bg-elevated px-5 py-2.5 rounded-sm font-semibold uppercase tracking-widest text-sm"
        >
          Sign out
        </button>
      </div>
    </div>
  );
}
