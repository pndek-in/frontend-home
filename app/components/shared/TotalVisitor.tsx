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
  const { i18n } = useTranslation()

  return (
    <Card elevation="raised">
      <Card.Header title={title} />
      <Card.Body>
        <Chart
          series={[
            {
              name: title,
              data: labels.map((date, i) => ({
                label: dayjs(date).locale(i18n.language).format("D MMM"),
                value: data[i]
              }))
            }
          ]}
          height={260}
          // No fractions of a visitor on the axis
          valueFormat={(v) => (Number.isInteger(v) ? String(v) : "")}
          aria-hidden={!isVerified}
          className={isVerified ? "" : "pointer-events-none select-none blur-xs"}
        />
      </Card.Body>
    </Card>
  )
}
