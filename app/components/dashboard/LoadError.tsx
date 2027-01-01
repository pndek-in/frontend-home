import { isRouteErrorResponse, useRouteError } from "react-router"
import { useTranslation } from "react-i18next"
import { Icon } from "@iconify-icon/react"

import { Button, ButtonLink } from "~/components/shared"
import { Card } from "~/components/ui/card"
import { EmptyState } from "~/components/ui/empty-state"

/** The ErrorBoundary of the dashboard pages, shown next to the menu */
export default function LoadError() {
  const { t } = useTranslation("dashboard")
  const error = useRouteError()
  const isNotFound = isRouteErrorResponse(error) && error.status === 404

  return (
    <Card elevation="raised" className="p-6" role="alert">
      {isNotFound ? (
        <EmptyState
          icon={<Icon icon="mdi:link-off" />}
          title={t("link-not-found-title")}
          description={t("link-not-found-desc")}
          actions={
            <ButtonLink to="/dashboard/links">{t("all-links")}</ButtonLink>
          }
        />
      ) : (
        <EmptyState
          icon={<Icon icon="mdi:alert-circle-outline" />}
          title={t("load-error-title")}
          description={t("load-error-desc")}
          actions={
            <Button onClick={() => window.location.reload()}>
              {t("reload")}
            </Button>
          }
        />
      )}
    </Card>
  )
}
