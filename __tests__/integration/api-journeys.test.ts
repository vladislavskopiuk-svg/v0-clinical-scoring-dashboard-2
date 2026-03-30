import { describe, it, expect } from "vitest"
import { GET } from "@/app/api/v1/journeys/route"
import { NextRequest } from "next/server"
import type { JourneyAPIResponse } from "@/lib/types"

function makeRequest(date?: string): NextRequest {
  const url = date
    ? `http://localhost:3000/api/v1/journeys?date=${date}`
    : "http://localhost:3000/api/v1/journeys"
  return new NextRequest(url)
}

describe("GET /api/v1/journeys", () => {
  it("returns 200 with JSON array", async () => {
    const response = await GET(makeRequest("2025-02-10"))
    expect(response.status).toBe(200)

    const data: JourneyAPIResponse[] = await response.json()
    expect(Array.isArray(data)).toBe(true)
  })

  it("returns 12 mock journey records", async () => {
    const response = await GET(makeRequest("2025-02-10"))
    const data: JourneyAPIResponse[] = await response.json()
    expect(data).toHaveLength(12)
  })

  it("each record has all required fields", async () => {
    const response = await GET(makeRequest())
    const data: JourneyAPIResponse[] = await response.json()

    const requiredFields: (keyof JourneyAPIResponse)[] = [
      "ragb",
      "patient_name",
      "journey_id",
      "disability",
      "category",
      "hospital",
      "clinic",
      "journey_type",
      "apt_time",
      "status",
      "desk",
    ]

    for (const record of data) {
      for (const field of requiredFields) {
        expect(record).toHaveProperty(field)
      }
    }
  })

  it("ragb values are valid statuses", async () => {
    const response = await GET(makeRequest())
    const data: JourneyAPIResponse[] = await response.json()
    const validStatuses = new Set(["red", "amber", "green", "blue"])

    for (const record of data) {
      expect(validStatuses.has(record.ragb)).toBe(true)
    }
  })

  it("contains expected RAG(B) distribution", async () => {
    const response = await GET(makeRequest())
    const data: JourneyAPIResponse[] = await response.json()

    const counts = data.reduce(
      (acc, r) => {
        acc[r.ragb] = (acc[r.ragb] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    expect(counts.red).toBe(5)
    expect(counts.amber).toBe(3)
    expect(counts.green).toBe(2)
    expect(counts.blue).toBe(2)
  })

  it("all journey_ids are unique", async () => {
    const response = await GET(makeRequest())
    const data: JourneyAPIResponse[] = await response.json()
    const ids = data.map((r) => r.journey_id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it("apt_time values are in HH:MM:SS format", async () => {
    const response = await GET(makeRequest())
    const data: JourneyAPIResponse[] = await response.json()
    const timePattern = /^\d{2}:\d{2}:\d{2}$/

    for (const record of data) {
      expect(record.apt_time).toMatch(timePattern)
    }
  })

  it("works without date parameter", async () => {
    const response = await GET(makeRequest())
    expect(response.status).toBe(200)
    const data = await response.json()
    expect(data).toHaveLength(12)
  })
})
