import { useEffect, useState } from 'react'
import { supabase } from '../services/supabase'
type A = { id: string; title: string; body: string }
const AUD = [['girl', 'HekaGirls'], ['preg', 'Pregnancy'], ['post', 'After birth'], ['partner', 'Partner']]
export default function Learn() {
  const [aud, setAud] = useState('girl'), [rows, setRows] = useState<A[]>([])
  useEffect(() => { supabase.from('learn_articles').select('id,title,body').eq('audience', aud).order('sort').then(({ data }) => setRows((data as A[]) ?? [])) }, [aud])
  return (
    <div className="card"><h2>Learn</h2>
      <div className="tabs">{AUD.map(([k, l]) => <button key={k} className={aud === k ? 'on' : ''} onClick={() => setAud(k)}>{l}</button>)}</div>
      {rows.map(a => <details key={a.id}><summary>{a.title}</summary><p>{a.body}</p></details>)}
    </div>
  )
}
