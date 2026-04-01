import { describe, it, expect, vi, beforeEach } from "vitest"
import { GET } from "@/app/api/v1/journeys/route"
import { NextRequest } from "next/server"
import type { JourneyAPIResponse } from "@/lib/types"

const MOCK_JOURNEYS: JourneyAPIResponse[] = [
  {
    ragb: "red",
    patient_name: "Margaret Thompson",
    journey_id: "J-90012",
    disability: "cancer patient",
    category: "Urgent",
    hospital: "Royal Infirmary Edinburgh",
    clinic: "Oncology",
    journey_type: "Outbound",
    apt_time: "2026-04-02T09:00:00",
    status: "Confirmed",
    desk: "Desk A",
  },
  {
    ragb: "amber",
    patient_name: "Emily Watson",
    journey_id: "J-90014",
    disability: "mobility impaired",
    category: "Routine",
    hospital: "St John's Hospital",
    clinic: "Physiotherapy",
    journey_type: "Outbound",
    apt_time: "2026-04-02T10:15:00",
    status: "Confirmed",
    desk: "Desk A",
  },
  {
    ragb: "green",
    patient_name: "Susan Campbell",
    journey_id: "J-90016",
    disability: "",
    category: "Routine",
    hospital: "Royal Infirmary Edinburgh",
    clinic: "Cardiology",
    journey_type: "Outbound",
    apt_time: "2026-04-02T13:45:00",
    status: "Confirmed",
    desk: "Desk A",
  },
  {
    ragb: "blue",
    patient_name: "William Fraser",
    journey_id: "J-90019",
    disability: "wheelchair user",
    category: "Routine",
    hospital: "Royal Infirmary Edinburgh",
    clinic: "",
    journey_type: "Outbound",
    apt_time: "2026-04-02T16:00:00",
    status: "Unallocated",
    desk: "Desk C",
  },
]

function makeRequest(date?: string): NextRequest {
  const url = date
    ? `http://localhost:3000/api/v1/journeys?date=${date}`
    : "http://localhost:3000/api/v1/journeys"
  return new NextRequest(url)
}

function mockFetchSuccess(data: JourneyAPIResponse[] = MOCK_JOURNEYS) {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(
      new Response(JSON.stringify(data), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    ),
  )
}

function mockFetchError(status: number, body: string) {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(
      new Response(body, { status, headers: { "Content-Type": "text/plain" } }),
    ),
  )
}

function mockFetchNetworkError() {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockRejectedValue(new Error("Connection refused")),
  )
}

beforeEach(() => {
  vi.restoreAllMocks()
})

describe("GET /api/v1/journeys", () => {
  it("returns 200 with JSON array", async () => {
    mockFetchSuccess()
    const response = await GET(makeRequest("2026-04-02"))
    expect(response.status).toBe(200)

    const data: JourneyAPIResponse[] = await response.json()
    expect(Array.isArray(data)).toBe(true)
  })

  it("returns correct number of journey records", async () => {
    mockFetchSuccess()
    const response = await GET(makeRequest("2026-04-02"))
    const data: JourneyAPIResponse[] = await response.json()
    expect(data).toHaveLength(MOCK_JOURNEYS.length)
  })

  it("each record has all required fields", async () => {
    mockFetchSuccess()
    const response = await GET(makeRequest("2026-04-02"))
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
    mockFetchSuccess()
    const response = await GET(makeRequest("2026-04-02"))
    const data: JourneyAPIResponse[] = await response.json()
    const validStatuses = new Set(["red", "amber", "green", "blue"])

    for (const record of data) {
      expect(validStatuses.has(record.ragb)).toBe(true)
    }
  })

  it("contains expected RAG(B) distribution", async () => {
    mockFetchSuccess()
    const response = await GET(makeRequest("2026-04-02"))
    const data: JourneyAPIResponse[] = await response.json()

    const counts = data.reduce(
      (acc, r) => {
        acc[r.ragb] = (acc[r.ragb] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    expect(counts.red).toBe(1)
    expect(counts.amber).toBe(1)
    expect(counts.green).toBe(1)
    expect(counts.blue).toBe(1)
  })

  it("all journey_ids are unique", async () => {
    mockFetchSuccess()
    const response = await GET(makeRequest("2026-04-02"))
    const data: JourneyAPIResponse[] = await response.json()
    const ids = data.map((r) => r.journey_id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it("returns 502 when backend is unreachable", async () => {
    mockFetchNetworkError()
    const response = await GET(makeRequest("2026-04-02"))
    expect(response.status).toBe(502)

    const body = await response.json()
    expect(body.message).toContain("Backend unavailable")
  })

  it("proxies backend error status", async () => {
    mockFetchError(400, '{"message":"incorrect datetime value"}')
    const response = await GET(makeRequest("invalid"))
    expect(response.status).toBe(400)
  })

  it("works without date parameter", async () => {
    mockFetchSuccess()
    const response = await GET(makeRequest())
    expect(response.status).toBe(200)
    const data = await response.json()
    expect(data).toHaveLength(MOCK_JOURNEYS.length)
  })
})
