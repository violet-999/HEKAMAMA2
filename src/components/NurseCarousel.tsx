import { useRef, useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

type Nurse = {
  id: string
  display_name: string
  role: string
  district: string
  avatar_url?: string // Assuming you might store images in Supabase
}

export default function NurseCarousel() {
  const [nurses, setNurses] = useState<Nurse[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fetchNurses = async () => {
      // Keep your exact same database query
      const { data, error } = await supabase
        .from('profiles') 
        .select('id, display_name, role, district')
        .in('role', ['nurse', 'midwife'])

      if (!error && data && data.length > 0) {
        setNurses(data)
        setActiveId(data[0].id)
      }
      setLoading(false)
    }

    fetchNurses()
  }, [])

  // 🪄 THIS IS THE MAGIC FOR SWIPE & HAPTICS
  const handleScroll = () => {
    if (!containerRef.current || nurses.length === 0) return
    const container = containerRef.current
    // Find the exact center of the screen
    const containerCenter = container.scrollLeft + container.clientWidth / 2

    let closestId = null
    let minDistance = Infinity

    // Loop through all cards to see which one is closest to the center
    Array.from(container.children).forEach((child) => {
      const el = child as HTMLElement
      const elCenter = el.offsetLeft + el.clientWidth / 2
      const distance = Math.abs(containerCenter - elCenter)

      if (distance < minDistance) {
        minDistance = distance
        closestId = el.dataset.id || null
      }
    })

    // If the centered card changed, vibrate and update the active state
    if (closestId && closestId !== activeId) {
      setActiveId(closestId)
      
      // 📳 Haptic Feedback for Mobile (Android mostly, iOS 17.4+)
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(20) 
      }
    }
  }
    return (
    <div style={{ marginTop: 24 }}>
      <div className="row" style={{ marginBottom: 12 }}>
        <h3 style={{ margin: 0 }}>Abaganga bahari</h3>
        <span className="mu" style={{ fontSize: 12 }}>Swinga →</span>
      </div>

      <div ref={containerRef} onScroll={handleScroll} className="nurse-carousel">
        {nurses.map(nurse => {
          const isActive = activeId === nurse.id
          return (
            <div key={nurse.id} data-id={nurse.id} className={`nurse-card ${isActive ? 'active' : ''}`}>
              
              <div style={{ width: 70, height: 70, borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12, overflow: 'hidden' }}>
                {nurse.avatar_url ? (
                  <img src={nurse.avatar_url} alt={nurse.display_name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <span className="emoji-avatar" style={{ fontSize: 40 }}>
                    {nurse.role === 'midwife' ? '👩🏾‍⚕️' : '👨🏾‍⚕️'}
                  </span>
                )}
              </div>

              <b style={{ fontSize: 14, textAlign: 'center', lineHeight: 1.2 }}>{nurse.display_name}</b>
              
              <div style={{ marginTop: 'auto', paddingTop: 8 }}>
                <span className="pill" style={{ fontSize: 11, fontWeight: 'bold', padding: '4px 10px', background: isActive ? 'var(--accent)' : '#3b82f6', color: 'white' }}>
                  {nurse.role === 'midwife' ? 'Midwife' : 'Nurse'}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )

  if (loading) return <p className="mu">Turashakisha abaforomo...</p>
  if (nurses.length === 0) return null

  return (
    <div style={{ marginTop: 24 }}>
      <div className="row" style={{ marginBottom: 12 }}>
        <h3 style={{ margin: 0 }}>Abaganga bahari</h3>
        <span className="mu" style={{ fontSize: 12 }}>Swinga →</span>
      </div>

      {/* Attach the onScroll event to the container */}
      <div ref={containerRef} onScroll={handleScroll} className="nurse-carousel">
        {nurses.map(nurse => {
          const isActive = activeId === nurse.id
          return (
            <div key={nurse.id} data-id={nurse.id} className={`nurse-card ${isActive ? 'active' : ''}`}>
              
              {/* Avatar - Fallback to emoji if no image URL exists */}
              <div style={{ width: 70, height: 70, borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12, overflow: 'hidden' }}>
                {nurse.avatar_url ? (
                  <img src={nurse.avatar_url} alt={nurse.display_name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <span style={{ fontSize: 40 }}>{nurse.role === 'midwife' ? '👩🏾‍⚕️' : '👨🏾‍⚕️'}</span>
                )}
              </div>

              <b style={{ fontSize: 14, textAlign: 'center', lineHeight: 1.2 }}>{nurse.display_name}</b>
              
              <div style={{ marginTop: 'auto', paddingTop: 8 }}>
                <span className="pill" style={{ fontSize: 11, fontWeight: 'bold', padding: '4px 10px', background: isActive ? 'var(--accent)' : '#3b82f6', color: 'white' }}>
                  {nurse.role === 'midwife' ? 'Midwife' : 'Nurse'}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}