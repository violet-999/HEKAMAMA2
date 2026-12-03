import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { processMessage } from '../lib/assistant'
import { requireUserId } from '../lib/auth'
import { Ico } from './Icons'

type M = { role: 'user' | 'assistant'; content: string; urgency?: string }

const INTRO: M = {
  role: 'assistant',
  content: 'Muraho! Ndi Impuguke Heritier, umufasha wawe w\'ubuzima. Nshobora kugufasha ku bijyanye n\'inda, imirire, imihango, n\'ubundi buzima bwawe. Mbaza ikibazo cyawe mu Kinyarwanda.',
}

export default function Assistant() {
  const [msgs, setMsgs] = useState<M[]>([INTRO])
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(true)
  const [typing, setTyping] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  // Load chat history from Supabase
  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('role,content,urgency,created_at')
        .order('created_at', { ascending: true })
        .limit(50)
      
      if (!error && data?.length) {
        setMsgs([INTRO, ...(data as M[])])
      }
      setLoading(false)
    })()
  }, [])

  // Auto-scroll to bottom when messages change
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

    // Process with local knowledge base
    setTimeout(async () => {
      const result = processMessage(userText)
      const aiMsg: M = { role: 'assistant', content: result.text, urgency: result.urgency }
      setMsgs(m => [...m, aiMsg])
      setTyping(false)

      // Save to Supabase if logged in
      const userId = await requireUserId()
      if (userId) {
        await supabase.from('chat_messages').insert([
          { user_id: userId, role: 'user', content: userMsg.content },
          { user_id: userId, role: 'assistant', content: aiMsg.content, urgency: aiMsg.urgency },
        ])
      }
    }, 800) // Simulated network delay for realism
  }

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)', padding: 0, overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', background: 'var(--surface)', zIndex: 10 }}>
        <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ background: 'var(--accent)', color: 'white', padding: 6, borderRadius: '50%', display: 'flex' }}>
            <Ico name="chat" size={18} />
          </span>
          Umufasha
        </h2>
        <p className="mu" style={{ margin: '4px 0 0 0', fontSize: 12 }}>Impuguke Heritier · Online</p>
      </div>

      {/* Messages Area */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {loading && <p className="mu" style={{ textAlign: 'center' }}>Turashakisha ibiganiro byawe…</p>}
        
        {msgs.map((m, i) => (
          <div key={i} className={`msg-wrapper ${m.role}`}>
            <div className="msg-bubble">
              {m.urgency === 'emergency' && (
                <span style={{ display: 'block', color: '#ef4444', fontWeight: 'bold', fontSize: 12, marginBottom: 4 }}>
                  ⚠️ BYIHUTIRWA
                </span>
              )}
              {m.content}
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

      {/* Input Area */}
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