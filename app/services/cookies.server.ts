import { createCookie } from "react-router"

const defaultOptions = {
  path: "/",
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production"
} as const

export const unclaimedLink = createCookie("link", defaultOptions)
export const userState = createCookie("user", defaultOptions)
export const globalToast = createCookie("toast", {
  ...defaultOptions,
  maxAge: 1
})
export const visitorCookie = createCookie("visitor", defaultOptions)