import { useEffect, useState } from "react";
import { Lock, Search } from "lucide-react";

interface Props {
  total: number | undefined;
  q: string;
  onSearch: (q: string) => void;
}

export default function MailboxHeader({ total, q, onSearch }: Props) {
  const [text, setText] = useState(q);
  useEffect(() => setText(q), [q]);
  useEffect(() => {
    if (text === q) return;
    const t = setTimeout(() => onSearch(text), 250);
    return () => clearTimeout(t);
  }, [text, q, onSearch]);

  return (
    <header className="flex h-20 shrink-0 items-center gap-6 border-b border-color-border bg-color-surface px-6">
      <div className="flex shrink-0 items-baseline gap-7">
        <h1 className="text-2xl font-bold leading-snug text-color-text">Ticketbox</h1>
        <span className="hidden text-xs text-color-secondary sm:inline">{total ?? "—"} mails</span>
      </div>
      <label className="relative flex h-10 min-w-0 max-w-[614px] flex-1 items-center rounded border border-color-border bg-color-background">
        <Search className="pointer-events-none absolute left-3 h-[18px] w-[18px] text-color-secondary" aria-hidden />
        <span className="sr-only">Search mail</span>
        <input
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Search"
          className="h-full w-full bg-transparent pl-[42px] pr-3 text-xs text-color-text outline-hidden placeholder:text-color-secondary"
        />
      </label>
      <div className="ml-auto hidden h-8 shrink-0 items-center gap-2.5 rounded bg-color-background px-3 md:flex md:w-[182px]">
        <Lock className="h-4 w-4 text-color-secondary" aria-hidden />
        <span className="text-xs font-medium text-color-secondary">Read-only ticketbox</span>
      </div>
    </header>
  );
}
