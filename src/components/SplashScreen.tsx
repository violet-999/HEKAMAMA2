import { useEffect } from 'react'

export default function SplashScreen({ onFinish }: { onFinish: () => void }) {
  useEffect(() => {
    // Show the logo for 3 seconds
    const timer = setTimeout(() => {
      onFinish()
    }, 3000)

    return () => clearTimeout(timer)
  }, [onFinish])

  return (
    <div className="splash-container">
      <img src="/logo.png" alt="HekaMama" className="splash-logo" />
    </div>
  )
}