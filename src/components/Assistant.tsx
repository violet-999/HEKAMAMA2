import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { triage } from '../lib/triage'
import { requireUserId } from '../lib/auth'

type M = { role: 'user' | 'assistant'; content: string; urgency?: string }
const INTRO: M = { role: 'assistant', content: 'Muraho. Mpa uburezi ku buzima kandi nerekana ibimenyetso by’akaga. Si umuganga kandi sinshobora gusuzuma indwara.' }

export default function Assistant() {
  const [msgs, setMsgs] = useState<M[]>([INTRO]), [q, setQ] = useState(''), [err, setErr] = useState(''), [loading, setLoading] = useState(true)

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase.from('chat_messages').select('role,content,urgency,created_at').order('created_at', { ascending: true }).limit(50)
      if (!error && data?.length) setMsgs([INTRO, ...(data as M[])])
      setLoading(false)
    })()
  }, [])

  async function send(e: React.FormEvent) {
    e.preventDefault(); if (!q.trim()) return; setErr('')
    const r = triage(q), u: M = { role: 'user', content: q }, a: M = { role: 'assistant', content: r.text, urgency: r.level }
    setMsgs(m => [...m, u, a]); setQ('')
    const userId = await requireUserId()
    if (!userId) return
    await supabase.from('chat_messages').insert([{ user_id: userId, role: 'user', content: u.content }, { user_id: userId, role: 'assistant', content: a.content, urgency: r.level }])
  }

  return (
    <div className="card">
      <h2>Umufasha w’ubuzima</h2>
      {loading && <p className="mu">Turashakisha ibiganiro byawe…</p>}
      {msgs.map((m, i) => (
        <div key={i} style={{ padding: 12, borderRadius: 12, marginBottom: 8, background: m.role === 'user' ? 'var(--surface2)' : 'transparent', border: m.role === 'assistant' ? '1px solid var(--border)' : 'none' }}>
          {m.urgency === 'red' && <span className="pill red" style={{ display: 'inline-block', marginBottom: 6, fontSize: 10, padding: '2px 6px', borderRadius: 4, background: '#fecaca', color: '#7f1d1d' }}>Byihutirwa</span>} {m.content}
        </div>
      ))}
      <form className="row" onSubmit={send} style={{ marginTop: 16 }}>
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Andika ikibazo cyawe" style={{ marginBottom: 0 }} />
        <button className="btn sm" style={{ width: 'auto', padding: '0 20px' }}>Ohereza</button>
      </form>
      {err && <p className="mu">{err}</p>}
    </div>
  )
}