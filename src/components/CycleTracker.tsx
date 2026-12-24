import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Cycle } from '../lib/cycle'
import { requireUserId } from '../lib/auth'
import { Ico } from './Icons'

const FAQ_DATA = [
  {
    q: 'Imihango ni indwara?',
    a: "Oya. Imihango ni ikintu gisanzwe kandi cy'ingenzi ku mubiri w'umukobwa cyangwa umugore. Ni uburyo umubiri wisukura buri kwezi. Ntabwo ari uburwayi, kandi ntabwo ari ikintu cyo kwinyurira. Ni ikimenyetso cy'uko umubiri uri muzima.",
  },
  {
    q: "Kuki uruzinduko rwanjye rutandukanye n'urw'abandi?",
    a: "Buri mubiri ni ukuwabo. Hari abakobwa bagira uruzinduko rw'iminsi 21, abandi 35. Hari n'abagira imihango imara iminsi 3, abandi 7. Ibi ni ibisanzwe. Ntukigereranye n'inshuti zawe kuko umubiri wawe ufite gahunda yawo bwite.",
  },
  {
    q: 'Ni ibihe bimenyetso byo kujya kwa muganga?',
    a: 'Ugomba kujya kwa muganga niba: Uva amaraso menshi cyane kuburyo uhindura impapuro buri saha, imihango imara iminsi irenga 7, ubabara cyane kuburyo udashobora gukora ibintu bisanzwe, cyangwa imihango itaje mu mezi 3 (nubwo utatwite).',
  },
  {
    q: "Nakwitwara nte mu gihe ndi mu mihango?",
    a: "Koresha amazi meza n'isabune yo kwiyuhagira gusa (ntukoreshe isabune ikaze mu gitsina). Hindura impapuro buri masaha 4-6. Kurya ibiryo birimo ubutare (nk'imboga, ibishyimbo) bifasha mu kubura amaraso. Ruhuka bihagije.",
  },
]

