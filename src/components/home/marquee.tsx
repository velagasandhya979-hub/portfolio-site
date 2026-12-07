const items = [
  "Premium websites",
  "Business landing pages",
  "AI chatbots",
  "Interface design",
  "Motion design",
  "Front-end engineering",
];

/**
 * A slow, continuous ticker. The list is rendered twice so the loop is
 * seamless; the duplicate is hidden from assistive technology.
 * Pauses on hover, and stops entirely for reduced-motion users.
 */
export function Marquee() {
  return (
    <div
      className="marquee overflow-hidden border-y hairline py-6"
      role="group"
      aria-label="Areas of work"
    >
      <div className="marquee-track flex w-max">
        {[0, 1].map((copy) => (
          <ul
            key={copy}
            aria-hidden={copy === 1 ? "true" : undefined}
            className="flex shrink-0 items-center"
          >
            {items.map((item) => (
              <li
                key={item}
                className="flex items-center font-display text-3xl italic text-mist sm:text-4xl"
              >
                <span className="px-8 sm:px-12">{item}</span>
                <span className="size-1.5 rounded-full bg-ice" aria-hidden="true" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
