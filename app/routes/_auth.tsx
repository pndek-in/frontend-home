import { redirect } from "react-router"
import type { ActionFunctionArgs } from "react-router"
import { Outlet } from "react-router"
import { useTranslation } from "react-i18next"
import { useLoaderData, useLocation } from "react-router"

import { userState } from "~/services/cookies.server"
import { GoogleLogin, Divider } from "~/components/shared"
import { Card } from "~/components/ui/card"

export const handle = {
  i18n: ["auth"]
}

export async function loader({ request }: ActionFunctionArgs) {
  const user = await userState.parse(request.headers.get("Cookie")) || {}
  if (user.token) {
    return redirect("/dashboard")
  }
  const googleClientId = process.env.GOOGLE_CLIENT_ID

  return { googleClientId }
}

export default function Index() {
  const { googleClientId = "" } = useLoaderData<typeof loader>()
  const { t } = useTranslation("auth")
  const { pathname } = useLocation()

  return (
    <main className=" min-h-[calc(100vh-64px-60px)] flex items-center p-4">
      <Card
        elevation="floating"
        className="mx-auto w-full p-4 sm:w-[640px] sm:p-16"
      >
        <Outlet />
        {pathname !== "/register" ? (
          <Divider text={t("or-continue-with")} className="my-4" />
        ) : null}
        <div className=" flex justify-center">
          <GoogleLogin isButton googleClientId={googleClientId} />
        </div>
      </Card>
    </main>
  )
}