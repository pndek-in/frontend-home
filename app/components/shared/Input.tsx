import React from "react"
import { useTranslation } from "react-i18next"

import { Input as JLInput } from "~/components/ui/input"

interface CustomInputProps {
  className?: string
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void
  type?: string // Optional type prop
  variant?: "standalone" | "group" // Optional variant prop
  isError?: boolean // Optional isError prop
  prefix?: React.ReactNode
  [key: string]: any // Additional props
}

export default function Input({
  className = "",
  variant = "standalone",
  isError,
  type = "text", // Default type is text
  ...otherProps
}: CustomInputProps) {
  const { t } = useTranslation()

  // Flatten the edge that joins a sibling control (e.g. the Hero shorten
  // field sits flush against the submit button → "group" drops the right
  // radius). Tailwind utilities load after the JLDS bundle so they win on
  // equal specificity.
  return (
    <JLInput
      type={type}
      revealable={type === "password"}
      revealLabel={t("show-password", { ns: "common" })}
      invalid={isError}
      className={`min-w-0 ${
        variant === "group" ? "rounded-r-none" : ""
      } ${className}`}
      {...otherProps}
    />
  )
}
