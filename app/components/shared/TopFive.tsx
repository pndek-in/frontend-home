import { useOutletContext } from "react-router"
import { useTranslation } from "react-i18next"

import { Card } from "~/components/ui/card"

type DashboardTopFiveProps = {
  labels: string[]
  title: string
  data: number[]
  columnTitle: string
}

export default function DashboardTopFive({
  labels,
  title,
  data,
  columnTitle
}: DashboardTopFiveProps) {
  const { t } = useTranslation("dashboard")
  const context = useOutletContext() as any
  const isVerified = context.user.isVerified

  return (
    <Card elevation="raised" className="h-min">
      <Card.Header title={t(title)} />
      <Card.Body className="pt-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-fg-muted">
              <th className="px-3 py-2 text-left font-semibold">
                {t(columnTitle)}
              </th>
              <th className="px-3 py-2 text-right font-semibold">
                {t("total")}
              </th>
            </tr>
          </thead>
          <tbody
            aria-hidden={!isVerified}
            className={isVerified ? "" : "select-none blur-xs"}
          >
            {labels.length === 0 && (
              <tr>
                <td colSpan={2} className="px-3 py-4 text-fg-muted">
                  {t("no-data")}
                </td>
              </tr>
            )}
            {labels.map((label, index) => (
              <tr
                key={label}
                className="border-b border-line-subtle text-fg last:border-b-0"
              >
                <td className="break-all px-3 py-2 text-left">
                  {isVerified ? label : "Lorem Ipsum"}
                </td>
                <td className="px-3 py-2 text-right font-semibold tabular-nums">
                  {isVerified ? data[index] : 0}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card.Body>
    </Card>
  )
}
