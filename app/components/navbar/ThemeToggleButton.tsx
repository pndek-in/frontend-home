import { Icon } from "@iconify-icon/react"
import { useTranslation } from "react-i18next"

import { clientCookie } from "~/utils/helpers"
import { Theme } from "~/types/theme"
import { Switch } from "~/components/ui/switch"

export default function ToggleThemeButton({
  theme = Theme.Light,
  onThemeChanged = (_: string) => {}
}) {
  const { t } = useTranslation()
  const isDark = theme === Theme.Dark

  const onSwitchChange = () => {
    const newTheme = isDark ? Theme.Light : Theme.Dark // Toggle theme
    document.cookie = clientCookie.stringify("theme", newTheme, {
      httpOnly: false,
      maxAge: 31536000 // a year
    })
    document.documentElement.classList.remove(Theme.Light, Theme.Dark)
    document.documentElement.classList.add(newTheme)
    // Keep JLDS tokens ([data-theme="dark"]) in sync with the Tailwind class.
    document.documentElement.setAttribute("data-theme", newTheme)
    onThemeChanged(newTheme)
  }

  return (
    <div className="flex items-center gap-2">
      <Icon
        icon="line-md:sun-rising-loop"
        className={isDark ? "text-fg-subtle" : "text-warning"}
      />
      <Switch
        checked={isDark}
        onChange={onSwitchChange}
        aria-label={t("dark-mode")}
      />
      <Icon
        icon="line-md:moon-loop"
        className={isDark ? "text-info" : "text-fg-subtle"}
      />
    </div>
  )
}
