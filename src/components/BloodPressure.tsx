import { useEffect, useState } from 'react'
import { supabase } from '../services/supabase'
import { classifyBP } from '../lib/bp'
type R = { id: string; measured_at: string; systolic: number; diastolic: number }
export default function BloodPressure() {
  const [rows, setRows] = useState<R[]>([]), [sy, setSy] = useState(''), [di, setDi] = useState(''), [err, setErr] = useState('')
  const load = async () => {
    const { data } = await supabase.from('bp_readings').select('*').order('measured_at', { ascending: false }).limit(30)
    setRows((data as R[]) ?? [])
  }
  useEffect(() => { load() }, [])
  async function add(e: React.FormEvent) {
    e.preventDefault(); setErr('')
    const { error } = await supabase.from('bp_readings').insert({ systolic: +sy, diastolic: +di })
    if (error) { setErr(error.message); return }
    const c = classifyBP(+sy, +di)
    if (c.level !== 'green') alert(c.text + '. This is not a diagnosis. Contact a health professional.')
    setSy(''); setDi(''); load()
  }
  return (
    <>
      <form className="card" onSubmit={add}>
        <h2>Blood pressure</h2>
        <input type="number" required placeholder="Systolic" value={sy} onChange={e => setSy(e.target.value)} />
        <input type="number" required placeholder="Diastolic" value={di} onChange={e => setDi(e.target.value)} />
        <button className="btn">Save reading</button>{err && <p className="mu">{err}</p>}
      </form>
      <div className="card">{rows.map(r => { const c = classifyBP(r.systolic, r.diastolic); return (
        <div className="row" key={r.id}><span>{new Date(r.measured_at).toLocaleDateString()} · {r.systolic}/{r.diastolic}</span><span className={'pill ' + c.level}>{c.text}</span></div>) })}
        {!rows.length && <p className="mu">No readings yet.</p>}</div>
    </>
  )
}
