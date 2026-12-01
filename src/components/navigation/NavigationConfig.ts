import { CircleCheck, LayoutDashboard, Mail, type LucideIcon } from "lucide-react";

export interface NavChild {
  label: string;
  /** URL segment under the section, e.g. "ai-picked" → /mailbox/ai-picked */
  slug: string;
  count?: string;
  /**
   * Optional nested items, any depth. An item with children becomes an
   * expandable group in the flyout; only leaf items are pages. Leaf slugs must
   * be unique within a section, since the URL is always /<section>/<leaf-slug>.
   */
  children?: NavChild[];
}

export interface NavSection {
  id: "mailbox" | "approvals" | "dashboard";
  label: string;
  icon: LucideIcon;
  /** Shortcut shown in the tooltip of sections without a submenu */
  shortcut?: string;
  children?: NavChild[];
}

export const navigation: NavSection[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, shortcut: "D" },
  {
    id: "mailbox",
    label: "Ticketbox",
    icon: Mail,
    children: [
      { label: "All Mail", slug: "all", count: "124" },
      { label: "Payment Related", slug: "ai-picked", count: "92" },
      { label: "Non Payment Related", slug: "ai-not-picked", count: "24" },
      { label: "Spam", slug: "spam", count: "8" },
    ],
  },
  {
    id: "approvals",
    label: "Approvals",
    icon: CircleCheck,
    children: [
      { label: "Pending", slug: "pending", count: "12" },
      { label: "Approved", slug: "approved", count: "48" },
      { label: "Rejected", slug: "rejected", count: "7" },
      { label: "All Requests", slug: "all", count: "67" },
    ],
  },
];

export const findSection = (id: string) => navigation.find((s) => s.id === id);
/** All leaf (page) items of a tree, depth-first, in menu order. */
export const flattenLeaves = (items: NavChild[] = []): NavChild[] =>
  items.flatMap((c) => (c.children?.length ? flattenLeaves(c.children) : [c]));
/** True when the item or any descendant has this slug. */
export const containsSlug = (item: NavChild, slug: string | null): boolean =>
  !!slug && (item.slug === slug || !!item.children?.some((c) => containsSlug(c, slug)));
export const findChild = (sectionId: string, slug: string) =>
  flattenLeaves(findSection(sectionId)?.children).find((c) => c.slug === slug);
export const childHref = (sectionId: string, slug: string) => `/${sectionId}/${slug}`;
export const sectionHref = (s: NavSection) => {
  const first = flattenLeaves(s.children)[0];
  return first ? childHref(s.id, first.slug) : `/${s.id}`;
};