export default function CycleTracker() {
  const [rows, setRows] = useState<Cycle[]>([])
  const [loading, setLoading] = useState(true)
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  const load = async () => {
    const userId = await requireUserId()
    if (!userId) { setLoading(false); return }

    const { data } = await supabase
      .from('cycle_logs')
      .select('id,start_date,end_date')
      .eq('user_id', userId)
      .order('start_date', { ascending: false })

    if (data) setRows(data as Cycle[])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const latestCycle = rows.length > 0 ? rows[0] : null
  let currentDay = 1

  if (latestCycle) {
    const start = new Date(latestCycle.start_date)
    const now = new Date()
    const diffDays = Math.floor((now.getTime() - start.getTime()) / (1000 * 3600 * 24))
    if (diffDays >= 0 && diffDays < 35) currentDay = diffDays + 1
  }

  const getPhaseData = (day: number) => {
    if (day >= 1 && day <= 5) return { name: 'Imihango (Menstruation)', color: '#ef4444', bg: '#fee2e2', desc: 'Umubiri wawe urimo kwisukura. Ni ibisanzwe. Ruhuka, nywa amazi menshi, kandi urye ibiryo birimo ubutare.' }
    if (day >= 6 && day <= 13) return { name: 'Gukura (Follicular Phase)', color: '#10b981', bg: '#dcfce7', desc: "Imbaraga zawe ziriyongera. Ni igihe cyiza cyo gukora imyitozo, kwiga, n'ibikorwa biremesha umubiri wawe." }
    if (day >= 14 && day <= 16) return { name: 'Gusama (Ovulation)', color: '#f59e0b', bg: '#fef3c7', desc: 'Ni igihe wakwishimira kwihweza. Ushobora kumva ububabare buciriritse mu nda. Ni igihe cyo gusama.' }
    return { name: 'Kwitegura (Luteal Phase)', color: '#3b82f6', bg: '#dbeafe', desc: 'Umubiri wawe witegura imihango itaha. Ushobora kumva unaniwe cyangwa urakaye. Ibi ni ibisanzwe.' }
  }

  const phase = getPhaseData(currentDay)
  const radius = 80
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (Math.min(currentDay, 28) / 28) * circumference

  return (
    <>
      <div className="card" style={{ background: 'var(--brand-gradient)', color: 'white', textAlign: 'center', padding: '24px 16px', border: 'none' }}>
        <h2 style={{ color: 'white', marginBottom: 8 }}>My Cycle, My Health</h2>
        <p style={{ fontSize: 14, lineHeight: 1.6, fontStyle: 'italic', color: 'rgba(255,255,255,0.9)', margin: 0 }}>
          "Uruzinduko rwawe si itariki gusa kuri kalendari. Ni igice cy'umubiri wawe. Buri kwezi ni amahirwe yo kwimenya neza."
        </p>
      </div>

      {latestCycle ? (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '32px 16px' }}>
          <h3 style={{ marginBottom: 24, color: phase.color }}>{phase.name}</h3>

          <div style={{ position: 'relative', width: 200, height: 200, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <svg width="200" height="200" style={{ position: 'absolute', transform: 'rotate(-90deg)' }}>
              <circle cx="100" cy="100" r={radius} stroke="var(--surface-2)" strokeWidth="16" fill="none" />
              <circle cx="100" cy="100" r={radius} stroke={phase.color} strokeWidth="16" fill="none" strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1s ease' }} />
            </svg>

            <div style={{ textAlign: 'center', zIndex: 10 }}>
              <span style={{ fontSize: 14, fontWeight: 'bold', color: 'var(--text-muted)' }}>Umunsi</span>
              <div style={{ fontSize: 44, fontWeight: 800, color: phase.color, lineHeight: 1 }}>{currentDay}</div>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>muri 28</span>
            </div>
          </div>

          <div style={{ marginTop: 24, textAlign: 'center', background: phase.bg, padding: 16, borderRadius: 12, width: '100%' }}>
            <p style={{ margin: 0, fontSize: 14, color: phase.color, fontWeight: 600, lineHeight: 1.5 }}>{phase.desc}</p>
          </div>
        </div>
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: 32 }}>
          <p className="mu">Ntabwo urafungura imihango yawe. Jya ku ipaji ya <b>Umwirondoro</b> ujye kwandika itariki y'imihango yawe kugira ngo dushobore kubara uruzinduko rwawe.</p>
        </div>
      )}

      <div className="card" style={{ background: 'var(--warning-bg)', border: '1px solid var(--warning)' }}>
        <h4 style={{ margin: '0 0 8px 0', color: 'var(--warning-text)', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <Ico name="alert-triangle" size={18} />
          Igihe cyo kwitabaza umuganga
        </h4>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--warning-text)', lineHeight: 1.5 }}>
          Imihango isanzwe imara iminsi 2 kugeza kuri 7. <br />
          <b>Jya kwa muganga niba:</b> Uva amaraso menshi cyane, imihango imara iminsi irenga 7, ubabara cyane, cyangwa imihango itaza mu mezi 3.
        </p>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 16 }}>Ibibazo Bikunze Kubazwa (FAQ)</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {FAQ_DATA.map((faq, index) => (
            <div key={index} style={{ background: 'var(--surface-2)', borderRadius: 12, overflow: 'hidden' }}>
              <div
                onClick={() => setOpenFaq(openFaq === index ? null : index)}
                style={{ padding: 16, cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 'bold', fontSize: 14 }}
              >
                {faq.q}
                <span style={{ color: 'var(--accent)', display: 'inline-flex', alignItems: 'center' }}>
                  <Ico name={openFaq === index ? 'minus' : 'plus'} size={18} />
                </span>
              </div>
              {openFaq === index && (
                <div style={{ padding: '0 16px 16px', fontSize: 14, lineHeight: 1.6, color: 'var(--text-muted)' }}>
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <h3 style={{ padding: '16px 16px 8px', margin: 0 }}>Reba Video: Kwiga ku Mihango</h3>

        <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, overflow: 'hidden', background: '#000' }}>
          <iframe
            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 0 }}
            src="https://www.youtube.com/embed/7HlHGLr1hTA?rel=0"
            title="YouTube video player"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          ></iframe>
        </div>

        <div style={{ padding: 12, background: 'var(--surface-2)', textAlign: 'center' }}>
          <p className="mu" style={{ fontSize: 12, margin: '0 0 8px 0' }}>Niba video itakina neza hano, ushobora kuyireba kuri YouTube:</p>
          <a
            href="https://www.youtube.com/watch?v=7HlHGLr1hTA"
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#ff0000', color: 'white', padding: '8px 16px', borderRadius: 20, fontSize: 12, fontWeight: 'bold', textDecoration: 'none' }}
          >
            Fungura kuri YouTube <Ico name="arrow-up-right" size={14} />
          </a>
        </div>
      </div>
    </>
  )
}