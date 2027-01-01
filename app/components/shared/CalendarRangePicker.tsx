import { useState } from "react"
import { useTranslation } from "react-i18next"
import dayjs from "dayjs"
import "dayjs/locale/id.js"

import { DatePicker } from "~/components/ui/date-picker"
import type { DateLabels, DateRange } from "~/components/ui/date-picker"

type CalendarRangePickerProps = {
  name: string
  maxRange: number
}

export default function CalendarRangePicker({
  name,
  maxRange
}: CalendarRangePickerProps) {
  const { t, i18n } = useTranslation("dashboard")
  const [range, setRange] = useState<DateRange>(() => ({
    start: dayjs().subtract(maxRange, "day").toDate(),
    end: dayjs().toDate()
  }))

  const changeRange = ({ start, end }: DateRange) => {
    const latestEnd = dayjs(start).add(maxRange, "day").toDate()
    setRange({ start, end: end > latestEnd ? latestEnd : end })
  }

  return (
    <div
      role="group"
      aria-label={t("date-range")}
      className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3"
    >
      <DatePicker
        range
        value={range}
        onChange={changeRange}
        max={new Date()}
        format={(date) =>
          dayjs(date).locale(i18n.language).format("D MMM YYYY")
        }
        labels={
          t("date-labels", { returnObjects: true }) as Partial<DateLabels>
        }
      />
      <input
        type="hidden"
        name={name}
        value={dayjs(range.start).format("YYYY-MM-DD")}
      />
      <input
        type="hidden"
        name={name}
        value={dayjs(range.end).format("YYYY-MM-DD")}
      />
      <p className="text-sm text-fg-muted">
        {t("max-range", { days: maxRange })}
      </p>
    </div>
  )
}
