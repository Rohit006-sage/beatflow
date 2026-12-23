import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { nitro } from "nitro/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";

export default defineConfig({
  plugins: [
    tailwindcss(),
    tanstackStart({
      // Redirect TanStack Start's bundled server entry to src/server.ts (SSR error wrapper)
      server: { entry: "server" },
    }),
    nitro(),
    react(),
  ],
  resolve: {
    tsconfigPaths: true,
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    port: 3000,
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "vendor-react",
              test: /node_modules\/(react|react-dom|scheduler)\//,
            },
            {
              name: "vendor-tanstack",
              test: /node_modules\/@tanstack\//,
            },
            {
              name: "vendor-supabase",
              test: /node_modules\/@supabase\//,
            },
            {
              name: "vendor-radix",
              test: /node_modules\/@radix-ui\//,
            },
          ],
        },
      },
    },
  },
});
