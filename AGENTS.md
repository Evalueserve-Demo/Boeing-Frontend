<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Global nav is config-driven: edit src/components/navigation/NavigationConfig.ts to add sections/items; AppShell wraps <Outlet /> in __root.tsx. Why: one source for menu items, routes and active state.
- Section pages use /<section>/$view routes validated against NavigationConfig. Why: URLs stay in sync with the menu.
- Design tokens from the Figma export are in src/styles.css as --token-* vars. Why: keep the MailOps design values in one place.
- Data flow: component → feature hook (src/features/*/hooks) → service (src/services) → single Axios client (src/lib/api/client.ts). Components never import axios. Why: swapping mock for real API touches one place.
- Mock API is an in-process Axios adapter (src/mocks/adapter.ts), on unless VITE_USE_MOCKS=false; ?mock=error|empty|slow[:endpoint] simulates states. Why: MSW service workers don't run during SSR on this stack.
- Query keys only from src/lib/query/keys.ts; each dashboard section owns its own query and renders through QueryState (skeleton/error/empty). Why: one failing section never blanks the page.
- Colors come from --token-* via toneText/toneFill/toneStroke in src/lib/tone.ts. Why: one mapping from semantic tone to design tokens.
- Approvals tabs share one list+detail page (src/features/approvals/ApprovalsPage.tsx); viewConfig maps tab → status/title. Selected case, sort and range live in the URL search. Why: one screen, deep-linkable cases.
- Draft mail HTML always passes through sanitizeDraftHtml (allowlist) before render or save. Why: drafts are user-edited rich text.
- Approval conversation messages carry their own optional subject, recipient, and attachments and expand independently. Why: opening an email must show only that email's content and files.
- Mailbox tabs share one read-only list+message page (src/features/mailbox/MailboxPage.tsx); selected mail, sort, date range (preset or custom from/to), search and page live in the URL. Filtering logic is queryMails in src/mocks/mailbox-handler.ts. Why: one screen, deep-linkable mail, testable filters.
- NavChild is recursive (children at any depth); items with children are expandable groups, only leaves are pages at /<section>/<leaf-slug>, so leaf slugs are unique per section. Why: deeper menus need only a NavigationConfig edit, no new routes.
- Ticket insights percentage calculations live in the dashboard ticket-insights module. Why: testable denominators.
- Automation overview reuses the ticket-insights query for its payment-related card. Why: counts and percentages stay consistent without a duplicate API or data source.
- Identifier counts use IdentifierBarChart; identifier locations use IdentifierLocationPieChart, both with percentage labels and count legends. Why: each distribution has its own presentation while calculations remain in ticket-insights.
- Dashboard uses one API (`/dashboard/summary`); endpoint, raw JSON types and mapping live only in src/services/dashboard.api.ts, normalizing flat Latest or wrapped All responses from the authoritative `all` aggregate; route fallback and mocks use matching range-specific JSON fixtures. Why: live and offline data follow the same mapping without recomputing aggregate percentiles from days.
- Docker deployments use vite.docker.config.ts with Nitro node-server and a non-root Node runtime; keep vite.config.ts unchanged for Lovable. Why: AWS containers need a standalone HTTP server, not the hosted Worker output.
- Backend calls go browser → Axios → same-origin server route in src/routes/api → SigV4-signed request (src/lib/aws/sigv4.server.ts, aws4fetch) to BACKEND_API_URL; creds from AWS_* env or the ECS task role. Dashboard range selects only allowlisted paths: latest → /metrics/latest, all → /metrics/summary, with sample fallback only when unconfigured. SERVER_ROUTES in src/lib/api/client.ts bypass mocks. Why: AWS credentials and the private gateway never reach the browser, and routes are not open proxies.
