export type Tab = 'home' | 'ai' | 'trk' | 'learn' | 'me'
const SVC: [string, string, string, Tab][] = [['💬', 'Assistant', 'Ask anything', 'ai'], ['🌸', 'HekaGirls', 'Cycle tracker', 'trk'], ['❤️', 'Pregnancy', 'BP and weeks', 'trk'], ['📖', 'Learn', 'Offline guides', 'learn']]
export default function Home({ go }: { go: (t: Tab) => void }) {
  return (
    <>
      <p className="mu" style={{ fontSize: 18, margin: '8px 0 0' }}>Good morning,</p>
      <div className="row"><h1>Take care of<br />your <b>health.</b></h1><span style={{ fontSize: 64 }}>👩🏾‍⚕️</span></div>
      <label className="srch">🔍<input placeholder="Ask or search health topics…" aria-label="Search" onKeyDown={e => e.key === 'Enter' && go('ai')} /></label>
      <div className="hero"><span className="em">🌸</span><h2>HekaGirls</h2><p>Track your cycle and learn about your body in a private space.</p><button className="btn w sm" onClick={() => go('trk')}>Open tracker →</button></div>
      <div className="row" style={{ marginTop: 20 }}><h3>Our services</h3></div>
      <div className="svc">{SVC.map(([i, t, s, g]) => <button key={t} onClick={() => go(g)}><i>{i}</i>{t}<small>{s}</small></button>)}</div>
      <div className="row" style={{ marginTop: 20 }}><h3>Health insights</h3></div>
      <button className="card row" style={{ width: '100%', border: 0, textAlign: 'left', color: 'inherit', font: 'inherit', cursor: 'pointer' }} onClick={() => go('learn')}>
        <span><b>Managing menstrual cramps</b><br /><span className="mu">2 min read</span></span><span style={{ fontSize: 44 }}>🩺</span>
      </button>
    </>
  )
}
