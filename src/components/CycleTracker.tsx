import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Cycle, stats, fdRw } from '../lib/cycle'
import { requireUserId } from '../lib/auth'

export default function CycleTracker() {
  const [rows, setRows] = useState<Cycle[]>([]), [s, setS] = useState(''), [e, setE] = useState(''), [err, setErr] = useState(''), [loading, setLoading] = useState(true)

  const load = async () => {
    const { data, error } = await supabase.from('cycle_logs').select('id,start_date,end_date').order('start_date')
    if (error) setErr(error.message); else setRows((data as Cycle[]) ?? [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function add(ev: React.FormEvent) {
    ev.preventDefault(); setErr('')
    if (e && e < s) { setErr('Umunsi wa nyuma ntushobora kuba mbere y’uwa mbere.'); return }
    const userId = await requireUserId()
    if (!userId) { setErr('Injira mbere yo kubika.'); return }

    const { error } = await supabase.from('cycle_logs').insert({ user_id: userId, start_date: s, end_date: e || null })
    if (error) setErr(error.message); else { setS(''); setE(''); await load() }
  }

  async function del(id: string) {
    const { error } = await supabase.from('cycle_logs').delete().eq('id', id)
    if (error) setErr(error.message); else await load()
  }

  const st = stats(rows)

  return (
    <>
      <div className="card">
        <h2>Uruzinduko rw’imihango yawe</h2>
        <p>Impuzandengo y’uruzinduko: <b>{st.avgCycle ? 'iminsi ' + st.avgCycle : '28 (bikekwa)'}</b><br />
          Imihango itaha: <b>{st.next ? fdRw(st.next) : '-'}</b><br />
          Irekurwa ry’intanga: <b>{st.ovulation ? fdRw(st.ovulation) : '-'}</b></p>
        <p className="mu">Ibi ni ibigereranyo, si icyizere. Jya ku mukozi w’ubuzima niba hari ikikuhangayikishije.</p>
      </div>
      <form className="card" onSubmit={add}>
        <h3>Andika imihango</h3>
        <label style={{ display: 'block', marginBottom: 8 }}>Umunsi wa mbere<input type="date" required value={s} onChange={x => setS(x.target.value)} /></label>
        <label style={{ display: 'block', marginBottom: 8 }}>Umunsi wa nyuma (si itegeko)<input type="date" value={e} onChange={x => setE(x.target.value)} /></label>
        <button className="btn">Bika</button>{err && <p className="mu" style={{ color: 'red' }}>{err}</p>}
      </form>
      <div className="card">
        <h3>Amateka</h3>
        {loading && <p className="mu">Turashakisha…</p>}
        {!loading && !rows.length && <p className="mu">Nta kintu cyandikwa.</p>}
        {[...rows].reverse().map(r => (
          <div className="row" key={r.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
            <span>{fdRw(r.start_date)} kugeza {r.end_date ? fdRw(r.end_date) : 'ikomeje'}</span>
            <button className="btn sm" style={{ width: 'auto', background: 'transparent', color: 'red' }} onClick={() => del(r.id)}>Siba</button>
          </div>
        ))}
      </div>
    </>
  )
}