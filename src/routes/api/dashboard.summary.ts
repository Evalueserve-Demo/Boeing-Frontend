import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import fallback from "@/mocks/data/dashboard-summary.json";
import allFallback from "@/mocks/data/dashboard-all.json";

// Fixed allowlisted paths: this route is not a general proxy.
const BACKEND_PATHS = { latest: "/metrics/latest", all: "/metrics/summary" } as const;
const query = z.object({ range: z.enum(["latest", "all"]).catch("latest") });

export const Route = createFileRoute("/api/dashboard/summary")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { range } = query.parse(Object.fromEntries(new URL(request.url).searchParams));
        const { backendConfigured, backendRequest, BackendError } = await import("@/lib/aws/sigv4.server");
        // Unconfigured environments keep the sample data for either range.
        if (!backendConfigured()) {
          return Response.json(range === "all" ? allFallback : fallback, { headers: { "X-Data-Source": "sample", "Cache-Control": "no-store" } });
        }
        try {
          const data = await backendRequest<unknown>(BACKEND_PATHS[range]);
          return Response.json(data, { headers: { "X-Data-Source": "backend", "Cache-Control": "no-store" } });
        } catch (e) {
          const status = e instanceof BackendError ? e.status : 500;
          const message = e instanceof BackendError ? e.message : "Unexpected error";
          return Response.json({ message }, { status });
        }
      },
    },
  },
});
