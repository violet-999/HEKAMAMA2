import { Ico, Logo } from './Icons'
export type Tab = 'home' | 'ai' | 'trk' | 'learn' | 'me'
const SVC: [string, string, string, Tab][] = [['couple', 'Umufasha', 'Baza icyo ushaka', 'ai'], ['barbie', 'Abakobwa', 'Imihango', 'trk'], ['health', 'Inda', 'Umuvuduko w’amaraso', 'trk'], ['book', 'Kwiga', 'Inyigisho', 'learn']]
export default function Home({ go }: { go: (t: Tab) => void }) {
  return (
    <>
      <p className="mu" style={{ fontSize: 18, margin: '8px 0 0' }}>Mwaramutse,</p>
      <div className="row"><h1>Ita ku<br /><b>buzima bwawe.</b></h1><span style={{ fontSize: 60, flex: 0 }}>👩🏾‍⚕️</span></div>
      <label className="srch"><Ico name="search" size={22} />
        <input placeholder="Baza cyangwa ushake ingingo y’ubuzima…" aria-label="Shakisha" onKeyDown={e => e.key === 'Enter' && go('ai')} /></label>
      <div className="hero"><span className="em"><Logo size={64} white /></span><h2>Abakobwa</h2><p>Kurikirana imihango yawe kandi wige iby’umubiri wawe ahantu h’ibanga.</p><button className="btn w sm" onClick={() => go('trk')}>Fungura gukurikirana →</button></div>
      <div className="row" style={{ marginTop: 20 }}><h3>Serivisi zacu</h3></div>
      <div className="svc">{SVC.map(([i, t, s, g]) => <button key={t} onClick={() => go(g)}><i><Ico name={i} size={34} /></i>{t}<small>{s}</small></button>)}</div>
      <div className="row" style={{ marginTop: 20 }}><h3>Inama z’ubuzima</h3></div>
      <button className="card row" style={{ width: '100%', border: 0, textAlign: 'left', color: 'inherit', font: 'inherit', cursor: 'pointer' }} onClick={() => go('learn')}>
        <span><b>Kugabanya ububabare bw’imihango</b><br /><span className="mu">Gusoma iminota 2</span></span><span style={{ fontSize: 44 }}>🩺</span>
      </button>
    </>
  )
}
