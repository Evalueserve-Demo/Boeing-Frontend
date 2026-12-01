const ALLOWED = new Set(["b", "strong", "i", "em", "u", "ul", "ol", "li", "br", "div", "p"]);

/** Allowlist sanitizer for draft mail HTML: keeps basic formatting tags, drops every attribute and other tag. */
export function sanitizeDraftHtml(html: string): string {
  return html
    .replace(/<(script|style|iframe|object)[\s\S]*?<\/\1>/gi, "")
    .replace(/<\/?([a-z0-9]+)[^>]*>/gi, (tag, name: string) => {
      const n = name.toLowerCase();
      if (!ALLOWED.has(n)) return "";
      return tag.startsWith("</") ? `</${n}>` : n === "br" ? "<br>" : `<${n}>`;
    });
}

export const textToHtml = (text: string) =>
  text
    .split("\n")
    .map((l) => l.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"))
    .join("<br>");
