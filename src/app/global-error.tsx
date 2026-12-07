"use client";

/**
 * Last-resort fallback if the root layout itself fails. It replaces the whole
 * document, so it carries its own minimal styles rather than relying on the
 * site's CSS.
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
          background: "#FFD828",
          color: "#14110F",
          fontFamily: "system-ui, sans-serif",
          padding: "2rem",
        }}
      >
        <div style={{ maxWidth: "28rem" }}>
          <h1 style={{ fontWeight: 800, fontSize: "2.25rem", margin: "0 0 1rem" }}>
            Something went wrong.
          </h1>
          <p style={{ color: "#14110F", lineHeight: 1.6, margin: "0 0 2rem" }}>
            The site hit an unexpected error. Please try again.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            style={{
              height: "3rem",
              padding: "0 1.75rem",
              borderRadius: "999px",
              border: 0,
              background: "#14110F",
              color: "#FFFAF0",
              fontSize: "0.875rem",
              fontWeight: 600,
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
