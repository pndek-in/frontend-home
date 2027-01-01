import { useNavigation } from "react-router"
import LoadingBar from "react-top-loading-bar"
import { useEffect, useState } from "react"

export default function GlobalLoading() {
  const navigation = useNavigation()
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let intervalId: NodeJS.Timeout | null = null

    if (navigation.state !== "idle") {
      setProgress(10) // Initial progress when loading starts
      intervalId = setInterval(() => {
        setProgress((prevProgress) =>
          prevProgress < 90 ? prevProgress + 10 : prevProgress
        )
      }, 100)
    } else {
      // Complete the progress when loading finishes, if it ever started
      setProgress((prevProgress) => (prevProgress > 0 ? 100 : 0))
    }

    return () => {
      if (intervalId) clearInterval(intervalId)
    }
  }, [navigation.state])

  return (
    <LoadingBar
      color="var(--accent)"
      progress={progress}
      onLoaderFinished={() => setProgress(0)}
    />
  )
}
