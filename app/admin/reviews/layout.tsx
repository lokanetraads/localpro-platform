import { redirect } from "next/navigation"
import { headers } from "next/headers"
import { getSupabaseAdmin } from "@/lib/supabaseAdmin"

export default async function AdminReviewsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // 🔑 headers() IS ASYNC IN NEXT 16
  const headerStore = await headers()
  const userId = headerStore.get("x-user-id")

  if (!userId) {
    redirect("/login")
  }

  const supabaseAdmin = getSupabaseAdmin()

  const { data: admin } = await supabaseAdmin
    .from("admins")
    .select("id")
    .eq("user_id", userId)
    .maybeSingle()

  if (!admin) {
    redirect("/dashboard")
  }

  return <>{children}</>
}
