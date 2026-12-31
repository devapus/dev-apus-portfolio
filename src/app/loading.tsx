export default function Loading() {
  return (
    <main className="wrap" style={{ paddingTop: "var(--space-16)" }} aria-busy="true" aria-label="Loading">
      <div className="skeleton" style={{ width: 220, height: 14 }} />
      <div className="skeleton" style={{ width: "min(720px, 90%)", height: 52, marginTop: 20 }} />
      <div className="skeleton" style={{ width: "min(560px, 80%)", height: 52, marginTop: 12 }} />
      <div className="skeleton" style={{ width: "min(640px, 85%)", height: 20, marginTop: 24 }} />
      <div className="skeleton" style={{ width: "min(600px, 75%)", height: 20, marginTop: 10 }} />
      <div style={{ display: "flex", gap: 12, marginTop: 32 }}>
        <div className="skeleton" style={{ width: 190, height: 46 }} />
        <div className="skeleton" style={{ width: 190, height: 46 }} />
      </div>
    </main>
  );
}
