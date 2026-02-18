import { calculateTrustScore } from "@/lib/trust/calculateTrustScore"
import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { Resend } from "resend"
import twilio from "twilio"

/* ---------------- SUPABASE ADMIN ---------------- */
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

/* ---------------- RESEND ---------------- */
const resend = new Resend(process.env.RESEND_API_KEY!)

/* ---------------- TWILIO ---------------- */
const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID!,
  process.env.TWILIO_AUTH_TOKEN!
)

export async function POST(req: Request) {
  try {
    const formData = await req.formData()

    const location_id = formData.get("location_id") as string
    const customer_name = formData.get("customer_name") as string
    const rating = Number(formData.get("rating"))
    const comment = formData.get("comment") as string

    if (!location_id || !customer_name || !rating || !comment) {
      return NextResponse.json(
        { error: "Missing fields" },
        { status: 400 }
      )
    }

    /* ---------- Insert review ---------- */
    const { error: insertError } = await supabaseAdmin
      .from("reviews")
      .insert({
        location_id,
        customer_name,
        rating,
        comment,
        status: "published",
      })

    if (insertError) {
      console.error("Review insert error:", insertError)
      return NextResponse.json(
        { error: "Review insert failed" },
        { status: 500 }
      )
    }


    /* ---------- AUTO TRUST RECALCULATION ---------- */
try {
  calculateTrustScore(location_id)
  console.log("🔁 Trust score recalculation triggered")
} catch (err) {
  console.error("❌ Trust recalculation failed:", err)
}

    /* =================================================
       LOW RATING ALERTS (EMAIL + WHATSAPP)
       ================================================= */
    if (rating <= 2) {
      console.log("LOW RATING DETECTED:", rating)

      const { data: location } = await supabaseAdmin
        .from("locations")
        .select("business_name, owner_id")
        .eq("id", location_id)
        .single()

      if (!location?.owner_id) {
        console.error("❌ No owner_id found for location")
      } else {
        /* ✅ CORRECT AUTH USER FETCH (v2) */
        const { data, error } =
          await supabaseAdmin.auth.admin.getUserById(
            location.owner_id
          )

        if (error) {
          console.error("❌ Failed to fetch auth user:", error)
        } else {
          const authUser = data.user

          const ownerEmail = authUser?.email || null
          const ownerPhone = authUser?.phone || null

          console.log("OWNER CONTACT:", {
            ownerEmail,
            ownerPhone,
          })

          /* ---------- EMAIL ALERT ---------- */
          if (ownerEmail) {
            await resend.emails.send({
              from: process.env.FROM_EMAIL!,
              to: ownerEmail,
              subject: "⚠️ Low rating alert",
              html: `
                <p>You received a <strong>${rating}⭐</strong> review for
                <strong>${location.business_name}</strong>.</p>

                <p><strong>${customer_name}</strong> wrote:</p>
                <blockquote>${comment}</blockquote>

                <p>Reply quickly to protect your reputation.</p>
              `,
            })

            console.log("✅ Email alert sent")
          } else {
            console.error("❌ Owner email missing in auth.users")
          }

          /* ---------- WHATSAPP ALERT ---------- */
          if (ownerPhone) {
            await twilioClient.messages.create({
              from: process.env.TWILIO_WHATSAPP_FROM!,
              to: `whatsapp:${ownerPhone}`,
              body: `⚠️ Low rating alert (${rating}⭐)

${customer_name} wrote:
"${comment}"

Reply quickly to protect your reputation.`,
            })

            console.log("✅ WhatsApp alert sent")
          } else {
            console.error("❌ Owner phone missing in auth.users")
          }
        }
      }
    }

    /* ---------- Redirect back ---------- */
    return NextResponse.redirect(
      new URL(`/biz/${location_id}`, req.url)
    )
  } catch (e) {
    console.error("Review API error:", e)
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    )
  }
}
