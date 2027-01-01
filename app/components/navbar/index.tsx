import { Link, Form } from "react-router"
import { useTranslation } from "react-i18next"

import ThemeToggleButton from "./ThemeToggleButton"
import LanguageSelect from "./LanguageSelect"
import Logo from "./Logo"
import { Button, ButtonLink, Drawer } from "~/components/shared"
import { Theme } from "~/types/theme"

export default function Navbar({
  theme = Theme.Light,
  onThemeChanged = (_: string) => {},
  isLoggedIn,
  pathname,
  isError
}: {
  theme?: Theme
  onThemeChanged?: (theme: string) => void
  isLoggedIn: boolean
  pathname: string
  isError?: boolean
}) {
  const { t } = useTranslation()
  const isDashboard = pathname.includes("/dashboard")
  const homeLink = isDashboard ? "/dashboard" : "/"

  return (
    <header className="bg-surface border-b border-line h-[64px] sticky top-0 z-30">
      <nav className="lg:max-w-7xl mx-auto flex flex-row-reverse sm:flex-row justify-between items-center p-5 h-16">
        {!isError && (
          <div className="sm:hidden flex items-center">
            <Drawer homeLink={homeLink} isLoggedIn={isLoggedIn} />
          </div>
        )}
        <Link to={homeLink}>
          <Logo />
        </Link>
        {!isError && (
          <div className=" flex items-center">
            <ThemeToggleButton theme={theme} onThemeChanged={onThemeChanged} />
            <LanguageSelect className=" sm:block hidden ml-5" />
            <div className=" space-x-2 ml-5 sm:flex hidden">
              {isLoggedIn && isDashboard ? (
                <Form id="logout-form" method="post" action="/auth/logout">
                  <Button type="submit" variant="secondary">
                    {t("logout")}
                  </Button>
                </Form>
              ) : isLoggedIn && !isDashboard ? (
                <ButtonLink to="/dashboard">{t("dashboard")}</ButtonLink>
              ) : (
                <>
                  <ButtonLink to="/login" variant="ghost">
                    {t("login")}
                  </ButtonLink>
                  <ButtonLink to="/register">{t("register")}</ButtonLink>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  )
}
