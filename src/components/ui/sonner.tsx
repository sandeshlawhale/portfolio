"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  // The site's themes are "day" and "night"; Sonner only knows light and dark
  const { resolvedTheme } = useTheme()

  return (
    <Sonner
      theme={resolvedTheme === "day" ? "light" : "dark"}
      className="toaster group"
      style={
        {
          "--normal-bg": "var(--surface)",
          "--normal-text": "var(--ink)",
          "--normal-border": "var(--line-2)",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
