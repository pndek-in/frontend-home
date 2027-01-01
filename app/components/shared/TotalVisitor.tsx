import { useTranslation } from "react-i18next"
import dayjs from "dayjs"
import "dayjs/locale/id.js"

import { Card } from "~/components/ui/card"
import { Chart } from "~/components/ui/chart"

type DashboardTotalVisitorProps = {
  /** Dates as YYYY-MM-DD */
  labels: string[]
  data: number[]
  title: string
  isVerified: boolean
}

export default function DashboardTotalVisitor({
  labels,
  data,
  title,
  isVerified
}: DashboardTotalVisitorProps) {
  const { t, i18n } = useTranslation("dashboard")
  const points = labels.map((date, i) => ({
    label: dayjs(date).locale(i18n.language).format("D MMM"),
    value: data[i]
  }))

  return (
    <Card elevation="raised">
      <Card.Header title={title} />
      <Card.Body>
        <Chart
          series={[{ name: title, data: points }]}
          height={260}
          // No fractions of a visitor on the axis
          valueFormat={(v) => (Number.isInteger(v) ? String(v) : "")}
          aria-hidden
          className={isVerified ? "" : "pointer-events-none select-none blur-xs"}
        />
        {isVerified && (
          // The chart's data for screen readers
          <table className="sr-only">
            <caption>{title}</caption>
            <thead>
              <tr>
                <th scope="col">{t("date")}</th>
                <th scope="col">{t("total")}</th>
              </tr>
            </thead>
            <tbody>
              {points.map(({ label, value }) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  <td>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card.Body>
    </Card>
  )
}
