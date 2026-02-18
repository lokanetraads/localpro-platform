import { NextResponse } from "next/server"
import { calculateTrustScore } from "@/lib/trust/calculateTrustScore"

export async function POST(req: Request) {
  const { locationId } = await req.json()

  if (!locationId) {
    return NextResponse.json({ error: "Missing locationId" }, { status: 400 })
  }

  const result = await calculateTrustScore(locationId)

  return NextResponse.json(result)
}
