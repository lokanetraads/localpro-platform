export function getTrustLevel(score: number) {
  if (score >= 80) return "Excellent"
  if (score >= 60) return "Trusted"
  if (score >= 40) return "Needs Attention"
  if (score >= 20) return "At Risk"
  return "Critical"
}
