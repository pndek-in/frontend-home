import { useState } from "react"
import { useTranslation } from "react-i18next"
import { QRCodeCanvas } from "@rc-component/qrcode"
import { Icon } from "@iconify-icon/react"

import Button from "./Button"
import { Popover } from "~/components/ui/popover"
import { Tooltip } from "~/components/ui/tooltip"
import { IconButton } from "~/components/ui/icon-button"

type QRButtonProps = {
  path: string
}

export default function QRButton({ path }: QRButtonProps) {
  const [isVisible, setIsVisible] = useState(false)
  const [isTooltipVisible, setIsTooltipVisible] = useState(false)
  const { t } = useTranslation()
  const link = `https://pndek.in/${path}?s=qr`

  const downloadQRCode = () => {
    const canvas = document
      .getElementById(`qr-${path}`)
      ?.querySelector<HTMLCanvasElement>("canvas")
    if (canvas) {
      const url = canvas.toDataURL()
      const a = document.createElement("a")
      a.download = `qrcode_${path}.png`
      a.href = url
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
    }
  }

  return (
    <Tooltip
      content={t("qr-code")}
      open={isTooltipVisible && !isVisible}
      onOpenChange={setIsTooltipVisible}
    >
      <Popover
        open={isVisible}
        onOpenChange={setIsVisible}
        side="bottom"
        align="center"
        trigger={
          <IconButton aria-label={t("qr-code")}>
            <Icon icon="mdi:qrcode-scan" />
          </IconButton>
        }
      >
        <div id={`qr-${path}`} className="mx-auto flex w-52 flex-col items-center gap-2">
          <p className="break-all text-center font-semibold text-fg">{`pndek.in/${path}`}</p>
          <div className="rounded-control bg-white p-2">
            <QRCodeCanvas
              value={link}
              size={180}
              level="H"
              role="img"
              aria-label={t("qr-code")}
            />
          </div>
          <Button onClick={downloadQRCode} isBlock>
            {t("download")}
          </Button>
        </div>
      </Popover>
    </Tooltip>
  )
}
