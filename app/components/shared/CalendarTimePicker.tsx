import { useState } from "react"
import { useTranslation } from "react-i18next"
import dayjs, { Dayjs } from "dayjs"
import "dayjs/locale/id.js"
import { Icon } from "@iconify-icon/react"

import { DatePicker } from "~/components/ui/date-picker"
import type { DateLabels } from "~/components/ui/date-picker"
import { TimePicker } from "~/components/ui/time-picker"
import type { TimeLabels } from "~/components/ui/time-picker"
import { IconButton } from "~/components/ui/icon-button"

type CalendarTimePickerProps = {
  name: string
  label: string
  defaultValue?: Date | null
}

export default function CalendarTimePicker({
  name,
  label,
  defaultValue = null
}: CalendarTimePickerProps) {
  const { t, i18n } = useTranslation("dashboard")
  const [value, setValue] = useState<Dayjs | null>(
    defaultValue && dayjs(defaultValue)
  )
  const now = dayjs()

  const changeDate = (date: Date) => {
    // The end of the day, until a time is picked
    const time = value ?? dayjs(date).endOf("day")
    const next = dayjs(date).hour(time.hour()).minute(time.minute())
    setValue(next.isBefore(now) ? next.endOf("day") : next)
  }

  const changeTime = (time: string) => {
    const [hour, minute] = time.split(":").map(Number)
    setValue((prev) => prev && prev.hour(hour).minute(minute))
  }

  return (
    <div role="group" aria-label={label} className="flex items-center gap-2">
      <DatePicker
        className="min-w-0 flex-[3]"
        value={value?.toDate() ?? null}
        onChange={changeDate}
        min={now.toDate()}
        placeholder={t("pick-date")}
        format={(date) =>
          dayjs(date).locale(i18n.language).format("D MMM YYYY")
        }
        labels={
          t("date-labels", { returnObjects: true }) as Partial<DateLabels>
        }
      />
      <TimePicker
        className="min-w-0 flex-[2]"
        value={value?.format("HH:mm") ?? null}
        onChange={changeTime}
        min={value?.isSame(now, "day") ? now.format("HH:mm") : undefined}
        disabled={!value}
        hour12={i18n.language === "en"}
        placeholder={t("pick-time")}
        labels={
          t("time-labels", { returnObjects: true }) as Partial<TimeLabels>
        }
        align="end"
      />
      {value && (
        <IconButton
          aria-label={t("clear-date")}
          onClick={() => setValue(null)}
        >
          <Icon icon="mdi:close" />
        </IconButton>
      )}
      {/* With its time zone, as the server's may differ */}
      <input type="hidden" name={name} value={value?.toISOString() ?? ""} />
    </div>
  )
}
