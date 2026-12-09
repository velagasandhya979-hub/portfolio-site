"use client";

import type { ReactNode } from "react";
import { buttonClasses, type ButtonVariant } from "@/components/ui/button-link";

export const ASSISTANT_OPEN_EVENT = "assistant:open";

/** A button anywhere on the page that opens the site assistant. */
export function AssistantTrigger({
  children,
  variant = "primary",
  className = "",
  question,
}: {
  children: ReactNode;
  variant?: ButtonVariant;
  className?: string;
  /** Optional question to ask straight away. */
  question?: string;
}) {
  return (
    <button
      type="button"
      data-requires-js
      className={buttonClasses(variant, className)}
      onClick={() =>
        window.dispatchEvent(new CustomEvent(ASSISTANT_OPEN_EVENT, { detail: { question } }))
      }
    >
      {children}
    </button>
  );
}
