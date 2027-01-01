import { useTranslation } from "react-i18next"
import dayjs from "dayjs"
import "dayjs/locale/id.js"

type Content = {
  type: "paragraph" | "list"
  text: string
  childs?: string[]
}

type Article = {
  title: string
  contents: Content[]
}

type ArticleProps = {
  title: string
  articles: Article[]
  latestUpdate?: string
}

export default function Article({
  title,
  articles,
  latestUpdate
}: ArticleProps) {
  const { t, i18n } = useTranslation()
  const latestUpdateDate = dayjs(latestUpdate)
    .locale(i18n.language)
    .format("D MMMM YYYY")

  return (
    <>
      <h1 className="text-2xl font-bold mb-10 text-balance text-fg sm:text-3xl">
        {title}
      </h1>
      {articles.map((article, iArticle) => (
        <div key={iArticle} className="mb-8">
          {article.title && (
            <h2 className="text-xl font-bold mb-4 text-fg">
              {article.title}
            </h2>
          )}
          <ul>
            {article.contents.map((content, iContent) => (
              <li
                key={`${iArticle}-${iContent}`}
                className={`text-base leading-relaxed text-fg mb-4 ${
                  content.type === "list" ? "list-disc ml-5" : ""
                }`}
              >
                <span dangerouslySetInnerHTML={{ __html: content.text }} />
                {content.childs && (
                  <ul className="mt-3">
                    {content.childs.map((child, iChild) => (
                      <li
                        key={`${iArticle}-${iContent}-${iChild}`}
                        className="mb-2 list-disc ml-5"
                        dangerouslySetInnerHTML={{ __html: child }}
                      />
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}

      {latestUpdate && (
        <p className="text-sm text-fg mt-8">
          {t("last-updated")}: {latestUpdateDate}
        </p>
      )}
    </>
  )
}
