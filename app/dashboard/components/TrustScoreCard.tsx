"use client"

type Breakdown = {
  rating?: number
  volume?: number
  replies?: number
  drift_penalty?: number
  platform_bonus?: number
}

export default function TrustScoreCard({
  score,
  breakdown,
  calculatedAt,
}: {
  score: number
  breakdown: Breakdown
  calculatedAt?: string
}) {
  return (
    <section
      style={{
        marginTop: 40,
        padding: 20,
        borderRadius: 12,
        background: "#ffffff",
        boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
      }}
    >
      <h2>🔐 Trust Score</h2>

      <div style={{ fontSize: 36, fontWeight: 700 }}>
        {score} <span style={{ fontSize: 18 }}>/ 100</span>
      </div>

      <p style={{ color: "#6b7280", marginTop: 4 }}>
        Last updated{" "}
        {calculatedAt
          ? new Date(calculatedAt).toLocaleString()
          : "recently"}
      </p>

      <div style={{ marginTop: 20 }}>
        <Row label="⭐ Rating quality" value={breakdown.rating} positive />
        <Row label="📝 Review volume" value={breakdown.volume} positive />
        <Row label="💬 Owner replies" value={breakdown.replies} positive />
        <Row
          label="⚠ Listing drift penalty"
          value={breakdown.drift_penalty}
          negative
        />
        <Row
          label="🔗 Platform verification bonus"
          value={breakdown.platform_bonus}
          positive
        />
      </div>
    </section>
  )
}

function Row({
  label,
  value,
  positive,
  negative,
}: {
  label: string
  value?: number
  positive?: boolean
  negative?: boolean
}) {
  if (!value) return null

  const color = negative ? "#dc2626" : "#16a34a"
  const sign = negative ? "-" : "+"

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        marginBottom: 8,
        fontSize: 15,
      }}
    >
      <span>{label}</span>
      <strong style={{ color }}>
        {sign}
        {Math.abs(value)}
      </strong>
    </div>
  )
}
