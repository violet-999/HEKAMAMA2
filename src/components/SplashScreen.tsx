import { useEffect } from 'react'

export default function SplashScreen({ onFinish }: { onFinish: () => void }) {
  useEffect(() => {
    // Wait for 3.5 seconds, then tell the app to load
    const timer = setTimeout(() => {
      onFinish()
    }, 3500)

    return () => clearTimeout(timer)
  }, [onFinish])

  return (
    <div className="splash-container">
      <img src="/logo.png" alt="HekaMama" className="splash-logo" />
    </div>
  )
}