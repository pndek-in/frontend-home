import { useTranslation } from "react-i18next"
import { toast } from "react-toastify"

/** Copies text and says whether it worked: browsers can refuse, or lack the clipboard */
export default function useCopy() {
  const { t } = useTranslation("common")

  return async (text: string) => {
    const options = { position: "top-center" } as const
    try {
      await navigator.clipboard.writeText(text)
      toast.success(t("copied"), {
        ...options,
        toastId: "copy-to-clipboard",
        autoClose: 1000
      })
    } catch {
      toast.error(t("copy-failed"), { ...options, toastId: "copy-failed" })
    }
  }
}
