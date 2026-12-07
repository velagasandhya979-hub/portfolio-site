import Link from "next/link";
import { ActionLink } from "@/components/ui/action-link";
import { site } from "@/lib/site";

export default function NotFound() {
  return (
    <main id="main" className="flex flex-1 items-center">
      <div className="wrap py-40">
        <p className="eyebrow">404 — Page not found</p>
        <h1 className="display-xl mt-8 max-w-[12ch] text-pearl">
          This page <em className="italic text-ice-bright">doesn&rsquo;t exist.</em>
        </h1>
        <p className="prose-copy mt-8">
          The link may be broken or the page may have moved. Head back to the
          start, or browse the work.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <ActionLink href="/">Back to home</ActionLink>
          <ActionLink href="/work" variant="ghost">
            View work
          </ActionLink>
        </div>
        <p className="mt-16 text-xs text-smoke">
          <Link href="/" className="link-line">
            {site.name}
          </Link>
        </p>
      </div>
    </main>
  );
}
