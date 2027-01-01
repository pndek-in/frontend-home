import type { MetaFunction } from "react-router"
import { useTranslation } from "react-i18next"

import { Article } from "~/components/shared"

type Content = {
  type: "paragraph" | "list"
  text: string
  childs?: string[]
}

type Article = {
  title: string
  contents: Content[]
}

export const handle = {
  i18n: ["meta", "about"]
}

export const meta: MetaFunction = () => {
  const { t } = useTranslation("meta")

  return [
    { title: t("meta-about-title") },
    { name: "description", content: t("meta-about-desc") }
  ]
}

export default function About() {
  const { t } = useTranslation("about")
  const articles: Article[] = [
    {
      title: "",
      contents: [
        {
          type: "paragraph",
          text: t("about-pndek-in")
        },
        {
          type: "paragraph",
          text: t("stacks"),
          childs: [
            "Remix",
            "Tailwind CSS",
            "Telegram Bot API",
            "Express",
            "Google Safe Browsing API",
            "PostgreSQL",
            "Redis",
          ]
        },
        {
          type: "paragraph",
          text: t("inquiry")
        }
      ]
    }
  ]

  return (
    <main className="mx-auto min-h-screen w-full max-w-[70ch] px-4 py-10 sm:py-20">
      <Article
        title={`${t("about", { ns: "common" })} pndek.in`}
        articles={articles}
      />
    </main>
  )
}
