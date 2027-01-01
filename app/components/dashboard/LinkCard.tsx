import { useTranslation } from "react-i18next"
import { useState, useCallback } from "react"
import { Form, useOutletContext } from "react-router"
import { Icon } from "@iconify-icon/react"
import dayjs from "dayjs"
import "dayjs/locale/id.js"

import { QRButton, ShareButton, Link } from "~/components/shared"
import { Card } from "~/components/ui/card"
import { Badge } from "~/components/ui/badge"
import { Tooltip } from "~/components/ui/tooltip"
import { IconButton } from "~/components/ui/icon-button"
import EditLinkModal from "./EditLinkModal"
import { numberHelper, dateHelper } from "~/utils/helpers"
import useCopy from "~/utils/useCopy"

type LinkCardProps = {
  actionData?: { success: boolean }
  data: {
    linkId: number
    path: string
    url: string
    status: number
    description?: string
    createdAt: number
    expiredAt?: number
    totalClick: number
    hasSecretCode: boolean
  }
}

export default function LinkCard({ data, actionData }: LinkCardProps) {
  const { i18n, t } = useTranslation("dashboard")
  const context = useOutletContext() as any
  const format =
    i18n.language === "en" ? "h:mm A · MMM D, YYYY" : "H:mm · D MMM YYYY"
  const createdAt = dayjs(dateHelper.unixTimestampToDate(data.createdAt))
    .locale(i18n.language)
    .format(format)
  const expiredAt = dayjs(dateHelper.unixTimestampToDate(data.expiredAt || 0))
    .locale(i18n.language)
    .format(format)
  const isExpired =
    !!data.expiredAt &&
    dayjs().isAfter(dateHelper.unixTimestampToDate(data.expiredAt))

  const copy = useCopy()
  const copyText = () => copy(`pndek.in/${data.path}`)

  const [isModalVisible, setIsModalVisible] = useState(false)
  const closeModal = useCallback(() => {
    setIsModalVisible(false)
  }, [])

  return (
    <Card elevation="raised" className="h-min w-full">
      <Card.Body className="space-y-3">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            {data.hasSecretCode && (
              <Tooltip content={t("tooltip-secret-code")}>
                <Icon
                  icon="mdi:lock-check"
                  role="img"
                  aria-label={t("tooltip-secret-code")}
                  className="cursor-help text-lg text-brand-text"
                />
              </Tooltip>
            )}
            <h2 className="min-w-0 text-lg font-bold text-fg">
              <button
                type="button"
                title={t("copy", { ns: "common" })}
                onClick={copyText}
                className="break-all text-start hover:underline"
              >
                pndek.in/{data.path}
              </button>
            </h2>
            {isExpired ? (
              <Badge color="danger" pill>
                {t("expired")}
              </Badge>
            ) : data.status === 1 ? (
              <Badge color="success" pill dot>
                {t("active")}
              </Badge>
            ) : null}
          </div>
          <a
            href={data.url}
            target="_blank"
            rel="noreferrer"
            className="break-all text-sm font-normal text-fg-muted hover:text-fg hover:underline"
          >
            {data.url}
          </a>
        </div>

        {data.description && (
          <p className="text-sm italic text-fg-muted">{data.description}</p>
        )}

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-fg-subtle">
          <span className="inline-flex items-center gap-1.5">
            <Icon icon="mdi:cursor-default-click-outline" className="text-base" />
            <span className="font-semibold text-fg">
              {numberHelper.formatNumber(data.totalClick, i18n.language)}
            </span>{" "}
            {t("clicks")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Icon icon="mdi:clock-outline" className="text-base" />
            {createdAt}
          </span>
          {data.expiredAt && (
            <span
              className={`inline-flex items-center gap-1.5 ${
                isExpired ? "text-danger" : ""
              }`}
            >
              <Icon icon="mdi:timer-stop-outline" className="text-base" />
              {isExpired ? t("expired-at") : t("expires-at")}
              <span className="font-semibold">{expiredAt}</span>
            </span>
          )}
        </div>
      </Card.Body>

      <Card.Footer className="flex items-center justify-between">
        {isModalVisible && (
          <EditLinkModal
            data={data}
            actionData={actionData}
            onClose={closeModal}
          />
        )}
        <div className="flex items-center gap-1">
          {data.status === 1 && (
            <>
              <Tooltip content={t("copy", { ns: "common" })}>
                <IconButton
                  aria-label={t("copy", { ns: "common" })}
                  onClick={copyText}
                >
                  <Icon icon="mdi:content-copy" />
                </IconButton>
              </Tooltip>
              <Tooltip
                content={
                  context.user?.isVerified
                    ? t("edit-link")
                    : t("tooltip-need-verify-first")
                }
              >
                <IconButton
                  aria-label={t("edit-link")}
                  onClick={() => setIsModalVisible(true)}
                  disabled={!context.user?.isVerified}
                >
                  <Icon icon="mdi:link-edit" />
                </IconButton>
              </Tooltip>
              <ShareButton path={data.path} />
              <QRButton path={data.path} />
            </>
          )}

          <Tooltip content={t("analytics")}>
            <Link
              to={`/dashboard/analytics/${data.linkId}`}
              aria-label={t("analytics")}
              className="jl-iconbtn jl-iconbtn--ghost jl-iconbtn--md"
            >
              <Icon icon="mdi:chart-areaspline" className="text-fg-muted" />
            </Link>
          </Tooltip>
        </div>

        <Tooltip content={data.status === 1 ? t("archive") : t("restore")}>
          <Form
            method="post"
            action={`/dashboard/links?status=${
              data.status === 1 ? "active" : "inactive"
            }`}
          >
            <input type="hidden" name="linkId" value={data.linkId} />
            <IconButton
              type="submit"
              name="intent"
              value={data.status === 1 ? "archive" : "restore"}
              disabled={!context.user?.isVerified}
              aria-label={data.status === 1 ? t("archive") : t("restore")}
            >
              <Icon
                icon={
                  data.status === 1 ? "mdi:archive-arrow-down" : "mdi:restore"
                }
                className={data.status === 1 ? "text-danger" : ""}
              />
            </IconButton>
          </Form>
        </Tooltip>
      </Card.Footer>
    </Card>
  )
}
