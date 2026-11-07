"use client";

import { useId } from "react";

type LogoProps = {
  className?: string;
  /** Monochrome rendering for places that shouldn't carry the chrome gradient. */
  tone?: "chrome" | "light" | "dark";
  title?: string;
};

/**
 * Provisional identity mark: an orbital ring around an abstract "A".
 * Deliberately no wordmark inside the symbol — replace the artwork here
 * when the final logo vector lands.
 */
export function Logo({ className, tone = "chrome", title }: LogoProps) {
  const gradientId = useId();

  const stroke =
    tone === "chrome" ? `url(#${gradientId})` : tone === "light" ? "#F3F3F0" : "#0B0C0F";

  return (
    <svg
      viewBox="0 0 48 48"
      role={title ? "img" : "presentation"}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={className}
      fill="none"
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="6"
          y1="4"
          x2="42"
          y2="44"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#F3F3F0" />
          <stop offset="0.32" stopColor="#C5C8CE" />
          <stop offset="0.52" stopColor="#5F6672" />
          <stop offset="0.68" stopColor="#9AAFC0" />
          <stop offset="1" stopColor="#C5C8CE" />
        </linearGradient>
      </defs>

      <circle
        cx="24"
        cy="24"
        r="19.5"
        stroke={stroke}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="58 34"
        opacity="0.75"
        transform="rotate(-38 24 24)"
      />
      <path
        d="M15.5 32.5 24 14.5l8.5 18"
        stroke={stroke}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.4 26.2h7.2"
        stroke={stroke}
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.9"
      />
    </svg>
  );
}
