import { supabase } from "@/lib/supabase"

export async function POST(req: Request) {
  const { location_id, type } = await req.json()

  if (!location_id || !type) {
    return new Response("Invalid payload", { status: 400 })
  }

  await supabase.from("analytics").insert({
    location_id,
    event_type: type,
  })

  return new Response("OK", { status: 200 })
}
