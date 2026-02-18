import { ReactNode } from "react"

interface BadgeProps {
  children: ReactNode
  variant?: "success" | "warning" | "danger" | "info"
}

export default function Badge({
  children,
  variant = "info",
}: BadgeProps) {
  const base =
    "px-3 py-1 rounded-full text-xs font-medium"

  const variants: Record<string, string> = {
    success: "bg-green-100 text-green-700",
    warning: "bg-yellow-100 text-yellow-700",
    danger: "bg-red-100 text-red-700",
    info: "bg-blue-100 text-blue-700",
  }

  return (
    <span className={`${base} ${variants[variant]}`}>
      {children}
    </span>
  )
}
