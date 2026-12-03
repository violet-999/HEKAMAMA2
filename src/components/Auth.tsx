import { useState } from 'react'
import { supabase } from '../lib/supabase'

const ROLES = [
  { value: 'mother', label: 'Umubyeyi (Mother)' },
  { value: 'girl', label: 'Umukobwa (Girl)' },
  { value: 'husband', label: 'Umugabo (Husband)' },
  { value: 'nurse', label: 'Umuganga / Infermiye (Nurse)' },
  { value: 'midwife', label: 'Umuforomo w\'inda (Midwife)' },
  { value: 'moto', label: 'Umushoferi wa Moto (Moto Driver)' },
]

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
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [name, setName] = useState('')
  const [role, setRole] = useState('mother')
  const [up, setUp] = useState(false)
  const [msg, setMsg] = useState('')
  const [ok, setOk] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setMsg('')
    setOk('')
    setBusy(true)

    const r = up
      ? await supabase.auth.signUp({
          email,
          password: pw,
          options: {
            data: {
              display_name: name,
              role: role, // This is saved in the database securely!
            },
          },
        })
      : await supabase.auth.signInWithPassword({ email, password: pw })

    setBusy(false)

    if (r.error) {
      setMsg(friendly(r.error.message))
      return
    }

    // If they signed up, but there is no active session, it means Supabase sent a verification email
    if (up && !r.data.session) {
      setOk('Konti yawe yafunguwe! Twakohereje imeyili. Jya mu bubiko bwa imeyili yawe ukande ku mukono wo kwemeza konti yawe mbere yo kwinjira.')
      setUp(false) // Switch back to login screen so they can log in after verifying
    } else if (up) {
      setOk('Konti yawe yafunguwe. Urakiyinjira…')
    }
  }

  return (
    <form className="card" onSubmit={submit} style={{ maxWidth: 400, margin: '40px auto' }}>
      <h2 style={{ textAlign: 'center' }}>{up ? 'Fungura konti nshya' : 'Injira mu konti yawe'}</h2>
      
      {up && (
        <>
          <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Izina ryawe</label>
          <input placeholder="Izina" value={name} onChange={e => setName(e.target.value)} required />

          <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Uri nde? (Hitamo uruhare rwawe)</label>
          <select 
            value={role} 
            onChange={e => setRole(e.target.value)}
            style={{ width: '100%', padding: 12, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface2)', color: 'var(--fg)', marginBottom: 12 }}
          >
            {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
        </>
      )}

      <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Imeyili</label>
      <input type="email" required autoComplete="email" placeholder="Imeyili" value={email} onChange={e => setEmail(e.target.value)} />

      <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Ijambobanga</label>
      <input type="password" required minLength={8} autoComplete={up ? 'new-password' : 'current-password'} placeholder="Ijambobanga (nibura inyuguti 8)" value={pw} onChange={e => setPw(e.target.value)} />

      <button className="btn" disabled={busy} style={{ marginTop: 8 }}>
        {busy ? 'Turacyakora…' : up ? 'Iyandikishe' : 'Injira'}
      </button>

      <button
        type="button"
        className="btn s"
        style={{ background: 'transparent', color: 'var(--accent)', marginTop: 8, width: '100%' }}
        onClick={() => { setUp(!up); setMsg(''); setOk('') }}
      >
        {up ? 'Mfite konti! Injira' : 'Nta konti mfite. Fungura konti'}
      </button>

      {msg && <p style={{ color: 'red', fontSize: 14, marginTop: 12 }}>{msg}</p>}
      {ok && <p style={{ color: 'green', fontSize: 14, marginTop: 12, lineHeight: 1.4 }}>{ok}</p>}
    </form>
  )
}