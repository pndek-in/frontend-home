import { useEffect, useState } from "react"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from "chart.js"
import { Line } from "react-chartjs-2"

import { Card } from "~/components/ui/card"

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

type DashboardTotalVisitorProps = {
  label: string
  labels: string[]
  data: number[]
  title: string
  isVerified: boolean
}

export default function DashboardTotalVisitor({
  label,
  labels,
  data,
  title,
  isVerified
}: DashboardTotalVisitorProps) {
  // Resolve the themed accent color from CSS tokens so the chart flips with
  // light/dark, also when the theme is toggled while the chart is shown.
  const [accent, setAccent] = useState("#111111")
  useEffect(() => {
    const root = document.documentElement
    const readAccent = () => {
      const value = getComputedStyle(root).getPropertyValue("--accent").trim()
      if (value) setAccent(value)
    }
    readAccent()

    const observer = new MutationObserver(readAccent)
    observer.observe(root, { attributeFilter: ["data-theme"] })
    return () => observer.disconnect()
  }, [])

  const chartData = {
    labels,
    datasets: [
      {
        label,
        data,
        borderColor: accent,
        backgroundColor: `${accent}1a`,
        pointBackgroundColor: accent,
        fill: true,
        tension: 0.35
      }
    ]
  }

  const options = {
    responsive: true,
    plugins: {
      legend: {
        display: false
      }
    }
  }

  return (
    <Card elevation="raised">
      <Card.Header title={title} />
      <Card.Body className="pt-0">
        <div className={isVerified ? "" : "select-none blur-xs"}>
          <Line options={options} data={chartData} />
        </div>
      </Card.Body>
    </Card>
  )
}
