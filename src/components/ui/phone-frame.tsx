import type { ReactNode } from "react";

/** A simple phone outline around a mobile screenshot (780 × 1460). */
export function PhoneFrame({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-[1.6rem] border-[5px] border-navy bg-navy ${className}`}>
      <div className="relative aspect-[780/1460] overflow-hidden rounded-[1.25rem] bg-mist">{children}</div>
    </div>
  );
}
