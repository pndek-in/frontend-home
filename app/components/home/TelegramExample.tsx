import { useRef, useEffect } from "react"
// @ts-ignore
import { gsap } from "gsap/dist/gsap.js"
// @ts-ignore
import { ScrollTrigger } from "gsap/dist/ScrollTrigger.js"
import { useTranslation } from "react-i18next"

import { ButtonLink } from "~/components/shared"
import PhoneFrame from "~/assets/phone-frame.svg"
import BotLogo from "~/assets/bot-logo.png"

export default function TelegramExample() {
  const { t } = useTranslation("home")

  // The bot itself only speaks English
  const bubblesData = [
    { type: "human", text: <strong>/create</strong> },
    { type: "bot", text: "Input your URL" },
    { type: "human", text: "my.long.url/that-is-very-long" },
    {
      type: "bot",
      text: (
        <>
          Your short link is:
          <br />
          <strong>pndek.in/xxxxx</strong>
        </>
      )
    }
  ]

  const bubbleRefs = useRef<HTMLElement[]>([])

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const media = gsap.matchMedia()

    media.add("(prefers-reduced-motion: no-preference)", () => {
      bubbleRefs.current.forEach((bubble) => {
        const isBot = bubble.getAttribute("data-type") === "bot"
        gsap.fromTo(
          bubble,
          { autoAlpha: 0, x: isBot ? -30 : 30, y: 0 }, // Starting state
          {
            autoAlpha: 1, // Fully opaque
            x: 0, // Original position on the x-axis
            y: 0, // Original position on the y-axis
            duration: 1, // Animation duration
            scrollTrigger: {
              trigger: bubble,
              start: "top bottom-=100",
              toggleActions: "play none none none"
            }
          }
        )
      })
    })

    return () => media.revert()
  }, [])

  const addToRefs = (el: HTMLElement | null) => {
    if (el && !bubbleRefs.current.includes(el)) {
      bubbleRefs.current.push(el)
    }
  }

  const getBubbleStyle = (type: string) =>
    type === "bot"
      ? "self-start bg-surface-raised text-fg border-line rounded-tl-3xl rounded-br-3xl rounded-tr-3xl"
      : "self-end bg-brand text-fg-onbrand border-brand rounded-tr-3xl rounded-bl-3xl rounded-tl-3xl"

  return (
    <div className="px-5 py-20">
      <div className="mx-auto grid w-full max-w-5xl items-center gap-10 overflow-hidden rounded-card border border-line bg-subtle px-5 pt-10 md:grid-cols-2 md:px-12">
        <div className="flex flex-col items-start md:pb-10">
          <h2 className="mb-2 text-balance text-2xl font-bold tracking-tight md:text-3xl">
            {t("bot-preview-title")}
          </h2>
          <p className="mb-6 text-pretty text-base text-fg-muted">
            {t("bot-preview-desc")}
          </p>
          <ButtonLink
            to="https://t.me/pndekin_bot"
            target="_blank"
            rel="noreferrer"
          >
            {t("bot-preview-cta")}
          </ButtonLink>
        </div>

        {/* The panel crops the phone, so the chat fills what is visible */}
        <div className="h-[400px] overflow-hidden justify-self-center">
          <div className="relative h-[608px] w-[300px] rounded-[60px] bg-surface-sunken">
            <div className="absolute top-0 flex h-24 w-full items-end gap-2 rounded-t-[60px] bg-surface px-7 py-3 shadow-md">
              <img
                src={BotLogo}
                alt=""
                className="h-7 w-7 rounded-full border border-line"
              />
              <p className="font-bold text-fg">pndek.in Bot</p>
            </div>
            <div
              style={{ backgroundImage: `url("${PhoneFrame}")` }}
              className="relative flex h-full flex-col gap-3 bg-contain bg-no-repeat px-6 pt-32"
            >
              {bubblesData.map((bubble, index) => (
                <div
                  key={index}
                  ref={addToRefs}
                  data-type={bubble.type}
                  className={`border px-4 py-2 ${getBubbleStyle(bubble.type)}`}
                >
                  {bubble.text}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
