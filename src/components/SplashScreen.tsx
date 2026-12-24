import { useEffect } from 'react'

export default function SplashScreen({ onFinish }: { onFinish: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onFinish, 2800)
    return () => clearTimeout(timer)
  }, [onFinish])

  return (
    <div className="splash-container">
      <div className="splash-logo-badge">
        <img src="/logo.png" alt="HekaMama" />
      </div>
      <h1 className="splash-brand">HekaMama</h1>
      <p className="splash-tagline">Ubuzima bw'umubyeyi n'umwana</p>
      <div className="splash-shimmer" />
    </div>
  )
}