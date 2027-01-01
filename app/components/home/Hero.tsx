import { useTranslation } from "react-i18next"
import { Form, useOutletContext } from "react-router"

import { Button, Input, UnclaimedLink } from "~/components/shared"
import useServerMessage from "~/utils/useServerMessage"

type HeroProps = {
  actionData?: { error: string; link: string }
  linkData?: {
    id: number
    url: string
    path: string
  }
}

export default function Hero({ actionData, linkData }: HeroProps) {
  const { t } = useTranslation("home")
  const serverMessage = useServerMessage()
  const context = useOutletContext() as any
  const error = actionData?.error

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-5 py-16 text-center md:py-24">
      <h1 className="text-balance text-4xl font-extrabold leading-tight tracking-tight text-fg md:text-6xl md:leading-none">
        {t("hero-header")}
      </h1>
      <p className="mt-5 max-w-xl text-balance text-base font-medium text-fg-muted md:text-lg">
        {t("hero-subheader")}
      </p>

      <div className="mt-9 w-full max-w-xl space-y-4">
        <Form
          id="shorten-link-form"
          method="post"
          reloadDocument
          action={context?.isLoggedIn ? "/dashboard/links" : ""}
        >
          <div className="flex w-full rounded-card border border-line bg-surface p-2 shadow-token-lg">
            <Input
              placeholder={t("long-link-placeholder", { ns: "common" })}
              aria-label={t("long-link-placeholder", { ns: "common" })}
              aria-describedby={error ? "shorten-link-error" : undefined}
              aria-invalid={!!error}
              defaultValue={actionData?.link}
              name="link"
              inputMode="url"
              autoCapitalize="none"
              required
              className="border-none shadow-none"
            />
            <Button type="submit" name="intent" value="create">
              {t("shorten", { ns: "common" })}
            </Button>
          </div>
          {error && (
            <p
              id="shorten-link-error"
              role="alert"
              className="mt-2 px-2 text-left text-sm text-danger"
            >
              {serverMessage(error)}
            </p>
          )}
        </Form>
        {linkData?.id && <UnclaimedLink linkData={linkData} />}
      </div>
    </div>
  )
}
