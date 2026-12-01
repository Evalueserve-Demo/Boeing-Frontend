import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Workspace · MailOps" },
      { name: "description", content: "MailOps email operations workspace." },
      { property: "og:title", content: "Workspace · MailOps" },
      { property: "og:description", content: "MailOps email operations workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  beforeLoad: () => {
    throw redirect({ to: "/mailbox/$view", params: { view: "all" } });
  },
});
