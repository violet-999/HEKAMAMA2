import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { processMessage } from '../lib/assistant'
import { requireUserId } from '../lib/auth'
import { Ico } from './Icons'

type M = { role: 'user' | 'assistant'; content: string; urgency?: string; image?: string }

const SUGGESTIONS = [
  'Ni ibihe bimenyetso bya mbere by’inda?',
  'Ndakwiye kurya iki ntwite?',
  'Umwana wanjye arimo kurira cyane, ni iki nkore?',
  'Ndababara umutwe ntwite',
]

export default function Assistant() {
  const [messages, setMessages] = useState<M[]>([])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const userIdRef = useRef<string | null>(null)

  // Load chat history on mount (best-effort — works even if table/schema differs)
  useEffect(() => {
    (async () => {
      try {
        const userId = await requireUserId()
        userIdRef.current = userId
        if (!userId) { setLoading(false); return }

        const { data, error } = await supabase
          .from('chat_messages')
          .select('role, content, urgency, created_at')
          .eq('user_id', userId)
          .order('created_at', { ascending: true })
          .limit(100)

        if (error) {
          console.warn('chat_messages load failed:', error.message)
        } else if (data && data.length > 0) {
          setMessages(data.map((r: any) => ({
            role: r.role,
            content: r.content,
            urgency: r.urgency,
          })))
        }
      } catch (e) {
        console.warn('chat_messages load failed:', e)
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  // Auto-scroll to bottom whenever messages or typing changes
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, typing])

  const persist = async (m: M) => {
    try {
      const userId = userIdRef.current
      if (!userId) return
      await supabase.from('chat_messages').insert({
        user_id: userId,
        role: m.role,
        content: m.content,
        urgency: m.urgency || null,
      })
    } catch {
      // Non-fatal — chat still works in memory
    }
  }

  const send = async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || typing) return

    const userMsg: M = { role: 'user', content: trimmed }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setError('')
    persist(userMsg)
    setTyping(true)

    setTimeout(() => {
      try {
        const res = processMessage(trimmed)
        const assistantMsg: M = {
          role: 'assistant',
          content: res.text,
          urgency: res.urgency,
        }
        setMessages(prev => [...prev, assistantMsg])
        persist(assistantMsg)
      } catch (e: any) {
        setError(e?.message || 'Habaye ikibazo. Ongera ugerageze.')
      } finally {
        setTyping(false)
      }
    }, 500)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    send(input)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send(input)
    }
  }

  const clearChat = async () => {
    if (!confirm("Gusiba ubutumwa bwose bw'ikiganiro?")) return
    setMessages([])
    const userId = userIdRef.current
    if (userId) {
      try {
        await supabase.from('chat_messages').delete().eq('user_id', userId)
      } catch { /* ignore */ }
    }
  }

  const urgencyBadge = (u?: string) => {
    if (!u || u === 'routine' || u === 'green') return null
    const isRed = u === 'red' || u === 'emergency'
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          fontSize: 10,
          fontWeight: 800,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          padding: '3px 8px',
          borderRadius: 999,
          background: isRed ? 'var(--danger-bg)' : 'var(--warning-bg)',
          color: isRed ? 'var(--danger-text)' : 'var(--warning-text)',
          border: `1px solid ${isRed ? 'var(--danger-border)' : 'var(--warning)'}`,
          marginBottom: 6,
        }}
      >
        <Ico name={isRed ? 'alert-circle' : 'alert-triangle'} size={10} strokeWidth={2.5} />
        {isRed ? 'Byihutirwa' : 'Witegereze'}
      </span>
    )
  }

  if (loading) {
    return <div style={{ padding: 40, textAlign: 'center' }}>Turashakisha...</div>
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 140px)', maxHeight: 800 }}>
      {/* Header */}
      <div
        className="card"
        style={{ padding: 16, marginBottom: 12, background: 'var(--brand-gradient)', border: 'none', color: 'white' }}
      >
        <div className="row">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 44, height: 44, borderRadius: '50%',
                background: 'rgba(255,255,255,0.2)',
                display: 'grid', placeItems: 'center',
                backdropFilter: 'blur(10px)',
              }}
            >
              <Ico name="sparkles" size={22} />
            </div>
            <div>
              <b style={{ fontSize: 15, display: 'block' }}>HekaMama</b>
              <small style={{ fontSize: 12, opacity: 0.85 }}>Umufasha w'ubuzima</small>
            </div>
          </div>
          {messages.length > 0 && (
            <button
              onClick={clearChat}
              aria-label="Siba ubutumwa"
              style={{
                background: 'rgba(255,255,255,0.15)', border: 0, color: 'white',
                width: 36, height: 36, borderRadius: '50%',
                display: 'grid', placeItems: 'center', cursor: 'pointer',
              }}
            >
              <Ico name="trash" size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        style={{
          flex: 1, overflowY: 'auto',
          padding: '8px 4px',
          display: 'flex', flexDirection: 'column', gap: 4,
        }}
      >
        {messages.length === 0 && (
          <div className="card" style={{ textAlign: 'center', padding: 32 }}>
            <div
              style={{
                display: 'inline-grid', placeItems: 'center',
                width: 56, height: 56, borderRadius: '50%',
                background: 'var(--brand-gradient)', color: 'white',
                marginBottom: 16,
              }}
            >
              <Ico name="chat" size={24} />
            </div>
            <h3 style={{ marginBottom: 8 }}>Muraho! Ndi HekaMama</h3>
            <p className="mu" style={{ fontSize: 13, marginBottom: 20 }}>
              Nshobora kugufasha ku byerekeye ubuzima bw'umubyeyi n'umwana.
              Ntabwo ndi umuganga — ariko nshobora kuguha inyigisho z'ubuzima.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, textAlign: 'left' }}>
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  style={{
                    background: 'var(--surface-2)',
                    border: '1px solid var(--border)',
                    borderRadius: 12,
                    padding: '10px 12px',
                    fontSize: 13,
                    fontWeight: 500,
                    color: 'var(--text-dark)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    transition: 'all 0.2s',
                  }}
                >
                  <Ico name="arrow-up-right" size={14} style={{ color: 'var(--brand-purple)', flexShrink: 0 }} />
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`msg-wrapper ${m.role}`}>
            <div className="msg-bubble">
              {urgencyBadge(m.urgency)}
              <div>{m.content}</div>
            </div>
          </div>
        ))}

        {typing && (
          <div className="msg-wrapper assistant">
            <div className="msg-bubble" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span style={{ display: 'inline-flex', gap: 3 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--brand-purple)', animation: 'hkPop 1s infinite' }} />
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--brand-purple)', animation: 'hkPop 1s infinite', animationDelay: '0.15s' }} />
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--brand-purple)', animation: 'hkPop 1s infinite', animationDelay: '0.3s' }} />
              </span>
              Arimo kwandika...
            </div>
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="hauth-banner error" style={{ margin: '8px 0' }}>
          <Ico name="alert-circle" size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        style={{
          display: 'flex', gap: 8, marginTop: 12,
          background: 'var(--surface)',
          padding: 8,
          borderRadius: 20,
          border: '1px solid var(--border)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <textarea
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Baza ikibazo..."
          rows={1}
          style={{
            flex: 1, margin: 0,
            padding: '10px 14px',
            border: 0, background: 'transparent',
            resize: 'none',
            fontSize: 14, maxHeight: 120,
            boxShadow: 'none',
          }}
        />
        <button
          type="submit"
          disabled={!input.trim() || typing}
          aria-label="Ohereza"
          style={{
            background: 'var(--brand-gradient)',
            border: 0, color: 'white',
            width: 44, height: 44,
            borderRadius: '50%',
            display: 'grid', placeItems: 'center',
            cursor: 'pointer',
            opacity: !input.trim() || typing ? 0.4 : 1,
            transition: 'opacity 0.2s',
            flexShrink: 0,
            boxShadow: !input.trim() || typing ? 'none' : 'var(--shadow-glow)',
          }}
        >
          <Ico name="send" size={18} />
        </button>
      </form>
    </div>
  )
}