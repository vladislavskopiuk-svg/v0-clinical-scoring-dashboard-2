import { NextRequest, NextResponse } from "next/server"

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:8000"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const date = searchParams.get("date") || ""

  try {
    const backendResponse = await fetch(
      `${BACKEND_URL}/api/v1/journeys?date=${date}`,
      { cache: "no-store" }
    )

    if (!backendResponse.ok) {
      const body = await backendResponse.text()
      return NextResponse.json(
        { message: body },
        { status: backendResponse.status }
      )
    }

    const data = await backendResponse.json()
    return NextResponse.json(data)
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Backend unreachable"
    console.error("Backend proxy error:", message)
    return NextResponse.json(
      { message: `Backend unavailable: ${message}` },
      { status: 502 }
    )
  }
}
