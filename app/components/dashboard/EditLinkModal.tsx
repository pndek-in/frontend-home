import { useState, useEffect, useRef } from "react"
import { useTranslation } from "react-i18next"
import { Form } from "react-router"

import { Input, Button, CalendarTimePicker } from "~/components/shared"
import { Dialog } from "~/components/ui/dialog"
import { Field } from "~/components/ui/field"
import { Checkbox } from "~/components/ui/checkbox"
import { dateHelper } from "~/utils/helpers"

type EditLinkProps = {
  onClose: () => void
  actionData?: { success: boolean }
  data: {
    linkId: number
    path: string
    url: string
    description?: string
    expiredAt?: number
  }
}

/** Render only while open, so the fields start from the link's current values. */
export default function EditLink({ data, actionData, onClose }: EditLinkProps) {
  const { t } = useTranslation("dashboard")
  const [isEditSecretCode, setIsEditSecretCode] = useState(false)

  // Ignore the result of whatever was submitted before this was opened
  const previousActionData = useRef(actionData)
  useEffect(() => {
    if (actionData === previousActionData.current) return
    previousActionData.current = actionData
    if (actionData?.success) onClose()
  }, [actionData, onClose])

  return (
    <Dialog
      open
      onClose={onClose}
      size="md"
      title={t("edit-link")}
      closeLabel={t("close", { ns: "common" })}
      description={<span className="break-all">{data.url}</span>}
    >
      <Form
        id={`edit-link-${data.linkId}`}
        method="post"
        action="/dashboard/links?status=active"
        className="space-y-4 pt-4 pb-6"
      >
        <input type="hidden" name="linkId" value={data.linkId} />

        <Field label={t("short-link")} htmlFor={`edit-path-${data.linkId}`}>
          <Input
            id={`edit-path-${data.linkId}`}
            prefix="pndek.in/"
            name="path"
            required
            defaultValue={data.path}
          />
        </Field>

        <Field label={t("description")} htmlFor={`edit-desc-${data.linkId}`}>
          <Input
            id={`edit-desc-${data.linkId}`}
            placeholder={t("placeholder-input-url-description")}
            name="description"
            defaultValue={data.description || ""}
          />
        </Field>

        <Field label={t("expires")}>
          <CalendarTimePicker
            label={t("expires")}
            name="expiredAt"
            defaultValue={
              data.expiredAt
                ? dateHelper.unixTimestampToDate(data.expiredAt)
                : null
            }
          />
        </Field>

        <Checkbox
          id={`editSecretCode-${data.linkId}`}
          name="editSecretCode"
          label={t("change-secret-code")}
          checked={isEditSecretCode}
          onChange={() => setIsEditSecretCode(!isEditSecretCode)}
        />

        {isEditSecretCode && (
          <Field
            label={t("secret-code")}
            htmlFor={`edit-secret-code-${data.linkId}`}
            hint={
              <span id={`edit-secret-code-hint-${data.linkId}`}>
                {t("hint-change-secret-code")}
              </span>
            }
          >
            <Input
              id={`edit-secret-code-${data.linkId}`}
              aria-describedby={`edit-secret-code-hint-${data.linkId}`}
              name="secretCode"
              type="password"
              autoComplete="new-password"
            />
          </Field>
        )}

        <Button
          id={`submit-form-edit-link-${data.linkId}`}
          type="submit"
          name="intent"
          value="edit"
          isBlock
        >
          {t("save")}
        </Button>
      </Form>
    </Dialog>
  )
}
