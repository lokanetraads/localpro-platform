type UpgradeTriggerInput = {
  plan: string
  usage?: number
  limit?: number | null
  socialScore?: number | null
}

type UpgradeReason =
  | "HARD_LIMIT"
  | "NEAR_LIMIT"
  | "LOW_PERFORMANCE"
  | "SCHEDULING_LOCKED"
  | null

export function shouldTriggerUpgrade(
  input: UpgradeTriggerInput
): boolean {
  return getUpgradeReason(input) !== null
}

export function getUpgradeReason(
  input: UpgradeTriggerInput
): UpgradeReason {
  const { plan, usage, limit, socialScore } = input

  if (plan !== "free") return null

  /* HARD LIMIT */
  if (limit !== null && usage !== undefined) {
    if (usage >= limit) {
      return "HARD_LIMIT"
    }

    if (usage >= limit - 1) {
      return "NEAR_LIMIT"
    }
  }

  /* LOW PERFORMANCE */
  if (socialScore !== undefined && socialScore !== null) {
    if (socialScore < 45) {
      return "LOW_PERFORMANCE"
    }
  }

  return null
}
