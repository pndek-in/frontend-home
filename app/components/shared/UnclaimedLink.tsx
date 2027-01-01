import { useTranslation } from "react-i18next"
import { Form } from "react-router"

import { Button, ShareButton, QRButton } from "~/components/shared"
import { Card } from "~/components/ui/card"
import { Badge } from "~/components/ui/badge"
import useCopy from "~/utils/useCopy"

type UnclaimedLinkProps = {
  linkData: {
    id: number
    url: string
    path: string
  }
}

export default function UnclaimedLink({ linkData }: UnclaimedLinkProps) {
  const { t } = useTranslation("common")

  const copy = useCopy()

  return (
    <Card elevation="raised" className="border-brand/40">
      <Card.Body className="space-y-3">
        <div className="flex flex-col gap-1 text-left">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
              <h2 className="break-all text-lg font-bold text-fg">
                pndek.in/{linkData.path}
              </h2>
              <Badge color="warning" pill>
                {t("unclaimed")}
              </Badge>
            </div>
            <Button onClick={() => copy(`pndek.in/${linkData.path}`)}>
              {t("copy")}
            </Button>
          </div>
          <a
            href={linkData.url}
            target="_blank"
            rel="noreferrer"
            className="break-all text-sm font-normal text-fg-muted hover:text-fg hover:underline"
          >
            {linkData.url}
          </a>
        </div>
        <p className="text-left text-sm text-fg-muted">
          {t("analytics-claim-first")}
        </p>
      </Card.Body>
      <Card.Footer className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          <ShareButton path={linkData.path} />
          <QRButton path={linkData.path} />
        </div>
        <Form
          id="claim-unclaimed-link"
          method="post"
          action="/dashboard/links"
        >
          <Button
            type="submit"
            variant="secondary"
            name="intent"
            value="claim"
          >
            {t("claim")}
          </Button>
        </Form>
      </Card.Footer>
    </Card>
  )
}
