import type { Config } from "@react-router/dev/config"

export default {
  // The app runs over http behind a TLS-terminating tunnel, so the https
  // `Origin` browsers send never equals the request URL's origin. Without this
  // list React Router rejects every form submission with a 400.
  allowedActionOrigins: ["pndek.in", "*.pndek.in"]
} satisfies Config
