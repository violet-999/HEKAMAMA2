import { useEffect, useState, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { Ico } from './Icons'
import { calculatePregnancyDetails } from '../lib/pregnancy'

type NotificationData = {
  id: string
  title: string
  body: string
  is_read: boolean
  created_at: string
}

export default function Notifications() {
  const [notifications, setNotifications] = useState<NotificationData[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Request browser permission for device notifications
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }

    loadAndCheckReminders()

    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const loadAndCheckReminders = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // 1. Fetch current notifications
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20)
    
    if (data) setNotifications(data)

    // 2. Check for smart reminders
    const todayStr = new Date().toISOString().split('T')[0]
    const role = user.user_metadata?.role

    // --- A. MENSTRUATION REMINDER (Girls) ---
    if (role === 'girl') {
      const { data: logs } = await supabase.from('cycle_logs').select('start_date').eq('user_id', user.id).order('start_date', { ascending: false }).limit(1)
      
      if (logs && logs.length > 0) {
        const lastStart = new Date(logs[0].start_date)
        const nextExpected = new Date(lastStart)
        nextExpected.setDate(nextExpected.getDate() + 28) // Assume 28-day cycle
        
        const diffDays = Math.floor((nextExpected.getTime() - new Date().getTime()) / (1000 * 3600 * 24))

        // If expected today or tomorrow
        if (diffDays === 0 || diffDays === 1) {
          await triggerReminder(
            user.id, 
            "Icyibukiso cy'imihango", 
            "Umunsi wa mihango yawe uregereje. Wibuke gutegura no kujyana impapuro zisukura (pads) aho ujya."
          )
        }
      }
    }

    // --- B. BABY MATERIALS REMINDER (Mothers) ---
    if (role === 'mother' || role === 'husband') {
      const { data: preg } = await supabase.from('pregnancy_profiles').select('*').eq('user_id', user.id).single()
      
      if (preg) {
        const details = calculatePregnancyDetails(preg)
        
        // If she is 36 weeks or more (last month)
        if (details.weeks >= 36) {
          await triggerReminder(
            user.id, 
            "Icyibukiso cyo kubyara", 
            "Igihe cyo kubyara kiregereje cyane. Wibuke gutegura igikapu cy'ibikoresho by'umwana wawe n'ibyo uzajyana ku bitaro."
          )
        }
      }
    }
  }

  // Helper to save to DB and push device notification
  const triggerReminder = async (userId: string, title: string, body: string) => {
    // Check if we already sent this exact notification today to avoid spamming
    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)

    const { data: existing } = await supabase
      .from('notifications')
      .select('id')
      .eq('user_id', userId)
      .eq('title', title)
      .gte('created_at', todayStart.toISOString())
      .limit(1)

    if (existing && existing.length > 0) return // Already sent today

    // Save to Database
    const { data } = await supabase.from('notifications').insert({
      user_id: userId,
      title,
      body
    }).select().single()

    if (data) {
      setNotifications(prev => [data, ...prev])
      
      // Push to Device
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, { body, icon: '/logo.png' })
      }
    }
  }

  const markAsRead = async (id: string) => {
    await supabase.from('notifications').update({ is_read: true }).eq('id', id)
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n))
  }

  const unreadCount = notifications.filter(n => !n.is_read).length

  return (
    <div style={{ position: 'relative' }} ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        style={{ 
          background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '50%', 
          width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', 
          color: 'var(--text-dark)', position: 'relative' 
        }}
      >
        <Ico name="bell" size={20} />
        {unreadCount > 0 && (
          <span style={{ 
            position: 'absolute', top: -2, right: -2, background: 'var(--accent)', 
            color: 'white', fontSize: 10, fontWeight: 'bold', width: 18, height: 18, 
            display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%' 
          }}>
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div style={{ 
          position: 'absolute', top: 55, right: 0, width: 300, background: 'var(--surface)', 
          border: '1px solid var(--border)', borderRadius: 16, boxShadow: '0 8px 24px rgba(0,0,0,0.15)', 
          zIndex: 100, overflow: 'hidden' 
        }}>
          <div style={{ padding: 12, borderBottom: '1px solid var(--border)', fontWeight: 'bold' }}>
            Ibyibukiso n'imenyesha
          </div>
          <div style={{ maxHeight: 300, overflowY: 'auto' }}>
            {notifications.length === 0 ? (
              <p className="mu" style={{ padding: 16, textAlign: 'center' }}>Nta menyesha arahari.</p>
            ) : (
              notifications.map(n => (
                <div 
                  key={n.id} 
                  onClick={() => markAsRead(n.id)}
                  style={{ 
                    padding: 12, borderBottom: '1px solid var(--border)', cursor: 'pointer',
                    background: n.is_read ? 'transparent' : 'var(--primary-light)'
                  }}
                >
                  <b style={{ fontSize: 13, display: 'block', color: 'var(--text-dark)' }}>{n.title}</b>
                  <p className="mu" style={{ margin: '4px 0 0', fontSize: 12 }}>{n.body}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}