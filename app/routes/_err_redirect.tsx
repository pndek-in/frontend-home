import type { LoaderFunctionArgs, MetaFunction } from "react-router"
import { Outlet, useLoaderData } from "react-router"
import { useTranslation } from "react-i18next"

export const handle = {
  i18n: ["error"]
}

export const meta: MetaFunction = ({ location }) => {
  const { t } = useTranslation("error")

  // The pages are named after their title's translation key
  return [{ title: `${t(location.pathname.slice(1))} | pndek.in` }]
}

export const loader = async ({ url }: LoaderFunctionArgs) => {
  const isServerError = url.pathname.includes("link-server-error")

  return { isServerError }
}

export default function ErrorRedirect() {
  const { isServerError } = useLoaderData<typeof loader>()
  const { t } = useTranslation("error")

  return (
    <main className="min-h-[calc(100vh-64px-60px)] flex items-center justify-center p-4 text-fg">
      <div className=" w-full md:w-96">
        <Outlet />
        <p className=" mt-4">{isServerError ? t("try-again-later") : t("try-again")}</p>
      </div>
    </main>
  )
}
