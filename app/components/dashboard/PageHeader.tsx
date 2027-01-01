import { Icon } from "@iconify-icon/react"

import { Card } from "~/components/ui/card"

type PageHeaderProps = {
  icon: string
  title: string
  subtitle?: string
  action?: React.ReactNode
}

export default function PageHeader({
  icon,
  title,
  subtitle,
  action
}: PageHeaderProps) {
  return (
    <Card
      elevation="raised"
      className="mb-4 gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
    >
      <div className="flex min-w-0 items-center gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control bg-brand-subtle text-2xl text-brand-text">
          <Icon icon={icon} />
        </span>
        <div className="flex min-w-0 flex-col">
          <h1 className="text-2xl font-bold tracking-tight text-fg sm:text-3xl">
            {title}
          </h1>
          {subtitle && (
            <p className="break-words text-sm font-normal text-fg-muted">{subtitle}</p>
          )}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </Card>
  )
}
