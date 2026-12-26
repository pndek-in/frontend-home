import type { LoaderFunctionArgs } from "react-router"
import { Outlet, useLoaderData } from "react-router"
import { useTranslation } from "react-i18next"

export const handle = {
  i18n: ["error"]
}

export const loader = async ({ url }: LoaderFunctionArgs) => {
  const isServerError = url.pathname.includes("link-server-error")

  return { isServerError }
}

export default function ErrorRedirect() {
  const { isServerError } = useLoaderData<typeof loader>()
  const { t } = useTranslation("error")

  return (
    <div className="min-h-[calc(100vh-64px-60px)] flex items-center justify-center text-gray-800 dark:text-gray-200">
      <div className=" w-full md:w-96">
        <Outlet />
        <p className=" mt-4">{isServerError ? t("try-again-later") : t("try-again")}</p>
      </div>
    </div>
  )
}
