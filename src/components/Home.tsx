import { Ico, Logo } from './Icons'
import ThemeToggle from './ThemeToggle'
import { todayTip } from '../lib/education'

export type Tab = 'home' | 'ai' | 'trk' | 'bp' | 'learn' | 'svc' | 'me'

const SVC: [string, string, string, Tab][] = [
  ['couple', 'Umufasha', 'Baza icyo ushaka', 'ai'],
  ['barbie', 'Imihango', 'Kurikirana uruzinduko', 'trk'],
  ['health', 'Umuvuduko', "W'amaraso", 'bp'],
  ['book',   'Kwiga',    'Inyigisho z’ubuzima', 'learn'],
  ['moto',   'Serivisi', 'Zo mu rugo', 'svc'],
]

export default function Home({ go }: { go: (t: Tab) => void }) {
  const tip = todayTip()

  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p className="mu" style={{ fontSize: 18, margin: '8px 0 0' }}>Mwaramutse,</p>
          <h1>Ita ku<br /><b>buzima bwawe.</b></h1>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
          <ThemeToggle />
          <span style={{ fontSize: 44 }}>👩🏾‍⚕️</span>
        </div>
      </div>

      <label className="srch" style={{ display: 'flex', background: 'var(--surface)', padding: '10px 16px', borderRadius: 30, border: '1px solid var(--border)', margin: '16px 0', alignItems: 'center' }}>
        <Ico name="search" size={22} />
        <input placeholder="Baza cyangwa ushake ingingo y’ubuzima…" style={{ border: 0, background: 'transparent', margin: 0, paddingLeft: 10 }} aria-label="Shakisha" onKeyDown={e => e.key === 'Enter' && go('ai')} />
      </label>

      {/* ─── Inyigisho y'umunsi (Restored) ─── */}
      <section className="hero poster card" style={{ background: 'var(--accent)', color: 'white', borderRadius: 16, padding: 24, marginBottom: 20 }} aria-label="Inyigisho y’uyu munsi">
        <div className="em" style={{ marginBottom: 12 }}><Logo size={48} white /></div>
        <small className="poster-eyebrow" style={{ textTransform: 'uppercase', letterSpacing: 1, fontSize: 12, opacity: 0.9 }}>Inyigisho y’uyu munsi</small>
        <h2 style={{ margin: '8px 0', fontSize: 22 }}>{tip.emoji} {tip.title}</h2>
        <p style={{ margin: 0, lineHeight: 1.5, fontSize: 15 }}>{tip.body}</p>
      </section>

      <div className="row" style={{ marginTop: 20 }}><h3>Serivisi zacu</h3></div>
      <div className="svc" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
        {SVC.map(([i, t, s, g]) => (
          <button key={t} onClick={() => go(g)} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, cursor: 'pointer', color: 'inherit' }}>
            <i style={{ color: 'var(--accent)' }}><Ico name={i} size={34} /></i>
            <b style={{ fontSize: 13 }}>{t}</b><small className="mu" style={{ fontSize: 10, textAlign: 'center' }}>{s}</small>
          </button>
        ))}
      </div>

      {/* ─── New Loan/Savings Table Section ─── */}
      <div className="row" style={{ marginTop: 24, marginBottom: 12 }}><h3>Ibikorwa by'Ubwizigame</h3></div>
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>ICYICIRO</th>
                <th>AMABWIRIZA</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Inguzanyo ntarengwa</td>
                <td>Kugeza ku ncuro 2 z'ubwizigame bwawe bwose</td>
              </tr>
              <tr>
                <td>Inyungu (Interest)</td>
                <td>5–10% ku gihe cyo kwishyura</td>
              </tr>
              <tr>
                <td>Igihe cyo kwishyura</td>
                <td>Mu gihe cy'amezi 3 y'ubwizigame</td>
              </tr>
              <tr>
                <td>Ibihano byo gutinda</td>
                <td>Inyungu yikubye kabiri cyangwa gatatu</td>
              </tr>
              <tr>
                <td>Kutishyura (Default)</td>
                <td>Bikurwa mu bwizigame bwawe; byoherezwa ku Buyobozi</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}