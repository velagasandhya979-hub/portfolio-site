import { formatAmount, pricing, startsAt, type Price } from "@/lib/pricing";

/**
 * "Starting from $180 USD", "Custom pricing · starting from $150 USD",
 * "Starting from $15 /month", a fixed "$35 /month", or "Quoted per project".
 * Colours follow the surrounding band.
 */
export function PriceTag({
  price,
  size = "md",
  alignRight = false,
}: {
  price: Price;
  size?: "md" | "lg";
  /** Right-aligned from the sm breakpoint up (the add-ons list). */
  alignRight?: boolean;
}) {
  if (price.type === "quote") {
    return (
      <p
        className={`${size === "lg" ? "text-2xl font-semibold tracking-tight" : "text-lg font-semibold"}${alignRight ? " sm:text-right" : ""}`}
      >
        Quoted per project
      </p>
    );
  }

  return (
    <div className={alignRight ? "sm:text-right" : undefined}>
      {price.type === "custom" ? (
        <p className="muted mb-1.5 text-sm font-semibold">Custom pricing &middot; starting from</p>
      ) : startsAt(price) ? (
        <p className="muted mb-1.5 text-sm font-semibold">Starting from</p>
      ) : null}
      <p className={`flex flex-wrap items-baseline gap-x-1.5${alignRight ? " sm:justify-end" : ""}`}>
        <span
          className={
            size === "lg"
              ? "text-[2.125rem] font-semibold leading-none tracking-[-0.04em]"
              : "text-2xl font-semibold tracking-tight"
          }
        >
          {formatAmount(price)}
        </span>
        <span className="muted text-sm font-semibold">
          {price.type === "monthly" ? "/month" : pricing.currency}
        </span>
      </p>
    </div>
  );
}
