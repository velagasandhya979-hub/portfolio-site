import { formatPrice, hasPrice, pricing, type Package } from "@/lib/pricing";

/** "From $100 USD", or "Custom quote". Colours follow the surrounding band. */
export function PriceTag({ item, size = "md" }: { item: Package; size?: "md" | "lg" }) {
  if (!hasPrice(item)) {
    return (
      <p className={size === "lg" ? "text-2xl font-extrabold tracking-tight" : "text-lg font-extrabold"}>
        Custom quote
      </p>
    );
  }

  return (
    <p className="flex items-baseline gap-1.5">
      <span className="text-sm font-semibold muted">From</span>
      <span
        className={
          size === "lg"
            ? "text-[2.5rem] font-extrabold leading-none tracking-[-0.04em]"
            : "text-2xl font-extrabold tracking-tight"
        }
      >
        {formatPrice(item)}
      </span>
      <span className="text-sm font-semibold muted">{pricing.currency}</span>
    </p>
  );
}
