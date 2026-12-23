import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Upload, Music } from "lucide-react";
import { listTracks } from "@/lib/catalog.functions";
import { getTrackUploadUrl, setTrackAudio } from "@/lib/audio.functions";
import { toast } from "sonner";

const MAX_AUDIO_FILE_SIZE = 50 * 1024 * 1024;
const ALLOWED_AUDIO_TYPES = new Set([
  "audio/mpeg",
  "audio/wav",
  "audio/x-wav",
  "audio/mp4",
  "audio/aac",
  "audio/ogg",
  "audio/flac",
  "audio/x-flac",
]);

export const Route = createFileRoute("/_authenticated/upload")({
  head: () => ({
    meta: [
      { title: "Upload Audio — SOUNDRAGE" },
      { name: "description", content: "Upload audio files for tracks in the SOUNDRAGE catalog." },
    ],
  }),
  loader: ({ context }) =>
    context.queryClient.ensureQueryData({
      queryKey: ["all-tracks"],
      queryFn: () => listTracks(),
    }),
  component: UploadPage,
  errorComponent: ({ error }: { error: unknown }) => (
    <div className="p-10 text-muted-foreground">
      {error instanceof Error ? error.message : String(error)}
    </div>
  ),
});

function UploadPage() {
  const qc = useQueryClient();
  const { data: tracks } = useSuspenseQuery({
    queryKey: ["all-tracks"],
    queryFn: () => listTracks(),
  });
  const [trackId, setTrackId] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const uploadM = useMutation({
    mutationFn: async () => {
      if (!trackId || !file) throw new Error("Pick a track and a file");
      if (!ALLOWED_AUDIO_TYPES.has(file.type)) {
        throw new Error("Unsupported audio format");
      }
      if (file.size <= 0 || file.size > MAX_AUDIO_FILE_SIZE) {
        throw new Error("Audio file must be between 1 byte and 50 MB");
      }
      const ext = file.name.split(".").pop() || "mp3";
      const { path, signedUrl } = await getTrackUploadUrl({
        data: {
          track_id: trackId,
          ext,
          mime_type: file.type,
          size: file.size,
        },
      });
      const put = await fetch(signedUrl, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type || "audio/mpeg" },
      });
      if (!put.ok) throw new Error(`Storage upload failed: ${put.status}`);
      await setTrackAudio({ data: { track_id: trackId, audio_path: path } });
      return { ok: true };
    },
    onSuccess: () => {
      toast.success("Audio uploaded and linked");
      setTrackId("");
      setFile(null);
      qc.invalidateQueries({ queryKey: ["all-tracks"] });
      qc.invalidateQueries({ queryKey: ["track"] });
      qc.invalidateQueries({ queryKey: ["playlist"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Upload failed"),
  });

  return (
    <div className="px-8 py-10 max-w-3xl">
      <h1 className="text-display-section mb-2">Upload Audio</h1>
      <p className="text-muted-foreground mb-8">
        Attach audio files to catalog tracks so users can download them.
      </p>

      <div className="space-y-5 bg-surface border border-border p-6 rounded-md">
        <div>
          <label className="block font-mono text-[11px] uppercase tracking-widest text-muted-foreground mb-2">
            Track
          </label>
          <select
            value={trackId}
            onChange={(e) => setTrackId(e.target.value)}
            className="w-full bg-background border border-border focus:border-primary outline-none rounded-sm px-3 py-2.5 text-sm"
          >
            <option value="">Select a track...</option>
            {tracks.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title} — {t.artist_name} ({t.album_title})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-mono text-[11px] uppercase tracking-widest text-muted-foreground mb-2">
            Audio file
          </label>
          <input
            type="file"
            accept=".mp3,.wav,.m4a,.ogg,.flac,.aac,audio/*"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-3 file:rounded-sm file:border-0 file:bg-primary file:text-primary-foreground file:font-semibold file:uppercase file:tracking-widest file:text-xs hover:file:bg-primary-glow"
          />
          {file && (
            <div className="mt-2 flex items-center gap-2 text-sm text-foreground">
              <Music size={16} className="text-primary" />
              <span className="truncate">{file.name}</span>
              <span className="text-muted-foreground">
                ({(file.size / 1024 / 1024).toFixed(2)} MB)
              </span>
            </div>
          )}
        </div>

        <button
          onClick={() => uploadM.mutate()}
          disabled={!trackId || !file || uploadM.isPending}
          className="inline-flex items-center gap-2 bg-primary hover:bg-primary-glow text-primary-foreground px-6 py-3 rounded-sm font-semibold uppercase tracking-widest text-sm shadow-red transition disabled:opacity-40"
        >
          <Upload size={16} /> {uploadM.isPending ? "Uploading..." : "Upload Audio"}
        </button>
      </div>
    </div>
  );
}
