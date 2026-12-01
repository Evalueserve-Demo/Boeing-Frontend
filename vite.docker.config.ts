import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// Separate deployment target: the default config remains compatible with Lovable.
export default defineConfig({
  nitro: {
    preset: "node-server",
    output: {
      dir: ".output",
      serverDir: ".output/server",
      publicDir: ".output/public",
    },
  },
  tanstackStart: { server: { entry: "server" } },
});