import type { ReactNode } from "react";
import GlobalNavigation from "@/components/navigation/GlobalNavigation";

/** Fixed 72px rail + full-width content. Flyouts overlay; content never shifts. */
export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen w-full bg-color-background">
      <GlobalNavigation />
      <main className="min-h-screen pl-[72px]">{children}</main>
    </div>
  );
}
