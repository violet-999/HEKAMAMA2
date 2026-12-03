import { useState } from 'react'
import { supabase } from '../lib/supabase'

const ERR_MAP: [RegExp, string][] = [
  [/invalid login credentials/i, 'Imeyili cyangwa ijambobanga ntibyemewe.'],
  [/email not confirmed/i, 'Wemeze imeyili yawe mbere yo kwinjira.'],
  [/user already registered/i, 'Iyi imeyili isanzwe ifite konti.'],
  [/password should be at least/i, 'Ijambobanga rigomba kuba nibura inyuguti 8.'],
]
function friendly(message: string) {
  for (const [re, rw] of ERR_MAP) if (re.test(message)) return rw
  return message
}

export default function Auth() {
  const [email, setEmail] = useState(''), [pw, setPw] = useState(''), [name, setName] = useState('')
  const [up, setUp] = useState(false), [msg, setMsg] = useState(''), [ok, setOk] = useState(''), [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setMsg(''); setOk(''); setBusy(true)
    const r = up ? await supabase.auth.signUp({ email, password: pw, options: { data: { display_name: name } } }) : await supabase.auth.signInWithPassword({ email, password: pw })
    setBusy(false)
    if (r.error) { setMsg(friendly(r.error.message)); return }
    if (up && !r.data.session) setOk('Reba kuri imeyili yawe wemeze konti yawe.')
    else if (up) setOk('Konti yawe yafunguwe. Urakiyinjira…')
  }

  return (
    <form className="card" onSubmit={submit}>
      <h2>{up ? 'Fungura konti' : 'Injira'}</h2>
      {up && <input placeholder="Izina (si itegeko)" value={name} onChange={e => setName(e.target.value)} />}
      <input type="email" required autoComplete="email" placeholder="Imeyili" value={email} onChange={e => setEmail(e.target.value)} />
      <input type="password" required minLength={8} autoComplete={up ? 'new-password' : 'current-password'} placeholder="Ijambobanga (nibura inyuguti 8)" value={pw} onChange={e => setPw(e.target.value)} />
      <button className="btn" disabled={busy}>{busy ? '…' : up ? 'Iyandikishe' : 'Injira'}</button>
      <button type="button" className="btn s" style={{ background: 'transparent', color: 'var(--accent)', marginTop: 8 }} onClick={() => { setUp(!up); setMsg(''); setOk('') }}>
        {up ? 'Mfite konti' : 'Ndi mushya? Fungura konti'}
      </button>
      {msg && <p className="mu" style={{ color: 'red' }}>{msg}</p>}
      {ok && <p className="mu" style={{ color: 'green' }}>{ok}</p>}
    </form>
  )
}