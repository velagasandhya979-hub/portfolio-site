import { formatAmount, pricing, type Price } from "@/lib/pricing";

/**
 * "$180–$900 USD", "$15–$30 /month", "Custom pricing · typical range
 * $150–$250+" or "Quoted per project". Colours follow the surrounding band.
 */
export function PriceTag({ price, size = "md" }: { price: Price; size?: "md" | "lg" }) {
  if (price.type === "quote") {
    return (
      <p className={size === "lg" ? "text-2xl font-semibold tracking-tight" : "text-lg font-semibold"}>
        Quoted per project
      </p>
    );
  }

  return (
    <div>
      {price.type === "custom" ? (
        <p className="muted mb-1.5 text-sm font-semibold">Custom pricing &middot; typical range</p>
      ) : null}
      <p className="flex flex-wrap items-baseline gap-x-1.5">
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
