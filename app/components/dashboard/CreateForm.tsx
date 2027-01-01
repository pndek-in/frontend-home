import { Form, useOutletContext } from "react-router"
import { useState, useEffect, useRef } from "react"
import { useTranslation } from "react-i18next"

import { Input, Button, CalendarTimePicker } from "~/components/shared"
import { Field } from "~/components/ui/field"
import { Tooltip } from "~/components/ui/tooltip"
import { Checkbox } from "~/components/ui/checkbox"

type CreateFormProps = {
  actionData?: { success: boolean }
}

export default function CreateForm({ actionData }: CreateFormProps) {
  const { t } = useTranslation("dashboard")
  const [isAddConfigShown, setIsAddConfigShown] = useState(false)
  const context = useOutletContext() as any

  const $form = useRef<HTMLFormElement>(null)

  useEffect(
    function resetFormOnSuccess() {
      if (actionData?.success) {
        setIsAddConfigShown(false)
        $form.current?.reset()
      }
    },
    [actionData]
  )

  const handleAddConfig = () => {
    setIsAddConfigShown(!isAddConfigShown)
  }

  const ConfigToggle = (
    <Checkbox
      name="addConfig"
      id="addConfig"
      onChange={handleAddConfig}
      disabled={!context?.user?.isVerified}
      checked={isAddConfigShown}
      label={t("additional-config")}
    />
  )

  return (
    <Form
      method="post"
      action="/dashboard/links?status=active"
      className="flex flex-col gap-4 rounded-card border border-line bg-surface p-4 shadow-token sm:p-5"
      ref={$form}
    >
      <div className="flex w-full rounded-card border border-line bg-app p-2">
        <Input
          placeholder={t("long-link-placeholder", { ns: "common" })}
          aria-label={t("long-link-placeholder", { ns: "common" })}
          name="link"
          required
          variant="group"
          className="border-none shadow-none"
        />
        <Button type="submit" isGroup name="intent" value="create">
          {t("shorten", { ns: "common" })}
        </Button>
      </div>

      <div className="flex items-center">
        {context.user?.isVerified ? (
          ConfigToggle
        ) : (
          <Tooltip content={t("tooltip-need-verify-first")}>
            {ConfigToggle}
          </Tooltip>
        )}
      </div>

      {isAddConfigShown ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={t("description")} htmlFor="create-description">
            <Input
              id="create-description"
              placeholder={t("placeholder-input-url-description")}
              name="description"
            />
          </Field>
          <Field label={t("expires")}>
            <CalendarTimePicker label={t("expires")} name="expiredAt" />
          </Field>
          <Field
            label={t("secret-code")}
            htmlFor="create-secret-code"
            hint={
              <span id="create-secret-code-hint">
                {t("tooltip-input-url-secret-code")}
              </span>
            }
            className="sm:col-span-2"
          >
            <Input
              id="create-secret-code"
              aria-describedby="create-secret-code-hint"
              placeholder={t("placeholder-input-url-secret-code")}
              autoComplete="new-password"
              name="secretCode"
              type="password"
            />
          </Field>
        </div>
      ) : null}
    </Form>
  )
}
