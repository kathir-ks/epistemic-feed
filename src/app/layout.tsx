import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import "./globals.css";

export const metadata: Metadata = {
  title: "Epistemic Feed",
  description: "Personal AI-powered knowledge discovery and learning platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-background text-foreground min-h-screen">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          <div className="flex min-h-screen">
            <Sidebar />
            <main className="flex-1 overflow-auto">{children}</main>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}

function Sidebar() {
  return (
    <nav className="w-56 border-r border-border bg-card flex flex-col p-4 gap-2 shrink-0">
      <div className="text-lg font-bold mb-6 text-accent">epistemic-feed</div>
      <SidebarLink href="/feed" label="Feed" />
      <SidebarLink href="/graph" label="Graph" />
      <SidebarLink href="/explore" label="Explore" />
      <SidebarLink href="/sources" label="Sources" />
      <SidebarLink href="/settings" label="Settings" />
    </nav>
  );
}

function SidebarLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      className="px-3 py-2 rounded text-sm text-muted hover:text-foreground hover:bg-border/50 transition-colors"
    >
      {label}
    </a>
  );
}
