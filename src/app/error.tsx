"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="wrap" style={{ paddingTop: "var(--space-16)", paddingBottom: "var(--space-16)" }}>
      <div className="state-box">
        <h3>Something went wrong loading this page</h3>
        <p>The portfolio data could not be loaded. Try again, or reach Praise directly at folorunsopraise580@gmail.com.</p>
        <button type="button" className="btn btn-primary btn-sm" style={{ marginTop: "var(--space-5)" }} onClick={reset}>
          Try again
        </button>
      </div>
    </main>
  );
}
