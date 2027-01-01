import type { LinksFunction, LoaderFunctionArgs } from "react-router"
import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLoaderData,
  isRouteErrorResponse,
  useRouteError,
  useRouteLoaderData,
  useMatches
} from "react-router"
import { useMemo, useState, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { ToastContainer, toast } from "react-toastify"
import toastStyle from "react-toastify/dist/ReactToastify.css?url"

import ui from "~/styles/ui.css?url"
import styles from "~/styles/tailwind.css?url"
import { Theme } from "~/types/theme"
import { getThemeFromCookies } from "~/services/theme.server"
import { userState, globalToast } from "~/services/cookies.server"
import { getLocale, i18nextMiddleware } from "~/middleware/i18next.server"
import { Footer, Navbar, Loading } from "~/components"
import { ButtonLink } from "~/components/shared"
import useServerMessage from "~/utils/useServerMessage"

type ToastData = {
  content?: string
  type?: "success" | "error" | "info"
}

export const middleware = [i18nextMiddleware]

export async function loader({ request, url, context }: LoaderFunctionArgs) {
  const locale = getLocale(context)
  const theme = getThemeFromCookies(request)
  const user = (await userState.parse(request.headers.get("Cookie"))) || {}
  const isLoggedIn = Boolean(user.token)

  const toastData: ToastData | null =
    (await globalToast.parse(request.headers.get("Cookie"))) || null

  const pathname = url.pathname

  return { locale, theme, toastData, isLoggedIn, pathname }
}

export const handle = {
  // In the handle export, we can add a i18n key with namespaces our route
  // will need to load. This key can be a single string or an array of strings.
  // TIP: In most cases, you should set this to your defaultNS from your i18n config
  // or if you did not set one, set it to the i18next default namespace "translation"
  i18n: ["common", "message"]
}

export const links: LinksFunction = () => [
  {
    rel: "icon",
    href: "/favicon.svg",
    type: "image/svg+xml"
  },
  { rel: "stylesheet", href: ui },
  { rel: "stylesheet", href: styles },
  { rel: "stylesheet", href: toastStyle }
]

export function ErrorBoundary() {
  const error = useRouteError()
  const { t } = useTranslation("error")
  // Missing when the root loader itself failed
  const rootData = useRouteLoaderData<typeof loader>("root")
  const theme = (rootData?.theme ?? Theme.Light) as Theme

  const isResponse = isRouteErrorResponse(error)
  const status = isResponse ? error.status : 500
  const message =
    status === 404
      ? t("page-not-found")
      : isResponse && error.statusText
        ? error.statusText
        : error instanceof Error
          ? error.message
          : "Internal Server Error"

  return (
    <html lang={rootData?.locale} className={theme} data-theme={theme}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{`${status} | pndek.in`}</title>
        <Meta />
        <Links />
      </head>
      <body className="bg-app text-fg font-sans">
        <Navbar
          theme={theme}
          onThemeChanged={() => {}}
          isLoggedIn={false}
          pathname="/"
          isError
        />

        <main className="min-h-[calc(100vh-64px-60px)] flex items-center justify-center p-4">
          <div className="text-center">
            <h1 className="font-extrabold text-7xl md:text-8xl">{status}</h1>
            <p className="mt-4 mb-8 font-semibold text-xl md:text-2xl">
              {message}
            </p>
            <ButtonLink to="/">{t("back-to-home")}</ButtonLink>
          </div>
        </main>
        <Footer />
      </body>
    </html>
  )
}

export default function App() {
  // Get the locale from the loader
  const { locale, theme, toastData, isLoggedIn, pathname } =
    useLoaderData<typeof loader>()
  const context = { isLoggedIn }

  const [currentTheme, setCurrentTheme] = useState(theme as Theme)

  const onThemeChanged = (theme: string) => {
    setCurrentTheme(theme as Theme)
  }

  const { i18n } = useTranslation()
  const translateMessage = useServerMessage()
  // This effect will change the i18n instance language to the current locale
  // detected by the loader, this way, when we do something to change the
  // language, this locale will change and i18next will load the correct
  // translation files
  useEffect(() => {
    if (i18n.language !== locale) i18n.changeLanguage(locale)
  }, [locale, i18n])

  const htmlProps = useMemo(() => {
    return {
      className: theme === "system" ? undefined : theme,
      // JLDS tokens key dark mode off [data-theme="dark"]; the Tailwind `dark`
      // class is kept in sync separately for legacy `dark:` utilities.
      "data-theme": theme === "system" ? undefined : theme
    }
  }, [theme])

  useEffect(() => {
    if (toastData) {
      toast[toastData.type || "success"](translateMessage(toastData.content), {
        toastId: "success-toast",
        position: "top-center",
        autoClose: toastData.type === "error" ? 5000 : 2000
      })
    }
  }, [toastData])

  const matches = useMatches()
  const isShortRoute = matches.some((match: any) =>
    match.id.startsWith("routes/_short.$path")
  )

  return (
    <html lang={locale} dir={i18n.dir()} {...htmlProps}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />

        {/* <!-- Open Graph / Facebook --> */}
        {!isShortRoute && (
          <>
            <meta property="og:url" content="https://pndek.in" />
            <meta property="og:title" content="pndek.in | Shorten your url" />
            <meta
              property="og:description"
              content="Shorten your url easily with pndek.in"
            />
            <meta property="og:type" content="website" />
            <meta
              property="og:image"
              content="https://cdn.jaluwibowo.id/assets/pndekin/pndekin_meta.png"
            />

            {/* <!-- Twitter --> */}
            <meta property="twitter:url" content="https://pndek.in" />
            <meta
              property="twitter:title"
              content="pndek.in | Shorten your url"
            />
            <meta
              property="twitter:description"
              content="Shorten your url easily with pndek.in"
            />
            <meta property="twitter:card" content="summary_large_image" />
            <meta
              property="twitter:image"
              content="https://cdn.jaluwibowo.id/assets/pndekin/pndekin_meta.png"
            />
          </>
        )}

        <Meta />
        <Links />
      </head>
      <body className="bg-app text-fg font-sans">
        <Navbar
          theme={currentTheme}
          onThemeChanged={onThemeChanged}
          isLoggedIn={isLoggedIn}
          pathname={pathname}
        />
        <Loading />
        <Outlet context={context} />
        <ToastContainer theme={currentTheme} />
        <Footer />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}
