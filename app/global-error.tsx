"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#F7E9D7",
          color: "#3B2A24",
          fontFamily: "system-ui, sans-serif",
          textAlign: "center",
          padding: "2rem",
        }}
      >
        <div>
          <p style={{ fontSize: "3rem", margin: 0, color: "#C96A43" }}>Oops</p>
          <h1 style={{ fontFamily: "Georgia, serif" }}>
            Something went badly wrong
          </h1>
          <p style={{ color: "#6B5147" }}>
            Please refresh the page or try again in a moment.
          </p>
          {error.digest ? (
            <p style={{ color: "#6B5147", fontSize: "0.75rem" }}>
              Reference: {error.digest}
            </p>
          ) : null}
          <button
            onClick={reset}
            style={{
              marginTop: "1.5rem",
              background: "#E8B33B",
              color: "#3B2A24",
              border: 0,
              borderRadius: "999px",
              padding: "0.75rem 1.5rem",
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
