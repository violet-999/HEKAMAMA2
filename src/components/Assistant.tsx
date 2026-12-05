import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { processMessage } from '../lib/assistant'
import { requireUserId } from '../lib/auth'
import { Ico } from './Icons'

type M = { role: 'user' | 'assistant'; content: string; urgency?: string; image?: string }

export default function Assistant() {
  const [msgs, setMsgs] = useState<M[]>([])
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(true)
  const [typing, setTyping] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('role,content,urgency,created_at')
        .order('created_at', { ascending: true })
        .limit(50)
      
      if (!error && data?.length) setMsgs(data as M[])
      setLoading(false)
    })()
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [msgs, typing])

  async function send(e: React.FormEvent) {
    e.preventDefault()
    if (!q.trim() || typing) return

    const userText = q.trim()
    const userMsg: M = { role: 'user', content: userText }
    setMsgs(m => [...m, userMsg])
    setQ('')
    setTyping(true)

    setTimeout(async () => {
      const result = processMessage(userText)
      const aiMsg: M = { 
        role: 'assistant', 
        content: result.text, 
        urgency: result.urgency,
        image: result.image 
      }
      
      setMsgs(m => [...m, aiMsg])
      setTyping(false)

      const userId = await requireUserId()
      if (userId) {
        await supabase.from('chat_messages').insert([
          { user_id: userId, role: 'user', content: userMsg.content },
          { user_id: userId, role: 'assistant', content: aiMsg.content, urgency: aiMsg.urgency },
        ])
      }
    }, 800)
  }

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)', padding: 0, overflow: 'hidden' }}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', background: 'var(--surface)', zIndex: 10 }}>
        <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ background: 'var(--accent)', color: 'white', padding: 6, borderRadius: '50%', display: 'flex' }}>
            <Ico name="chat" size={18} />
          </span>
          Umufasha
        </h2>
        <p className="mu" style={{ margin: '4px 0 0 0', fontSize: 12 }}>Impuguke Heritier · Online</p>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {loading && <p className="mu" style={{ textAlign: 'center' }}>Turashakisha ibiganiro byawe…</p>}
        {!loading && msgs.length === 0 && (
          <p className="mu" style={{ textAlign: 'center', marginTop: 40 }}>Muraho! Ndi Impuguke Heritier. Baza ikibazo cyawe ku buzima cyangwa ubwenge.</p>
        )}
        
        {msgs.map((m, i) => (
          <div key={i} className={`msg-wrapper ${m.role}`}>
            <div className="msg-bubble">
              {m.urgency === 'red' && (
                <span style={{ display: 'block', color: '#ef4444', fontWeight: 'bold', fontSize: 12, marginBottom: 4 }}>
                  ⚠️ BYIHUTIRWA
                </span>
              )}
              {m.urgency === 'amber' && (
                <span style={{ display: 'block', color: '#f59e0b', fontWeight: 'bold', fontSize: 12, marginBottom: 4 }}>
                  ⚠️ REBA UMUGANGA
                </span>
              )}
              
              {/* Render the educational image if one exists */}
              {m.image && (
                <img 
                  src={m.image} 
                  alt="Inyigisho" 
                  style={{ width: '100%', borderRadius: 8, marginBottom: 8, border: '1px solid var(--border)' }} 
                  onError={(e) => (e.currentTarget.style.display = 'none')} // Hide if image fails to load
                />
              )}
              
              <p style={{ margin: 0 }}>{m.content}</p>
            </div>
          </div>
        ))}

        {typing && (
          <div className="msg-wrapper assistant">
            <div className="msg-bubble" style={{ fontStyle: 'italic', color: 'var(--muted)' }}>
              Impuguke Heritier arimo kwandika...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={send} style={{ display: 'flex', gap: 8, padding: 16, borderTop: '1px solid var(--border)', background: 'var(--surface)' }}>
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Andika ikibazo cyawe hano..."
          style={{ margin: 0, flex: 1, borderRadius: 24 }}
        />
        <button type="submit" className="btn" style={{ width: 'auto', borderRadius: '50%', padding: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }} disabled={typing}>
          <Ico name="send" size={20} />
        </button>
      </form>
    </div>
  )
}