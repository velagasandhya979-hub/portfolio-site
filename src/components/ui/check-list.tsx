/** A tick in the band's pixel colour (ember on paper, sand and ink; ink on ember). */
export function Check({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={`size-4 shrink-0 accent ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 8.5l3.2 3.2L13 4.8" />
    </svg>
  );
}

/** A plain list with ticks. `className` replaces the default stacked layout. */
export function CheckList({
  items,
  className = "flex flex-col gap-3",
  itemClassName = "text-[0.95rem]",
}: {
  items: readonly string[];
  className?: string;
  itemClassName?: string;
}) {
  return (
    <ul className={className}>
      {items.map((item) => (
        <li key={item} className={`flex gap-2.5 leading-snug ${itemClassName}`}>
          <Check className="mt-[0.2rem]" />
          {item}
        </li>
      ))}
    </ul>
  );
}
