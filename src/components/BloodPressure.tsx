import { useEffect, useState } from 'react'
import { supabase } from '../services/supabase'
import { classifyBP } from '../lib/bp'
import { fdRw } from '../lib/cycle'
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
    if (c.level !== 'green') alert(c.text + '. Ibi si isuzuma. Vugana n’umukozi w’ubuzima.')
    setSy(''); setDi(''); load()
  }
  return (
    <>
      <form className="card" onSubmit={add}>
        <h2>Umuvuduko w’amaraso</h2>
        <input type="number" required placeholder="Hejuru (systolic)" value={sy} onChange={e => setSy(e.target.value)} />
        <input type="number" required placeholder="Hasi (diastolic)" value={di} onChange={e => setDi(e.target.value)} />
        <button className="btn">Bika igipimo</button>{err && <p className="mu">{err}</p>}
      </form>
      <div className="card">{rows.map(r => { const c = classifyBP(r.systolic, r.diastolic); return (
        <div className="row" key={r.id}><span>{fdRw(r.measured_at.slice(0, 10))} · {r.systolic}/{r.diastolic}</span><span className={'pill ' + c.level}>{c.text}</span></div>) })}
        {!rows.length && <p className="mu">Nta gipimo kirabikwa.</p>}</div>
    </>
  )
}
