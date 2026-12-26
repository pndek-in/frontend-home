import { createCookie } from "react-router"

const defaultOptions = {
  path: "/",
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production"
} as const

// Holding this cookie is what allows claiming the link, so it must be signed
export const unclaimedLink = createCookie("link", {
  ...defaultOptions,
  secrets: [process.env.JWT_SECRET!]
})
// Not signed: only trust `token`, by passing it to `authenticate`
export const userState = createCookie("user", defaultOptions)
export const globalToast = createCookie("toast", {
  ...defaultOptions,
  maxAge: 1
})
export const visitorCookie = createCookie("visitor", defaultOptions)