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
          background: "#0b0c0f",
          color: "#f3f3f0",
          fontFamily: "system-ui, sans-serif",
          padding: "2rem",
        }}
      >
        <div style={{ maxWidth: "28rem" }}>
          <h1 style={{ fontWeight: 400, fontSize: "2rem", margin: "0 0 1rem" }}>
            Something went wrong.
          </h1>
          <p style={{ color: "#a4a9b2", lineHeight: 1.6, margin: "0 0 2rem" }}>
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
              background: "#f3f3f0",
              color: "#0b0c0f",
              fontSize: "0.875rem",
              fontWeight: 500,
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
