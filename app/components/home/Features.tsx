import { useTranslation } from "react-i18next"
import { Icon } from "@iconify-icon/react"

export default function Features() {
  const { t } = useTranslation("home")
  const features = [
    {
      title: t("feature-1-title"),
      desc: t("feature-1-desc"),
      icon: "material-symbols:share-reviews-outline-rounded"
    },
    {
      title: t("feature-2-title"),
      desc: t("feature-2-desc"),
      icon: "material-symbols:important-devices-outline-rounded"
    },
    {
      title: t("feature-3-title"),
      desc: t("feature-3-desc"),
      icon: "material-symbols:bar-chart-4-bars-rounded"
    }
  ]

  return (
    <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-6 px-5 md:grid-cols-3 md:gap-10">
      {features.map((feature) => (
        <div key={feature.icon} className="flex items-start gap-3">
          <Icon icon={feature.icon} className="shrink-0 text-2xl text-fg" />
          <div className="flex flex-col gap-1">
            <h2 className="font-semibold text-fg">{feature.title}</h2>
            <p className="text-pretty text-sm text-fg-muted">{feature.desc}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
