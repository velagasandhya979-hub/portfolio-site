import { profile } from "@/lib/data";

const navItems = [
  { label: "About", href: "#about" },
  { label: "Work", href: "#work" },
  { label: "Contact", href: "#contact" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/70 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
        <a
          href="#top"
          className="font-mono text-sm tracking-tight text-foreground transition-colors hover:text-accent"
        >
          {profile.name.split(" ")[0].toLowerCase()}
          <span className="text-accent">.</span>
          dev
        </a>

        <nav className="flex items-center gap-6 text-sm text-muted">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="transition-colors hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
          <a
            href={`mailto:${profile.email}`}
            className="rounded-full border border-border bg-surface px-4 py-1.5 text-foreground transition-colors hover:border-accent/60 hover:text-accent"
          >
            Say hi
          </a>
        </nav>
      </div>
    </header>
  );
}
