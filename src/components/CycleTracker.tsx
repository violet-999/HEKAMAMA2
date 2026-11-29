import { useEffect, useState } from 'react'
import { supabase } from '../services/supabase'
import { Cycle, stats, fdRw } from '../lib/cycle'
export default function CycleTracker() {
  const [rows, setRows] = useState<Cycle[]>([]), [s, setS] = useState(''), [e, setE] = useState(''), [err, setErr] = useState('')
  const load = async () => {
    const { data } = await supabase.from('cycle_logs').select('id,start_date,end_date').order('start_date')
    setRows((data as Cycle[]) ?? [])
  }
  useEffect(() => { load() }, [])
  async function add(ev: React.FormEvent) {
    ev.preventDefault(); setErr('')
    const { error } = await supabase.from('cycle_logs').insert({ start_date: s, end_date: e || null })
    if (error) setErr(error.message); else { setS(''); setE(''); load() }
  }
  const st = stats(rows)
  return (
    <>
      <div className="card">
        <h2>Uruzinduko rw’imihango yawe</h2>
        <p>Impuzandengo y’uruzinduko: <b>{st.avgCycle ? 'iminsi ' + st.avgCycle : '28 (bikekwa)'}</b><br />
          Impuzandengo y’imihango: <b>{st.avgPeriod ? 'iminsi ' + st.avgPeriod : '5 (bikekwa)'}</b><br />
          Imihango itaha (igereranyo): <b>{st.next ? fdRw(st.next) : 'banza wandike imihango'}</b><br />
          Irekurwa ry’intanga (igereranyo): <b>{st.ovulation ? fdRw(st.ovulation) : '-'}</b><br />
          Igihe cyo gusama: <b>{st.fertile ? fdRw(st.fertile[0]) + ' kugeza ' + fdRw(st.fertile[1]) : '-'}</b></p>
        <p className="mu">Uruzinduko ruratandukanye. Ibi ni ibigereranyo, si icyizere kandi si uburyo bwizewe bwo kuboneza urubyaro. Jya ku mukozi w’ubuzima niba hari ikikuhangayikishije.</p>
      </div>
      <form className="card" onSubmit={add}>
        <h3>Andika imihango</h3>
        <label>Umunsi wa mbere<input type="date" required value={s} onChange={x => setS(x.target.value)} /></label>
        <label>Umunsi wa nyuma (si itegeko)<input type="date" value={e} onChange={x => setE(x.target.value)} /></label>
        <button className="btn">Bika</button>{err && <p className="mu">{err}</p>}
      </form>
      <div className="card"><h3>Amateka</h3>
        {[...rows].reverse().map(r => (
          <div className="row" key={r.id}><span>{fdRw(r.start_date)} kugeza {r.end_date ? fdRw(r.end_date) : 'ikomeje'}</span>
            <button className="btn s sm" onClick={async () => { await supabase.from('cycle_logs').delete().eq('id', r.id); load() }}>Siba</button></div>
        ))}
        {!rows.length && <p className="mu">Nta kintu cyandikwa.</p>}
      </div>
    </>
  )
}
