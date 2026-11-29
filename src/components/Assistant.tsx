import { useState } from 'react'
import { supabase } from '../services/supabase'
import { triage } from '../lib/triage'
type M = { role: 'user' | 'assistant'; content: string; urgency?: string }
export default function Assistant() {
  const [msgs, setMsgs] = useState<M[]>([{ role: 'assistant', content: 'Hello. I give health education and flag danger signs. I am not a doctor and cannot diagnose. (Demo: scripted responses.)' }])
  const [q, setQ] = useState('')
  async function send(e: React.FormEvent) {
    e.preventDefault(); if (!q.trim()) return
    const r = triage(q), u: M = { role: 'user', content: q }, a: M = { role: 'assistant', content: r.text, urgency: r.level }
    setMsgs(m => [...m, u, a]); setQ('')
    await supabase.from('chat_messages').insert([{ role: 'user', content: u.content }, { role: 'assistant', content: a.content, urgency: r.level }])
  }
  return (
    <div className="card"><h2>Health assistant</h2>
      {msgs.map((m, i) => <div key={i} className={'msg ' + m.role}>{m.urgency === 'red' && <span className="pill red">Urgent</span>} {m.content}</div>)}
      <form className="row" onSubmit={send}><input value={q} onChange={e => setQ(e.target.value)} placeholder="Type your question" /><button className="btn sm">Send</button></form>
    </div>
  )
}
