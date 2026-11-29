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
    else if (up && !r.data.session) setMsg('Check your email to confirm your account.')
  }
  return (
    <form className="card" onSubmit={submit}>
      <h2>{up ? 'Create account' : 'Sign in'}</h2>
      {up && <input placeholder="Name (optional)" value={name} onChange={e => setName(e.target.value)} />}
      <input type="email" required placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
      <input type="password" required minLength={8} placeholder="Password (8+ characters)" value={pw} onChange={e => setPw(e.target.value)} />
      <button className="btn">{up ? 'Sign up' : 'Sign in'}</button>
      <button type="button" className="btn s" onClick={() => setUp(!up)}>{up ? 'I have an account' : 'New here? Create account'}</button>
      {msg && <p className="mu">{msg}</p>}
      <p className="mu">Use test data only. This prototype is not a clinical service.</p>
    </form>
  )
}
