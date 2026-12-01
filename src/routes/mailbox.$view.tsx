import { useCallback } from "react";
import { createFileRoute, notFound } from "@tanstack/react-router";
import MailboxPage, { type MailboxPatch } from "@/features/mailbox/MailboxPage";
import { findChild } from "@/components/navigation/NavigationConfig";
import type { MailRange, MailView } from "@/types/mailbox";

interface Search {
  mail?: string;
  sort?: "oldest";
  range?: MailRange;
  from?: string;
  to?: string;
  q?: string;
  page?: number;
  mock?: string;
}

const views: MailView[] = ["all", "ai-picked", "ai-not-picked", "spam"];
const isView = (v: string): v is MailView => (views as string[]).includes(v);
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const str = (v: unknown) => (typeof v === "string" && v ? v : undefined);

export const Route = createFileRoute("/mailbox/$view")({
  validateSearch: (s: Record<string, unknown>): Search => {
    const range = s["range"];
    const from = str(s["from"]);
    const to = str(s["to"]);
    const page = Number(s["page"]);
    const out: Search = {};
    const mail = str(s["mail"]); if (mail) out.mail = mail;
    if (s["sort"] === "oldest") out.sort = "oldest";
    if (range === "latest" || range === "all" || range === "1d" || range === "1w" || range === "custom") out.range = range;
    if (from && DATE.test(from)) out.from = from;
    if (to && DATE.test(to)) out.to = to;
    const q = str(s["q"]); if (q) out.q = q;
    if (Number.isInteger(page) && page > 1) out.page = page;
    const mock = str(s["mock"]); if (mock) out.mock = mock;
    return out;
  },
  loader: ({ params }) => {
    const child = findChild("mailbox", params.view);
    if (!child || !isView(params.view)) throw notFound();
    return { label: child.label };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.label} · Ticketbox · MailOps` : "Ticketbox · MailOps" },
      { name: "description", content: "Read supplier emails and see how the AI classified them." },
      { property: "og:title", content: "Ticketbox · MailOps" },
      { property: "og:description", content: "Read supplier emails and see how the AI classified them." },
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
  const { label } = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const onChange = useCallback(
    (patch: MailboxPatch) =>
      void navigate({
        to: ".",
        search: (prev) => {
          const next: Record<string, unknown> = { ...prev, ...patch };
          if (next["range"] === "latest") delete next["range"];
          if (next["sort"] === "newest") delete next["sort"];
          if (next["page"] === 1) delete next["page"];
          if (next["range"] !== "custom") { delete next["from"]; delete next["to"]; }
          for (const k of Object.keys(next)) if (next[k] === undefined) delete next[k];
          return next as Search;
        },
        replace: "mail" in patch || "q" in patch,
      }),
    [navigate],
  );
  if (!isView(view)) return null;
  return (
    <MailboxPage
      view={view}
      title={view === "all" ? "All mail" : label}
      selectedId={search.mail ?? null}
      sort={search.sort ?? "newest"}
      range={search.range ?? "latest"}
      from={search.from}
      to={search.to}
      q={search.q ?? ""}
      page={search.page ?? 1}
      onChange={onChange}
    />
  );
}
