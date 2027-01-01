import {
  data,
  redirect,
  useLoaderData,
  useActionData,
  useOutletContext
} from "react-router"
import type {
  ActionFunctionArgs,
  MetaFunction,
  LoaderFunctionArgs
} from "react-router"
import { useTranslation } from "react-i18next"

import { isUrlValid } from "~/utils/helpers"
import { unclaimedLink, globalToast } from "~/services/cookies.server"
import { GoogleLogin } from "~/components/shared"
import { Home } from "~/components"
import { createLinkWithoutAuth } from "~/server/services/link.server"
import { getHomeStats } from "~/server/services/stats.server"

export const handle = {
  i18n: ["home", "meta", "message"]
}

export const meta: MetaFunction = () => {
  const { t } = useTranslation("meta")

  return [
    { title: t("meta-home-title") },
    { name: "description", content: t("meta-home-desc") }
  ]
}

export const action = async ({ request }: ActionFunctionArgs) => {
  const headers = new Headers()
  const formData = await request.formData()
  const link = String(formData.get("link") ?? "").trim()
  const intent = String(formData.get("intent"))

  if (intent === "create") {
    if (!link) {
      return data({ error: "Link is required!", link }, { status: 400 })
    }

    if (!isUrlValid(link)) {
      return data({ error: "Link is not valid!", link }, { status: 400 })
    }

    try {
      const response = await createLinkWithoutAuth({ url: link })

      headers.append(
        "Set-Cookie",
        await globalToast.serialize({ content: response.message, type: "success" })
      )
      headers.append(
        "Set-Cookie",
        await unclaimedLink.serialize({
          id: response.data.linkId,
          path: response.data.path,
          url: response.data.url
        })
      )

      return redirect("/", { headers })
    } catch (err: any) {
      return data({ error: String(err.message), link }, { status: 400 })
    }
  }

  return redirect("/")
}

export async function loader({ request }: LoaderFunctionArgs) {
  const googleClientId = process.env.GOOGLE_CLIENT_ID
  const linkData = (await unclaimedLink.parse(request.headers.get("Cookie"))) || {}

  let stats = { totalUser: 0, totalLink: 0, totalClick: 0 }
  try {
    const response = await getHomeStats()
    stats = response.data
  } catch {}

  return { googleClientId, stats, linkData }
}

export default function Index() {
  const { googleClientId = "", stats, linkData } = useLoaderData<typeof loader>()
  const actionData = useActionData<typeof action>()
  const context = useOutletContext() as any

  return (
    <main className=" min-h-[calc(100vh-64px-60px)]">
      {!context?.isLoggedIn && (
        <GoogleLogin isPrompt googleClientId={googleClientId} />
      )}
      <Home.Hero actionData={actionData} linkData={linkData} />
      <Home.Features />
      <Home.TelegramExample />
      <Home.Statistic stats={stats} />
    </main>
  )
}
