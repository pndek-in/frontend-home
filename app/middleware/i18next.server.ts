import Backend from "i18next-fs-backend"
import { resolve } from "node:path"
import { initReactI18next } from "react-i18next"
import { createI18nextMiddleware } from "remix-i18next"
import i18n from "~/i18n" // your i18n configuration file
import { getLocale as getLocaleFromCookie } from "~/utils/helpers"

export const [i18nextMiddleware, getLocale, getInstance] =
  createI18nextMiddleware({
    detection: {
      supportedLanguages: i18n.supportedLngs,
      fallbackLanguage: i18n.fallbackLng,
      // The language picker stores the choice in a plain (unsigned) cookie
      findLocale: async ({ request }) => getLocaleFromCookie(request) ?? null
    },
    i18next: {
      ...i18n,
      // The routes aren't known yet when the middleware runs, so load them all
      ns: i18n.namespaces,
      backend: { loadPath: resolve("./public/locales/{{lng}}/{{ns}}.json") }
    },
    plugins: [initReactI18next, Backend]
  })
