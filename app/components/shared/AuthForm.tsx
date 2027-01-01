import { Form } from "react-router"
import { useTranslation } from "react-i18next"

import { Button, Input } from "~/components/shared"
import { Alert } from "~/components/ui/alert"
import { Field } from "~/components/ui/field"
import useServerMessage from "~/utils/useServerMessage"

type AuthFormProps = {
  actionData?: {
    errors?: {
      email?: string
      password?: string
      toast?: string
    }
  }
  type: string
}

export default function AuthForm({
  actionData,
  type = "login"
}: AuthFormProps) {
  const { t } = useTranslation("auth")
  const translateMessage = useServerMessage()

  return (
    <div className=" text-center">
      <h1 className=" text-2xl sm:text-3xl font-extrabold mb-4 text-fg">
        {type === "login" ? t("login-form-title") : t("register-form-title")}
      </h1>
      {type === "login" ? (
        <div className=" flex flex-col items-center p-1 sm:p-5">
          <Form id="auth-form" method="post" className=" flex w-full">
            <div className="w-full flex flex-col items-stretch justify-start gap-4 text-left">
              {actionData?.errors?.toast ? (
                <Alert tone="danger" role="alert" className="text-left">
                  {translateMessage(actionData.errors.toast)}
                </Alert>
              ) : null}
              <Field
                label={t("input-email")}
                htmlFor="email"
                error={
                  actionData?.errors?.email && (
                    <span id="email-error">
                      {translateMessage(actionData.errors.email)}
                    </span>
                  )
                }
              >
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  isError={!!actionData?.errors?.email}
                  aria-describedby={
                    actionData?.errors?.email ? "email-error" : undefined
                  }
                />
              </Field>
              <Field
                label={t("input-password")}
                htmlFor="password"
                error={
                  actionData?.errors?.password && (
                    <span id="password-error">
                      {translateMessage(actionData.errors.password)}
                    </span>
                  )
                }
              >
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  isError={!!actionData?.errors?.password}
                  aria-describedby={
                    actionData?.errors?.password ? "password-error" : undefined
                  }
                />
              </Field>
              <Button id="submit-form" type="submit" isBlock className="mt-3">
                {t("login-button")}
              </Button>
            </div>
          </Form>
        </div>
      ) : null}
    </div>
  )
}
