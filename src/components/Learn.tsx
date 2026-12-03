import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

type A = { id: string; title: string; body: string }
const AUD: [string, string][] = [['girl', 'HekaGirls'], ['preg', 'Inda'], ['post', 'Nyuma yo kubyara'], ['partner', 'Umufasha']]

export default function Learn() {
  const [aud, setAud] = useState('girl'), [rows, setRows] = useState<A[]>([]), [err, setErr] = useState(''), [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true); setErr('')
    supabase.from('learn_articles').select('id,title,body').eq('audience', aud).eq('lang', 'rw').order('sort').then(({ data, error }) => {
      if (cancelled) return
      if (error) setErr(error.message); else setRows((data as A[]) ?? [])
      setLoading(false)
    })
    return () => { cancelled = true }
  }, [aud])

  return (
    <div className="card">
      <h2>Kwiga</h2>
      <div className="tabs" style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 8, marginBottom: 16 }}>
        {AUD.map(([k, l]) => (
          <button key={k} onClick={() => setAud(k)} style={{ padding: '6px 12px', borderRadius: 16, border: '1px solid var(--border)', background: aud === k ? 'var(--accent)' : 'transparent', color: aud === k ? 'white' : 'inherit', whiteSpace: 'nowrap' }}>{l}</button>
        ))}
      </div>
      {loading && <p className="mu">Turashakisha…</p>}
      {err && <p className="mu" style={{ color: 'red' }}>{err}</p>}
      {!loading && !err && !rows.length && <p className="mu">Nta ngingo ibonetse muri iki cyiciro.</p>}
      {rows.map(a => (
        <details key={a.id} style={{ marginBottom: 12, padding: 12, background: 'var(--surface2)', borderRadius: 8 }}>
          <summary style={{ fontWeight: 'bold', cursor: 'pointer' }}>{a.title}</summary>
          <p style={{ marginTop: 8 }}>{a.body}</p>
        </details>
      ))}
    </div>
  )
}