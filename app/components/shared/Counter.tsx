import { useState, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { round } from "jalutils"

import { numberHelper } from "~/utils/helpers"

type CounterProps = {
  total: number
}

const DURATION = 1000 // ms it takes to count from 0 to total

const Counter = ({ total }: CounterProps) => {
  const { i18n } = useTranslation()
  const [count, setCount] = useState(0)

  useEffect(() => {
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches
      ? 1
      : DURATION
    const start = performance.now()
    let frame: number

    const animate = () => {
      const progress = Math.min(1, (performance.now() - start) / duration)
      setCount(round(total * (1 - (1 - progress) ** 4)))
      if (progress < 1) frame = requestAnimationFrame(animate)
    }
    frame = requestAnimationFrame(animate)

    return () => cancelAnimationFrame(frame)
  }, [total])

  return <>{numberHelper.formatNumber(count, i18n.language)}</>
}

export default Counter
