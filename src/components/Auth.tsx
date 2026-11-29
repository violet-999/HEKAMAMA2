import { useState } from 'react'
import { supabase } from '../services/supabase'
export default function Auth() {
  const [email, setEmail] = useState(''), [pw, setPw] = useState(''), [name, setName] = useState('')
  const [up, setUp] = useState(false), [msg, setMsg] = useState('')
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setMsg('')
    const r = up
      ? await supabase.auth.signUp({ email, password: pw, options: { data: { display_name: name } } })
      : await supabase.auth.signInWithPassword({ email, password: pw })
    if (r.error) setMsg(r.error.message)
    else if (up && !r.data.session) setMsg('Reba kuri imeyili yawe wemeze konti yawe.')
  }
  return (
    <form className="card" onSubmit={submit}>
      <h2>{up ? 'Fungura konti' : 'Injira'}</h2>
      {up && <input placeholder="Izina (si itegeko)" value={name} onChange={e => setName(e.target.value)} />}
      <input type="email" required placeholder="Imeyili" value={email} onChange={e => setEmail(e.target.value)} />
      <input type="password" required minLength={8} placeholder="Ijambobanga (nibura inyuguti 8)" value={pw} onChange={e => setPw(e.target.value)} />
      <button className="btn">{up ? 'Iyandikishe' : 'Injira'}</button>
      <button type="button" className="btn s" onClick={() => setUp(!up)}>{up ? 'Mfite konti' : 'Ndi mushya? Fungura konti'}</button>
      {msg && <p className="mu">{msg}</p>}
      <p className="mu">Koresha amakuru y’igerageza gusa. Iyi porogaramu si serivisi y’ubuvuzi.</p>
    </form>
  )
}
