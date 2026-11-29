import { useEffect, useState } from 'react'
import { supabase } from '../services/supabase'
import { Cycle, stats } from '../lib/cycle'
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
        <h2>Your cycle</h2>
        <p>Average cycle: <b>{st.avgCycle ?? '28 (assumed)'} days</b><br />
          Average period: <b>{st.avgPeriod ?? '5 (assumed)'} days</b><br />
          Next period (estimate): <b>{st.next ?? 'log a period first'}</b><br />
          Ovulation (estimate): <b>{st.ovulation ?? '-'}</b><br />
          Fertile window: <b>{st.fertile ? st.fertile.join(' to ') : '-'}</b></p>
        <p className="mu">Cycles vary. These are estimates, not a guarantee and not reliable contraception. See a health worker for concerning symptoms.</p>
      </div>
      <form className="card" onSubmit={add}>
        <h3>Log a period</h3>
        <label>First day<input type="date" required value={s} onChange={x => setS(x.target.value)} /></label>
        <label>Last day (optional)<input type="date" value={e} onChange={x => setE(x.target.value)} /></label>
        <button className="btn">Save</button>{err && <p className="mu">{err}</p>}
      </form>
      <div className="card"><h3>History</h3>
        {[...rows].reverse().map(r => (
          <div className="row" key={r.id}><span>{r.start_date} to {r.end_date ?? 'ongoing'}</span>
            <button className="btn s sm" onClick={async () => { await supabase.from('cycle_logs').delete().eq('id', r.id); load() }}>Delete</button></div>
        ))}
        {!rows.length && <p className="mu">Nothing logged yet.</p>}
      </div>
    </>
  )
}
