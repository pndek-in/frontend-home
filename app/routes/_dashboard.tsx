import { redirect, Outlet, useLoaderData, useLocation } from "react-router"
import type { LoaderFunctionArgs } from "react-router"
import { useTranslation } from "react-i18next"
import { Icon } from "@iconify-icon/react"

import { userState } from "~/services/cookies.server"
import { authenticate } from "~/server/auth/authenticate.server"
import { Link } from "~/components/shared"
import { Alert } from "~/components/ui/alert"
import { dashboardMenu } from "~/utils/constants"

export const handle = {
  i18n: ["dashboard", "meta"]
}

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const user = (await userState.parse(request.headers.get("Cookie"))) || {}

  if (!user.token) {
    return redirect("/login")
  }

  try {
    // Sent to the browser, so never include the token
    const { isVerified, email } = await authenticate(user.token)
    return { user: { isVerified, email } }
  } catch (err: any) {
    if (err.status !== 401) throw err

    // Clear the cookie too, or /login would redirect straight back here
    return redirect("/login", {
      headers: { "Set-Cookie": await userState.serialize({ token: "" }) }
    })
  }
}

export default function Index() {
  const { t } = useTranslation()
  const { user } = useLoaderData<typeof loader>()
  const { pathname } = useLocation()
  const context = { user }

  const isActive = (url: string) => {
    const base = url.split("?")[0]
    return pathname === base || pathname.startsWith(`${base}/`)
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-64px-60px)] w-full gap-0 p-4 sm:gap-6 lg:max-w-7xl">
      {/* Sidebar */}
      <aside className="sticky top-[calc(16px+64px)] jl-card jl-card--raised hidden h-min w-64 shrink-0 gap-1 p-3 sm:flex">
        <p className="px-3 pb-2 pt-1 text-xs font-semibold uppercase tracking-wider text-fg-subtle">
          {t("dashboard", { ns: "common" })}
        </p>
        <nav className="flex flex-col gap-1">
          {dashboardMenu.map((menu, i) => {
            const active = isActive(menu.url)
            return (
              <Link
                key={i}
                to={menu.url}
                aria-current={active ? "page" : undefined}
                className={`group flex items-center gap-3 rounded-control px-3 py-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-brand-subtle text-brand-text"
                    : "text-fg-muted hover:bg-surface-hover hover:text-fg"
                }`}
              >
                <Icon
                  icon={menu.icon}
                  className={`text-xl ${
                    active ? "text-brand-text" : "text-fg-subtle"
                  }`}
                />
                <span>{t(menu.name, { ns: "common" })}</span>
              </Link>
            )
          })}
        </nav>
      </aside>

      {/* Content */}
      <div className="h-min w-full min-w-0">
        {/* Mobile nav */}
        <nav className="jl-card jl-card--raised mb-4 flex-row gap-1 overflow-x-auto p-2 sm:hidden">
          {dashboardMenu.map((menu, i) => {
            const active = isActive(menu.url)
            return (
              <Link
                key={i}
                to={menu.url}
                aria-current={active ? "page" : undefined}
                className={`flex flex-auto shrink-0 items-center justify-center gap-1.5 rounded-control px-2 py-3 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-brand-subtle text-brand-text"
                    : "text-fg-muted hover:text-fg"
                }`}
              >
                <Icon icon={menu.icon} className="text-lg" />
                <span>{t(menu.name, { ns: "common" })}</span>
              </Link>
            )
          })}
        </nav>

        {!user?.isVerified && (
          <Alert
            tone="warning"
            className="mb-4"
            action={
              !isActive("/dashboard/settings") && (
                <Link to="/dashboard/settings" className="underline">
                  {t("banner-not-verified-action", { ns: "common" })}
                </Link>
              )
            }
          >
            {t("banner-not-verified", { ns: "common" })}
          </Alert>
        )}
        <Outlet context={context} />
      </div>
    </main>
  )
}
