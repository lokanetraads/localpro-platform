import { NextResponse } from "next/server"
import { detectWarnings } from "@/lib/trust/detectWarnings"

export async function POST(req: Request) {
  const { locationId } = await req.json()

  if (!locationId) {
    return NextResponse.json({ error: "Missing locationId" }, { status: 400 })
  }

  const result = await detectWarnings(locationId)
  return NextResponse.json(result)
}
