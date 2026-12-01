import { useCallback } from "react";
import { createFileRoute, notFound } from "@tanstack/react-router";
import ApprovalsPage from "@/features/approvals/ApprovalsPage";
import { viewConfig, type ApprovalView } from "@/features/approvals/config";
import { findChild } from "@/components/navigation/NavigationConfig";
import type { ApprovalRange, ApprovalSort } from "@/types/approvals";

interface Search {
  case?: string;
  sort?: ApprovalSort;
  range?: ApprovalRange;
  mock?: string;
}

const isView = (v: string): v is ApprovalView => v in viewConfig;

export const Route = createFileRoute("/approvals/$view")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    ...(typeof s["case"] === "string" ? { case: s["case"] } : {}),
    ...(s["sort"] === "oldest" ? { sort: "oldest" as const } : {}),
    ...(s["range"] === "today" || s["range"] === "7d" ? { range: s["range"] } : {}),
    ...(typeof s["mock"] === "string" ? { mock: s["mock"] } : {}),
  }),
  loader: ({ params }) => {
    const child = findChild("approvals", params.view);
    if (!child || !isView(params.view)) throw notFound();
    return { label: child.label };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.label} · Approvals · MailOps` : "Approvals · MailOps" },
      { name: "description", content: "Review, approve or reject supplier payment investigations." },
      { property: "og:title", content: "Approvals · MailOps" },
      { property: "og:description", content: "Review, approve or reject supplier payment investigations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
  notFoundComponent: () => <div className="p-10 text-color-secondary">This view doesn't exist.</div>,
  errorComponent: () => <div className="p-10 text-color-secondary">Something went wrong.</div>,
});

function Page() {
  const { view } = Route.useParams();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const onChange = useCallback(
    (patch: { case?: string | undefined; sort?: ApprovalSort; range?: ApprovalRange }) =>
      void navigate({
        to: ".",
        search: (prev) => {
          const { case: nextCase, ...rest } = { ...prev, ...patch };
          return nextCase ? { ...rest, case: nextCase } : rest;
        },
        replace: "case" in patch,
      }),
    [navigate],
  );
  if (!isView(view)) return null;
  return <ApprovalsPage view={view} selectedId={search.case ?? null} sort={search.sort ?? "newest"} range={search.range ?? "all"} onChange={onChange} />;
}
