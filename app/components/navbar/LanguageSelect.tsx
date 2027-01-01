import { useTranslation } from "react-i18next"

import { clientCookie } from "~/utils/helpers"
import { Select } from "~/components/shared"

export default function LanguageSelect({ className = "", isBlock = false }) {
  const { t, i18n } = useTranslation()
  // i18n.language may be a full locale (e.g. "en-US"); normalize to the base
  // language so it matches the "en" / "id" option values.
  const currentLang = i18n.language?.startsWith("id") ? "id" : "en"

  const changeLanguage = (language: string) => {
    i18n.changeLanguage(language, async (error) => {
      // set the language to the html tag
      document.documentElement.lang = language
      // set the language to the cookie
      document.cookie = clientCookie.stringify("i18next", language, {
        httpOnly: false,
        maxAge: 31536000 // a year
      })
    })
  }

  const options = [
    { value: "en", label: "English" },
    { value: "id", label: "Indonesia" }
  ]

  return (
    <div className={className}>
      <Select
        label={t("language")}
        value={currentLang}
        onChange={(e) => changeLanguage(e)}
        options={options}
        isBlock={isBlock}
      />
    </div>
  )
}
