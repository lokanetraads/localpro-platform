import { NextResponse } from "next/server"
import { generateActions } from "@/lib/trust/generateActions"

export async function POST(req: Request) {
  const { locationId } = await req.json()

  if (!locationId) {
    return NextResponse.json({ error: "Missing locationId" }, { status: 400 })
  }

  const result = await generateActions(locationId)
  return NextResponse.json(result)
}
