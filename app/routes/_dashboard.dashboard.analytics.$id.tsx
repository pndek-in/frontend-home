import type {
  MetaFunction,
  LoaderFunctionArgs,
  ActionFunctionArgs
} from "react-router"
import { useEffect, useState } from "react"
import {
  data,
  useLoaderData,
  useActionData,
  useParams,
  ShouldRevalidateFunction
} from "react-router"
import { useTranslation } from "react-i18next"
import dayjs from "dayjs"

import { dateHelper } from "~/utils/helpers"
import { userState } from "~/services/cookies.server"
import { Dashboard } from "~/components"
import { ButtonLink } from "~/components/shared"
import PageHeader from "~/components/dashboard/PageHeader"
import { authenticate } from "~/server/auth/authenticate.server"
import { authorizeLink } from "~/server/auth/authorize-link.server"
import { getLinkStats } from "~/server/services/stats.server"

export { default as ErrorBoundary } from "~/components/dashboard/LoadError"

export const meta: MetaFunction = () => {
  const { t } = useTranslation("meta")

  return [{ title: t("meta-dashboard-analytics-title") }]
}

/** Someone else's link looks the same as one that does not exist */
const requireOwnLink = (linkId: number, userId: number) =>
  authorizeLink(linkId, userId).catch((err) => {
    if (err.status === 404 || err.status === 401) {
      throw data(null, { status: 404 })
    }
    throw err
  })

export async function loader({ request, params }: LoaderFunctionArgs) {
  const maxRange = 14
  const user = (await userState.parse(request.headers.get("Cookie"))) || {}
  const id = Number(params.id)
  const start = dayjs().subtract(maxRange, "day").toDate()
  const end = dayjs().toDate()

  const userData = await authenticate(user.token)
  await requireOwnLink(id, userData.userId)
  const { data: stats } = await getLinkStats(
    id,
    dateHelper.dateToUnixTimestamp(start),
    dateHelper.dateToUnixTimestamp(end)
  )

  return { stats, maxRange }
}

export const action = async ({ request, params }: ActionFunctionArgs) => {
  const user = (await userState.parse(request.headers.get("Cookie"))) || {}
  const id = Number(params.id)
  const formData = await request.formData()
  const rangeData = formData.getAll("range[]")
  const startDate = rangeData[0] as string
  const endDate = rangeData[1] as string

  const startUnix = dateHelper.dateToUnixTimestamp(
    dayjs(`${startDate} 00:00:00`).toDate()
  )
  const endUnix = dateHelper.dateToUnixTimestamp(
    dayjs(`${endDate} 23:59:59`).toDate()
  )

  const userData = await authenticate(user.token)
  await requireOwnLink(id, userData.userId)
  const { data: stats } = await getLinkStats(id, startUnix, endUnix)

  return { stats }
}

export const shouldRevalidate: ShouldRevalidateFunction = ({
  actionResult,
  defaultShouldRevalidate
}) => {
  if (actionResult?.stats) return false
  return defaultShouldRevalidate
}

export default function DashboardAnalytics() {
  const { t } = useTranslation("dashboard")
  const { maxRange, stats } = useLoaderData<typeof loader>()
  const actionData = useActionData<typeof action>()
  const params = useParams()
  const linkId = params.id

  const [statsData, setStatsData] = useState(stats)

  useEffect(() => {
    if (actionData) setStatsData(actionData.stats)
  }, [actionData])

  return (
    <>
      <PageHeader
        icon="line-md:document-report"
        title={t("analytics")}
        subtitle={`pndek.in/${stats.link.path}`}
        action={
          <ButtonLink to="/dashboard/links" variant="secondary">
            {t("all-links")}
          </ButtonLink>
        }
      />
      <Dashboard.AnalyticPage
        action={`/dashboard/analytics/${linkId}`}
        maxRange={maxRange}
        statsData={statsData}
      />
    </>
  )
}
