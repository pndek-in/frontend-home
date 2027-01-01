import { useTranslation } from "react-i18next"

/** Translates a message of the server, which are also sent in English by the API */
export default function useServerMessage() {
  const { t } = useTranslation("message")

  return (message = "") =>
    t(message, {
      defaultValue: message,
      // The messages are the keys, whatever characters they have
      keySeparator: false,
      nsSeparator: false
    })
}
