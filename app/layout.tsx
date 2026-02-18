"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { useRouter } from "next/navigation"
import { UpgradeProvider } from "@/context/UpgradeContext"
import "./globals.css"

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [loggedIn, setLoggedIn] = useState(false)
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setLoggedIn(!!data.user)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_e, session) => {
      setLoggedIn(!!session?.user)
    })

    return () => subscription.unsubscribe()
  }, [])

  const logout = async () => {
    await supabase.auth.signOut()
    router.push("/login")
    router.refresh()
  }

  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "Arial", background: "#f8fafc" }}>
        <UpgradeProvider>
          {/* Navbar */}
          <nav
            style={{
              background: "#0f172a",
              padding: "12px 20px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              position: "sticky",
              top: 0,
              zIndex: 1000,
            }}
          >
            <Link
              href="/"
              style={{
                color: "#fff",
                fontWeight: "bold",
                textDecoration: "none",
              }}
            >
              🚀 Lokanetra LocalPro
            </Link>

            <div style={{ display: "flex", gap: "14px", alignItems: "center" }}>
              <Link href="/search" style={{ color: "#fff" }}>
                Explore
              </Link>

              {loggedIn ? (
                <button
                  onClick={logout}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "#fff",
                    cursor: "pointer",
                    fontSize: "14px",
                  }}
                >
                  Logout
                </button>
              ) : (
                <Link href="/login" style={{ color: "#fff" }}>
                  Login
                </Link>
              )}
            </div>
          </nav>

          {children}
        </UpgradeProvider>
      </body>
    </html>
  )
}
