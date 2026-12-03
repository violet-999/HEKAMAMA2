import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { classifyBP } from '../lib/bp'
import { fdRw } from '../lib/cycle'
import { requireUserId } from '../lib/auth'

type R = { id: string; measured_at: string; systolic: number; diastolic: number }

export default function BloodPressure() {
  const [rows, setRows] = useState<R[]>([]), [sy, setSy] = useState(''), [di, setDi] = useState(''), [err, setErr] = useState(''), [warn, setWarn] = useState<{level:string, text:string} | null>(null), [loading, setLoading] = useState(true)

  const load = async () => {
    const { data, error } = await supabase.from('bp_readings').select('id,measured_at,systolic,diastolic').order('measured_at', { ascending: false }).limit(30)
    if (error) setErr(error.message); else setRows((data as R[]) ?? [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function add(e: React.FormEvent) {
    e.preventDefault(); setErr(''); setWarn(null)
    const sys = +sy, dia = +di
    if (sys <= 0 || dia <= 0) { setErr('Inomero ntizemewe.'); return }
    if (dia >= sys) { setErr('Umuvuduko wo hasi ugomba kuba munsi y’uwo hejuru.'); return }

    const userId = await requireUserId()
    if (!userId) { setErr('Injira mbere yo kubika igipimo.'); return }

    const { error } = await supabase.from('bp_readings').insert({ user_id: userId, systolic: sys, diastolic: dia })
    if (error) { setErr(error.message); return }

    const c = classifyBP(sys, dia)
    if (c.level !== 'green') setWarn(c)
    setSy(''); setDi(''); await load()
  }

  return (
    <>
      <form className="card" onSubmit={add}>
        <h2>Mubyeyi andika Umuvuduko w’amaraso wapimiwe na Muganga </h2>
        <input type="number" required placeholder="Hejuru (systolic)" value={sy} onChange={e => setSy(e.target.value)} />
        <input type="number" required placeholder="Hasi (diastolic)" value={di} onChange={e => setDi(e.target.value)} />
        <button className="btn">Bika igipimo</button>
        {err && <p className="mu" style={{ color: 'red' }}>{err}</p>}
        {warn && <div className={'pill ' + warn.level} style={{ marginTop: 12, padding: 12, borderRadius: 8, background: '#fecaca', color: '#7f1d1d' }}><b>{warn.text}.</b> Ibi si isuzuma. Vugana n’umukozi w’ubuzima cyangwa uhamagare 912.</div>}
      </form>
      <div className="card">
        <h3>Amateka</h3>
        {loading && <p className="mu">Turashakisha…</p>}
        {!loading && !rows.length && <p className="mu">Nta gipimo kirabikwa.</p>}
        {rows.map(r => {
          const c = classifyBP(r.systolic, r.diastolic)
          return <div className="row" key={r.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}><span>{fdRw(r.measured_at.slice(0, 10))} · {r.systolic}/{r.diastolic}</span><span className={'pill ' + c.level}>{c.text}</span></div>
        })}
      </div>
    </>
  )
}