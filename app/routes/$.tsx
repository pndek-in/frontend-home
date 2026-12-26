// Unmatched URLs need a route so the root middleware (i18n) still runs before
// the error page renders.
export const loader = () => {
  throw new Response(null, { status: 404, statusText: "Not Found" })
}

export default function NotFound() {
  return null
}
