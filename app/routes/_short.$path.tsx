import { redirect, data, useParams, useLoaderData, useActionData, Form } from "react-router"
import { useState, useEffect } from "react"
import { useTranslation } from "react-i18next"
import type {
  ActionFunctionArgs,
  MetaFunction,
  LoaderFunctionArgs
} from "react-router"
import { visitorCookie } from "~/services/cookies.server"
import { fetchMetadata } from "~/services/preview.server"
import { Button, Input } from "~/components/shared"
import { Field } from "~/components/ui/field"
import { findUniqueLink } from "~/server/services/link.server"

export const handle = {
  i18n: ["common", "meta"]
}

export const meta: MetaFunction<typeof loader> = ({ loaderData }) => {
  const { t } = useTranslation("meta")
  if (!loaderData) {
    return [
      { title: t("meta-home-title") },
      { name: "description", content: t("meta-home-desc") }
    ]
  }

  const { response } = loaderData
  if (response.hasSecretCode) {
    return [
      { title: t("meta-home-title") },
      { name: "description", content: t("meta-home-desc") }
    ]
  } else {
    if (response.metaData) {
      return [
        { title: response.metaData.title },
        { name: "description", content: response.metaData.description },
        { property: "og:type", content: "website" },
        { property: "og:title", content: response.metaData.title },
        { property: "og:description", content: response.metaData.description },
        { property: "og:image", content: response.metaData.image || "" },
        { property: "og:url", content: response.url },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: response.metaData.title },
        { name: "twitter:description", content: response.metaData.description },
        { name: "twitter:image", content: response.metaData.image || "" },
        { name: "twitter:url", content: response.url }
      ]
    }

    return [
      { title: t("meta-home-title") },
      { name: "description", content: `Redirect to ${response.url}` }
    ]
  }
}

async function getVisitor(request: Request): Promise<string> {
  const { visitor } =
    (await visitorCookie.parse(request.headers.get("Cookie"))) || {}

  if (visitor) return visitor

  const now = Date.now()
  const randomString = Math.random().toString(36).substring(2, 7)
  return `${now}${randomString}`
}

function getIpAddress(request: Request): string {
  return (
    request.headers.get("x-forwarded-for") ||
    request.headers.get("x-real-ip") ||
    "127.0.0.1"
  )
}

export const action = async ({ request, url }: ActionFunctionArgs) => {
  const formData = await request.formData()
  const secretCode = (formData.get("secretCode") as string) || ""
  const path = url.pathname.split("/").pop() || ""
  const source = url.searchParams.get("s") || "web"
  const visitor = await getVisitor(request)
  const userAgent = request.headers.get("user-agent") || "node-fetch"
  const ipAddress = getIpAddress(request)

  const headers = new Headers()
  headers.append(
    "Set-Cookie",
    await visitorCookie.serialize({ visitor })
  )

  try {
    const response = await findUniqueLink({
      path,
      unlock: true,
      body: {
        referrer: request.headers.get("referer"),
        source,
        secretCode,
        visitor
      },
      userAgent,
      ipAddress
    })

    return redirect(response.data.url!, { headers })
  } catch (err: any) {
    // A wrong or missing code can be corrected in the form
    if (err.status === 400) {
      return data({ isCodeInvalid: true }, { status: 400, headers })
    }

    throw new Response("", {
      status: err.status || 500,
      statusText: err.message,
      headers
    })
  }
}

export async function loader({ request, url }: LoaderFunctionArgs) {
  const path = url.pathname.split("/").pop() || ""
  const source = url.searchParams.get("s") || "web"
  const visitor = await getVisitor(request)
  const userAgent = request.headers.get("user-agent") || "node-fetch"
  const ipAddress = getIpAddress(request)

  const headers = new Headers()
  headers.append(
    "Set-Cookie",
    await visitorCookie.serialize({ visitor })
  )

  try {
    const response = await findUniqueLink({
      path,
      unlock: false,
      body: {
        referrer: request.headers.get("referer"),
        source,
        visitor
      },
      userAgent,
      ipAddress
    })

    let metaData = null
    if (response.data.url) {
      metaData = await fetchMetadata(response.data.url)
    }

    return data(
      {
        response: {
          url: response.data.url,
          hasSecretCode: response.data.hasSecretCode,
          metaData
        }
      },
      { headers }
    )
  } catch (err: any) {
    throw new Response("", {
      status: err.status || 500,
      statusText: err.message,
      headers
    })
  }
}

export default function Redirect() {
  const { t } = useTranslation("common")
  const params = useParams()
  const unique = params.path
  const { response } = useLoaderData<typeof loader>()
  const isCodeInvalid = useActionData<typeof action>()?.isCodeInvalid

  const COUNTDOWN = 5
  const [countdown, setCountdown] = useState(COUNTDOWN)
  const [redirectFailed, setRedirectFailed] = useState(false)

  useEffect(() => {
    // Locked links have no URL until they are unlocked
    if (!response.url) return

    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    } else {
      window.location.href = response.url

      const fallbackTimer = setTimeout(() => setRedirectFailed(true), 2000)
      return () => clearTimeout(fallbackTimer)
    }
  }, [countdown, response.url])

  if (response.hasSecretCode) {
    return (
      <main className="min-h-[calc(100vh-64px-60px)] flex justify-center items-center">
        <div className=" max-w-96 mx-auto p-4">
          <h1 className="text-2xl font-bold mb-4">
            {t("secret-code-required")}
          </h1>
          <Form
            id="secret-code-form"
            method="post"
            action={`/${unique}`}
            className=" flex w-full flex-col"
          >
            <Field
              error={
                isCodeInvalid && (
                  <span id="secret-code-error">{t("secret-code-invalid")}</span>
                )
              }
            >
              <div className="w-full flex">
                <Input
                  aria-label={t("secret-code-placeholder", { ns: "common" })}
                  isError={isCodeInvalid}
                  aria-describedby={
                    isCodeInvalid ? "secret-code-error" : undefined
                  }
                  autoComplete="off"
                  required
                  placeholder={t("secret-code-placeholder", { ns: "common" })}
                  name="secretCode"
                  type="password"
                  variant="group"
                />
                <Button type="submit" isGroup>
                  {t("unlock-link", { ns: "common" })}
                </Button>
              </div>
            </Field>
          </Form>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-[calc(100vh-64px-60px)] flex justify-center items-center">
      <div className="max-w-96 mx-auto p-4 text-center">
        <p className="mb-4 text-lg">
          {t("redirecting")}:{" "}
          <a
            href={response.url ?? undefined}
            className="break-all font-semibold text-brand-text hover:underline"
          >
            {response.url}
          </a>
        </p>
        <p className="text-lg font-bold mb-3">
          {t("redirect-countdown", { seconds: countdown })}
        </p>
        {redirectFailed && (
          <p className="text-fg-muted">{t("redirect-failed")}</p>
        )}
      </div>
    </main>
  )
}
