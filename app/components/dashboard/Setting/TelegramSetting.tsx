import { Form, useOutletContext } from "react-router"
import { Trans, useTranslation } from "react-i18next"
import { Icon } from "@iconify-icon/react"

import { Button, Link } from "~/components/shared"
import { Tooltip } from "~/components/ui/tooltip"
import { IconButton } from "~/components/ui/icon-button"
import useCopy from "~/utils/useCopy"

type TelegramSettingProps = {
  token?: string
}

export default function TelegramSetting({ token }: TelegramSettingProps) {
  const context = useOutletContext() as any
  const { t } = useTranslation("dashboard")
  const isVerified = context.user?.isVerified

  const copy = useCopy()

  const GenerateButton = (
    <Form method="post" action="/dashboard/settings">
      <Button
        type="submit"
        name="intent"
        value="generate-telegram-token"
        disabled={!isVerified}
        isBlock
      >
        <Icon icon="mdi:robot-outline" className="mr-1" />
        {t("generate")}
      </Button>
    </Form>
  )

  const command = <code className="font-mono font-semibold text-fg" />
  const components = {
    command,
    bot: (
      <Link
        to="https://t.me/pndekin_bot"
        target="_blank"
        rel="noreferrer"
        className="underline"
      >
        {null}
      </Link>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 rounded-card border border-line bg-app p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md font-semibold text-fg">
          {t("generate-token-telegram")}
        </p>
        {token ? (
          <div className="flex items-center gap-2 rounded-control border border-line bg-surface px-3 py-2">
            <span className="break-all font-mono text-sm text-fg">{token}</span>
            <Tooltip content={t("copy", { ns: "common" })}>
              <IconButton
                aria-label={t("copy", { ns: "common" })}
                onClick={() => copy(token)}
              >
                <Icon icon="mdi:content-copy" />
              </IconButton>
            </Tooltip>
          </div>
        ) : isVerified ? (
          GenerateButton
        ) : (
          <Tooltip content={t("tooltip-need-verify-first")}>
            {GenerateButton}
          </Tooltip>
        )}
      </div>

      <div className="space-y-3 text-sm text-fg-muted">
        <h2 className="text-base font-semibold text-fg">
          {t("telegram-steps-title")}
        </h2>
        <ol className="list-decimal space-y-2 pl-5">
          {["telegram-step-1", "telegram-step-2", "telegram-step-3"].map(
            (key) => (
              <li key={key}>
                <Trans t={t} i18nKey={key} components={components} />
              </li>
            )
          )}
        </ol>
        <p>
          <Trans t={t} i18nKey="telegram-commands" components={components} />
        </p>
        <p>{t("telegram-token-warning")}</p>
      </div>
    </div>
  )
}
