import { redirect } from "react-router"

export const loader = () => {
  return redirect("/dashboard/links?status=active")
}