import { useState } from 'react'
import { supabase } from '../services/supabase'
import { triage } from '../lib/triage'
type M = { role: 'user' | 'assistant'; content: string; urgency?: string }
export default function Assistant() {
  const [msgs, setMsgs] = useState<M[]>([{ role: 'assistant', content: 'Muraho. Mpa uburezi ku buzima kandi nerekana ibimenyetso by’akaga. Si umuganga kandi sinshobora gusuzuma indwara. (Igerageza: ibisubizo byateguwe.)' }])
  const [q, setQ] = useState('')
  async function send(e: React.FormEvent) {
    e.preventDefault(); if (!q.trim()) return
    const r = triage(q), u: M = { role: 'user', content: q }, a: M = { role: 'assistant', content: r.text, urgency: r.level }
    setMsgs(m => [...m, u, a]); setQ('')
    await supabase.from('chat_messages').insert([{ role: 'user', content: u.content }, { role: 'assistant', content: a.content, urgency: r.level }])
  }
  return (
    <div className="card"><h2>Umufasha w’ubuzima</h2>
      {msgs.map((m, i) => <div key={i} className={'msg ' + m.role}>{m.urgency === 'red' && <span className="pill red">Byihutirwa</span>} {m.content}</div>)}
      <form className="row" onSubmit={send}><input value={q} onChange={e => setQ(e.target.value)} placeholder="Andika ikibazo cyawe" aria-label="Ikibazo" /><button className="btn sm">Ohereza</button></form>
    </div>
  )
}
