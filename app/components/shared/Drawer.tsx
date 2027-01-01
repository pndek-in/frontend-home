import { useState, useEffect } from "react"
import { Icon } from "@iconify-icon/react"
import { Form, useLocation } from "react-router"
import { useTranslation } from "react-i18next"
import dayjs from "dayjs"

import { Button, ButtonLink, Link } from "~/components/shared"
import { Drawer as JLDrawer } from "~/components/ui/drawer"
import { IconButton } from "~/components/ui/icon-button"
import LanguageSelect from "~/components/navbar/LanguageSelect"
import Logo from "~/components/navbar/Logo"
import { dashboardMenu, footerMenu } from "~/utils/constants"

type DrawerProps = {
  isLoggedIn: boolean
  homeLink: string
}

export default function Drawer({ isLoggedIn, homeLink }: DrawerProps) {
  const { t } = useTranslation()
  const location = useLocation()
  const [isOpen, setIsOpen] = useState(false)
  const currentYear = dayjs().year()

  // Close the drawer when the location changes
  useEffect(() => {
    setIsOpen(false)
  }, [location]) // Dependency array includes location

  return (
    <>
      <IconButton
        variant="secondary"
        size="lg"
        aria-label={t("menu")}
        aria-expanded={isOpen}
        onClick={() => setIsOpen(true)}
      >
        <Icon icon="mdi:menu" className="text-xl" />
      </IconButton>

      <JLDrawer
        open={isOpen}
        onClose={() => setIsOpen(false)}
        side="left"
        size={288}
        closeLabel={t("close")}
        title={
          <Link to={homeLink}>
            <Logo />
          </Link>
        }
      >
        <LanguageSelect isBlock className="mb-4 w-full" />
        {isLoggedIn ? (
          <ul className="border-y border-line py-2">
            {dashboardMenu.map((menu) => (
              <li key={menu.name}>
                <Link to={menu.url} className="flex items-center gap-3 py-3">
                  <Icon icon={menu.icon} className="text-xl" />
                  {t(menu.name)}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col gap-3">
            <ButtonLink to="/login" variant="secondary" isBlock>
              {t("login")}
            </ButtonLink>
            <ButtonLink to="/register" isBlock>
              {t("register")}
            </ButtonLink>
          </div>
        )}
        <ul className="py-2">
          {footerMenu.map((link) => (
            <li key={link.name}>
              <Link to={link.url} className="block py-3">
                {t(link.name)} {link.name === "about" && " pndek.in"}
              </Link>
            </li>
          ))}
        </ul>

        {isLoggedIn && (
          <Form id="logout-form" method="post" action="/auth/logout">
            <Button type="submit" variant="secondary" isBlock>
              {t("logout")}
            </Button>
          </Form>
        )}
        <p className="mt-4 text-sm font-medium text-fg-muted">
          © {currentYear}{" "}
          <Link to="https://pndek.in/jalu" target="_blank">
            Jalu Wibowo Aji
          </Link>
        </p>
      </JLDrawer>
    </>
  )
}
