"use client";

/**
 * Last-resort fallback if the root layout itself fails. It replaces the whole
 * document, so it carries its own minimal styles rather than relying on the
 * site's CSS. Palette colours only.
 */
export default function GlobalError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#E3D9C8",
          color: "#1C1A17",
          fontFamily: "system-ui, sans-serif",
          padding: "2rem",
        }}
      >
        <div style={{ maxWidth: "28rem" }}>
          <h1 style={{ fontWeight: 600, fontSize: "2.25rem", letterSpacing: "-0.03em", margin: "0 0 1rem" }}>
            Something went wrong.
          </h1>
          <p style={{ color: "#5A5248", lineHeight: 1.6, margin: "0 0 2rem" }}>
            The site hit an unexpected error. Please try again.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            style={{
              height: "3rem",
              padding: "0 1.5rem",
              borderRadius: "0.5rem",
              border: 0,
              background: "#FF5024",
              color: "#1C1A17",
              fontSize: "0.95rem",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
