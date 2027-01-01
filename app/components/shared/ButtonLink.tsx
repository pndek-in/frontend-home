import type { LinkProps } from "react-router"
import { Link } from "react-router"

import type { ButtonProps } from "~/components/ui/button"

type ButtonLinkProps = LinkProps & {
  variant?: ButtonProps["variant"]
  isBlock?: boolean
}

/** A link that looks like a Button. A <button> inside an <a> is invalid HTML. */
export default function ButtonLink({
  variant = "primary",
  isBlock,
  className = "",
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={`jl-btn jl-btn--${variant} jl-btn--md ${
        isBlock ? "jl-btn--block" : ""
      } ${className}`}
      {...props}
    >
      <span>{children}</span>
    </Link>
  )
}
