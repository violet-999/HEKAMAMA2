import { useState } from 'react'
import type { Tab } from './Home'
import { processMessage } from '../lib/assistant'
import { Ico } from './Icons'

export default function ChatbotButton({ go, tab }: { go: (t: Tab) => void, tab: Tab }) {
  const [open, setOpen] = useState(false)
  const [msg, setMsg] = useState('')
  const [chat, setChat] = useState<{ role: string, text: string }[]>([])
  const [typing, setTyping] = useState(false)

  if (tab === 'ai') return null

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault()
    if (!msg.trim() || typing) return

    const userMsg = msg.trim()
    setChat(prev => [...prev, { role: 'user', text: userMsg }])
    setMsg('')
    setTyping(true)

    setTimeout(() => {
      const res = processMessage(userMsg)
      setChat(prev => [...prev, { role: 'assistant', text: res.text }])
      setTyping(false)
    }, 600)
  }

  return (
    <>
      {open && (
        <div className="cbp" role="dialog" aria-label="Mini Chat" style={{ position: 'fixed', bottom: 150, left: 20, width: 320, background: 'var(--surface)', borderRadius: 20, boxShadow: 'var(--shadow-lg)', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', overflow: 'hidden', zIndex: 100 }}>
          <div style={{ background: 'var(--brand-gradient)', color: 'white', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <b style={{ fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Ico name="sparkles" size={16} /> HekaMama
            </b>
            <button onClick={() => setOpen(false)} style={{ background: 'transparent', border: 0, color: 'white', cursor: 'pointer', padding: 4, display: 'inline-flex' }}>
              <Ico name="x" size={18} />
            </button>
          </div>

          <div style={{ height: 200, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {chat.length === 0 && <p className="mu" style={{ fontSize: 12, textAlign: 'center' }}>Muraho! Ni iki nshobora kugufashamo?</p>}
            {chat.map((m, i) => (
              <div key={i} className={`msg-wrapper ${m.role}`}>
                <div className="msg-bubble" style={{ fontSize: 13, padding: '8px 12px' }}>{m.text}</div>
              </div>
            ))}
            {typing && <div className="msg-wrapper assistant"><div className="msg-bubble" style={{ fontSize: 13, fontStyle: 'italic', background: 'transparent' }}>Arimo kwandika...</div></div>}
          </div>

          <form onSubmit={handleSend} style={{ padding: 8, borderTop: '1px solid var(--border)', display: 'flex', gap: 6 }}>
            <input value={msg} onChange={e => setMsg(e.target.value)} placeholder="Baza ikibazo..." style={{ margin: 0, padding: 10, fontSize: 13, borderRadius: 20 }} />
            <button type="submit" className="btn" style={{ width: 'auto', padding: '10px 12px', borderRadius: 20 }}>
              <Ico name="send" size={16} />
            </button>
          </form>

          <button onClick={() => { setOpen(false); go('ai') }} style={{ background: 'var(--surface-2)', border: 0, padding: 10, fontSize: 12, color: 'var(--accent)', cursor: 'pointer', fontWeight: 'bold', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            Fungura chat yuzuye <Ico name="arrow-up-right" size={14} />
          </button>
        </div>
      )}

      <button
        className="cb"
        aria-label="Fungura chatbot"
        onClick={() => setOpen(!open)}
        style={{ left: 20, right: 'auto', bottom: 150 }}
      >
        <Ico name="chat" size={24} strokeWidth={2.2} />
      </button>
    </>
  )
}