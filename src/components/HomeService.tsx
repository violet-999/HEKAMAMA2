import { Ico } from './Icons'
const OPTIONS = [
  { icon: 'moto', title: "Imiti ku muryango", body: "Tugeza imiti yemejwe n'umuganga ku muryango wawe mu minota 30–60.", cta: 'Saba imiti' },
  { icon: 'health', title: "Umuganga aza iwawe", body: "Infermiye cyangwa umuganga w'inda aza kukugenderera mu rugo.", cta: 'Saba isura' },
  { icon: 'sos', title: 'Ubufasha bwihuse', body: "Amatwari ya SAMU n'abajyanama b'ubuzima bahita bageraho.", cta: 'Hamagara 912' },
] as const

export default function HomeService() {
  return (
    <>
      <div className="card"><h2>Serivisi zo mu Rugo</h2><p className="mu">Ubufasha bw'ubuzima buza iwawe.</p></div>
      {OPTIONS.map(o => (
        <div className="card" key={o.title}>
          <div className="row" style={{ alignItems: 'flex-start', gap: 12 }}>
            <span style={{ flex: 0, color: 'var(--accent)' }}><Ico name={o.icon} size={36} /></span>
            <div style={{ flex: 1 }}>
              <b>{o.title}</b><p className="mu" style={{ margin: '6px 0 10px' }}>{o.body}</p>
              <button className="btn sm">{o.cta}</button>
            </div>
          </div>
        </div>
      ))}
    </>
  )
}