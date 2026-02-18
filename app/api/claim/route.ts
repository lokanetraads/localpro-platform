import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

export async function POST(req: Request) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  // 🔐 Get logged-in user from Authorization header
  const authHeader = req.headers.get("authorization")
  if (!authHeader) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }

  const token = authHeader.replace("Bearer ", "")
  const { data: userData, error: userError } =
    await supabase.auth.getUser(token)

  if (userError || !userData.user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }

  const user = userData.user

  // 📥 Read form data
  const formData = await req.formData()
  const location_id = formData.get("location_id") as string

  if (!location_id) {
    return NextResponse.json(
      { error: "Missing location_id" },
      { status: 400 }
    )
  }

  // 🛑 Check already claimed
  const { data: existing } = await supabase
    .from("locations")
    .select("claimed")
    .eq("id", location_id)
    .single()

  if (existing?.claimed) {
    return NextResponse.json(
      { error: "Business already claimed" },
      { status: 400 }
    )
  }

  // ✅ Claim business
  const { error } = await supabase
    .from("locations")
    .update({
      claimed: true,
      owner_email: user.email,
      owner_id: user.id,
    })
    .eq("id", location_id)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // 🔁 Redirect safely
  return NextResponse.redirect(
    `${process.env.NEXT_PUBLIC_SITE_URL}/dashboard/locations`,
    { status: 303 }
  )
}
