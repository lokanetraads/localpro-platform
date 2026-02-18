import { ReactNode } from "react"

interface AlertProps {
  title: string
  children: ReactNode
  variant?: "warning" | "danger" | "success"
}

export default function Alert({
  title,
  children,
  variant = "warning",
}: AlertProps) {
  const variants: Record<string, string> = {
    warning: "bg-orange-50 border-orange-300 text-orange-700",
    danger: "bg-red-50 border-red-300 text-red-700",
    success: "bg-green-50 border-green-300 text-green-700",
  }

  return (
    <div
      className={`border rounded-xl p-4 ${variants[variant]}`}
    >
      <p className="font-semibold">{title}</p>
      <div className="text-sm mt-1">{children}</div>
    </div>
  )
}
