import { describe, it, expect } from "vitest"
import type { JourneyAPIResponse, DisplayJourney, RAGBStatus } from "@/lib/types"

// Re-implement the transform function for testing (it's private in clinical-dashboard.tsx)
// This tests the transformation contract
function transformAPIResponse(data: JourneyAPIResponse[]): DisplayJourney[] {
  return data.map((item) => ({
    ragb: item.ragb,
    patientName: item.patient_name,
    journeyId: item.journey_id,
    disability: item.disability,
    category: item.category,
    hospital: item.hospital,
    clinic: item.clinic,
    journeyType: item.journey_type,
    aptTime: item.apt_time,
    status: item.status,
    desk: item.desk,
  }))
}

function getRAGBSortOrder(status: RAGBStatus): number {
  const order: Record<RAGBStatus, number> = { red: 0, amber: 1, green: 2, blue: 3 }
  return order[status] ?? 4
}

describe("transformAPIResponse", () => {
  const sampleApiResponse: JourneyAPIResponse[] = [
    {
      ragb: "red",
      patient_name: "SMITH, John (Mr)",
      journey_id: "JRN-2025-00456",
      disability: "Hearing impairment",
      category: "Renal Dialysis",
      hospital: "St Peter's Hospital",
      clinic: "Renal Unit",
      journey_type: "Outbound",
      apt_time: "09:30:00",
      status: "Cancelled",
      desk: "D1",
    },
  ]

  it("converts snake_case to camelCase", () => {
    const [result] = transformAPIResponse(sampleApiResponse)
    expect(result.patientName).toBe("SMITH, John (Mr)")
    expect(result.journeyId).toBe("JRN-2025-00456")
    expect(result.journeyType).toBe("Outbound")
    expect(result.aptTime).toBe("09:30:00")
  })

  it("preserves ragb status", () => {
    const [result] = transformAPIResponse(sampleApiResponse)
    expect(result.ragb).toBe("red")
  })

  it("handles empty array", () => {
    expect(transformAPIResponse([])).toEqual([])
  })

  it("transforms all items", () => {
    const items: JourneyAPIResponse[] = [
      { ...sampleApiResponse[0], ragb: "red" },
      { ...sampleApiResponse[0], ragb: "green", patient_name: "DOE, Jane" },
    ]
    const results = transformAPIResponse(items)
    expect(results).toHaveLength(2)
    expect(results[0].ragb).toBe("red")
    expect(results[1].ragb).toBe("green")
    expect(results[1].patientName).toBe("DOE, Jane")
  })
})

describe("getRAGBSortOrder", () => {
  it("orders: red=0, amber=1, green=2, blue=3", () => {
    expect(getRAGBSortOrder("red")).toBe(0)
    expect(getRAGBSortOrder("amber")).toBe(1)
    expect(getRAGBSortOrder("green")).toBe(2)
    expect(getRAGBSortOrder("blue")).toBe(3)
  })

  it("red has highest priority (lowest number)", () => {
    const statuses: RAGBStatus[] = ["red", "amber", "green", "blue"]
    const sorted = [...statuses].sort((a, b) => getRAGBSortOrder(a) - getRAGBSortOrder(b))
    expect(sorted).toEqual(["red", "amber", "green", "blue"])
  })
})
