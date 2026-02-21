import type { RAGStatus, JourneyRecord, ScoredJourney } from "./types"
import scoringRules from "./scoring-rules.json"

function matchesCategory(journeyCategory: string, ruleCategories: string[]): boolean {
  const normalized = journeyCategory.toLowerCase().trim()
  return ruleCategories.some(
    (cat) => normalized.includes(cat.toLowerCase()) || cat.toLowerCase().includes(normalized)
  )
}

export function computeRAGStatus(record: JourneyRecord): { status: RAGStatus; reason: string } {
  const category = record.JourneyDetails.Category
  const cancelReason = record.JourneyDetails.CancelReason

  // If category is empty/null, treat as Amber (unknown = caution)
  if (!category || category.trim() === "") {
    return {
      status: "amber",
      reason: "Unknown category (no category specified) - treating as caution",
    }
  }

  // Check if critical category
  if (matchesCategory(category, scoringRules.criticalCategories)) {
    return {
      status: "red",
      reason: `Prior cancellation of ${category} journey${cancelReason ? ` (${cancelReason})` : ""}`,
    }
  }

  // Check if amber category or has any cancellation
  if (matchesCategory(category, scoringRules.amberCategories) || cancelReason) {
    return {
      status: "amber",
      reason: `Prior cancellation of ${category} journey${cancelReason ? ` (${cancelReason})` : ""}`,
    }
  }

  // Default to green
  return {
    status: "green",
    reason: "No cancellation history",
  }
}

export function scoreJourneys(records: JourneyRecord[]): ScoredJourney[] {
  return records.map((record) => {
    const { status, reason } = computeRAGStatus(record)
    return {
      ...record,
      ragStatus: status,
      ragReason: reason,
    }
  })
}

export function getRAGSortOrder(status: RAGStatus): number {
  switch (status) {
    case "red":
      return 0
    case "amber":
      return 1
    case "green":
      return 2
    default:
      return 3
  }
}
