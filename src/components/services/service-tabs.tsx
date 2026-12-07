"use client";

import { useRef, useSyncExternalStore, type KeyboardEvent } from "react";
import { ActionLink } from "@/components/ui/action-link";
import type { Service } from "@/lib/services";

// The selected tab lives in the URL hash (#websites, #landing-pages, #chatbots),
// so links like /services#chatbots open the right tab and the page is shareable.
function subscribe(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}
const getHash = () => window.location.hash.slice(1);
const getServerHash = () => "";

/**
 * Switching tabs (the Framer "Tabs" pattern) with a sliding indicator.
 * All panels are in the HTML (inactive ones are `hidden`), so search engines
 * and screen readers still get every service. Arrow keys, Home and End move
 * between tabs (roving tabindex), as in the WAI-ARIA tabs pattern.
 */
export function ServiceTabs({ services }: { services: Service[] }) {
  const hash = useSyncExternalStore(subscribe, getHash, getServerHash);
  const active = Math.max(
    0,
    services.findIndex((service) => service.slug === hash),
  );
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (index: number, focus = false) => {
    window.history.replaceState(null, "", `#${services[index].slug}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    if (focus) tabs.current[index]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const last = services.length - 1;
    let next: number;
    if (event.key === "ArrowRight") next = index === last ? 0 : index + 1;
    else if (event.key === "ArrowLeft") next = index === 0 ? last : index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else return;
    event.preventDefault();
    select(next, true);
  };

  return (
    <div>
      <div
        role="tablist"
        aria-label="Services"
        className="relative grid max-w-2xl grid-cols-3 rounded-full bg-ink p-1.5 text-paper"
      >
        <span
          aria-hidden="true"
          className="absolute inset-y-1.5 left-1.5 w-[calc((100%-0.75rem)/3)] rounded-full bg-yellow transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translateX(${active * 100}%)` }}
        />
        {services.map((service, i) => (
          <button
            key={service.slug}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${service.slug}`}
            aria-selected={i === active}
            aria-controls={`panel-${service.slug}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => select(i)}
            onKeyDown={(event) => onKeyDown(event, i)}
            data-band="ink"
            className={`relative z-10 cursor-pointer rounded-full px-3 py-3 text-sm font-semibold transition-colors duration-300 sm:text-base ${
              i === active ? "text-ink" : "text-paper"
            }`}
          >
            {service.short}
          </button>
        ))}
      </div>

      <div className="mt-8 sm:mt-10">
        {services.map((service, i) => (
          <div
            key={service.slug}
            role="tabpanel"
            id={`panel-${service.slug}`}
            aria-labelledby={`tab-${service.slug}`}
            hidden={i !== active}
            data-band={service.tone}
            className="rise band rounded-[2rem] p-7 sm:p-10 lg:p-14"
          >
            <div className="grid gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="eyebrow">{service.index}</p>
                <h2 className="display-md mt-6 max-w-[18ch]">{service.title}</h2>
                <p className="prose-copy mt-6">{service.description}</p>
                <p className="mt-8 max-w-xl text-base leading-relaxed">
                  <span className="font-semibold">A good fit for:</span> {service.fit}
                </p>
                <div className="mt-10">
                  <ActionLink href="/contact" variant="solid">
                    Discuss this
                  </ActionLink>
                </div>
              </div>

              <div className="lg:col-span-5 lg:col-start-8">
                <h3 className="eyebrow border-b pb-4 rule">What&rsquo;s included</h3>
                <ul>
                  {service.includes.map((item, n) => (
                    <li key={item} className="flex gap-4 border-b py-4 text-base font-medium rule">
                      <span className="font-mono text-xs pt-1 muted">{String(n + 1).padStart(2, "0")}</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
