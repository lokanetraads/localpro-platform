"use server"

import { supabaseAdmin } from "@/lib/supabaseAdmin"

export async function verifyPlatform(
  platformId: string,
  locationId: string
) {
  const { error } = await supabaseAdmin
    .from("location_platforms")
    .update({
      verification_status: "self_verified",
      verified_at: new Date().toISOString(),
    })
    .eq("id", platformId)
    .eq("location_id", locationId)

  if (error) {
    throw new Error(error.message)
  }
}
