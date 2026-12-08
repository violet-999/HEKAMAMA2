import { useState } from 'react'
import { Ico, Logo } from './Icons'
import { useTheme } from '../lib/theme'

// Translation Dictionary
const T = {
  rw: {
    nav: ['Ahabanza', 'Ibyerekeye', 'Serivisi', 'Imirire', 'Ubuzima bw\'Umwana', 'Ubufasha'],
    login: 'Kwinjira',
    register: 'Iyandikishe',
    heroTitle1: 'HekaMama, urugendo rwiza',
    heroTitle2: "rw'ubuzima bw'umubyeyi n'umwana.",
    heroSub: 'Turagufasha gukurikirana urugendo rw\'inda, kwita ku buzima bwawe n\'ubw\'umwana, kumenya imirire myiza no kubona amakuru yizewe agufasha buri munsi.',
    btnStart: 'Tangira urugendo rwawe',
    btnLearn: 'Menya HekaMama',
    aboutTitle: 'HekaMama ni iki?',
    aboutDesc: 'HekaMama ni urubuga rw\'ikoranabuhanga rwubakiwe gufasha ababyeyi n\'abakobwa mu Rwanda. Duha amakuru yizewe ku buzima, imirire, n\'uburere bw\'umwana mu rurimi rw\'Ikinyarwanda.',
    feat1Title: 'Urugendo rw\'Inda',
    feat1Desc: 'Kurikirana uko inda ikura, ibyumweru, n\'inama z\'ubuzima buri cyumweru.',
    feat2Title: 'Imirire Myiza',
    feat2Desc: 'Menya ibiryo byiza mu gihe utwite, uko wonsa neza, n\'uko wategurira umwana wawe.',
    feat3Title: 'Umufasha AI',
    feat3Desc: 'Ganira n\'umufasha w\'ubwenge (Impuguke Heritier) ubaze ikibazo cyose ku buzima.',
    footerDesc: 'Dukorera hamwe kubuzima bwiza bw\'ababyeyi n\'abana mu Rwanda.',
    donate: 'Tanga Inkunga',
    founder: 'Umushinga w\'ibanze',
  },
  en: {
    nav: ['Home', 'About', 'Services', 'Nutrition', 'Child Health', 'Support'],
    login: 'Login',
    register: 'Register',
    heroTitle1: 'HekaMama, a beautiful',
    heroTitle2: 'journey for mother and child.',
    heroSub: 'We help you track your pregnancy journey, care for your health and your baby, learn about proper nutrition, and access reliable information every day.',
    btnStart: 'Start your journey',
    btnLearn: 'Learn about HekaMama',
    aboutTitle: 'What is HekaMama?',
    aboutDesc: 'HekaMama is a digital health platform built to support mothers and girls in Rwanda. We provide trusted information on health, nutrition, and childcare in Kinyarwanda.',
    feat1Title: 'Pregnancy Journey',
    feat1Desc: 'Track your baby\'s growth, weeks, and get weekly health advice.',
    feat2Title: 'Healthy Nutrition',
    feat2Desc: 'Discover healthy foods during pregnancy, how to breastfeed, and how to prepare baby food.',
    feat3Title: 'AI Assistant',
    feat3Desc: 'Chat with Impuguke Heritier and ask any health question in Kinyarwanda.',
    footerDesc: 'Working together for the health of mothers and children in Rwanda.',
    donate: 'Donate',
    founder: 'Founder',
  }
}

export default function Landing({ onEnter }: { onEnter: () => void }) {
  const [lang, setLang] = useState<'rw' | 'en'>('rw')
  const { theme, toggle } = useTheme() // Use global theme
  const t = T[lang]

  return (
    <div className="landing-container">
      {/* Background Blobs */}
      <div className="landing-blob blob-1"></div>
      <div className="landing-blob blob-2"></div>
      <div className="landing-blob blob-3"></div>

      {/* NAVIGATION BAR */}
      <nav className="landing-nav">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Logo size={36} />
          <h2 style={{ fontSize: 22, margin: 0, fontWeight: 800 }}>HekaMama</h2>
        </div>

        <div className="landing-links">
          {t.nav.map((link, i) => (
            <a key={i} href={`#${link}`} className="landing-link">{link}</a>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Language Switcher */}
          <button onClick={() => setLang(lang === 'rw' ? 'en' : 'rw')} style={{ background: 'transparent', border: 'none', fontWeight: 'bold', fontSize: 14, cursor: 'pointer', color: 'var(--text-dark)' }}>
            {lang === 'rw' ? '🇷🇼 RW' : '🇬🇧 EN'}
          </button>
          
          {/* Theme Switcher */}
          <button type="button" className="theme-toggle" onClick={toggle} aria-label="Hindura ibara" style={{ width: 44, height: 24 }}>
            <div className="theme-toggle-icon" style={{ width: 18, height: 18 }}>
              <Ico name={theme === 'dark' ? 'sun' : 'moon'} size={10} strokeWidth={3} />
            </div>
          </button>
          
          <button onClick={onEnter} className="btn" style={{ width: 'auto', padding: '8px 20px', fontSize: 14 }}>
            {t.login}
          </button>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="landing-hero">
        <div className="hero-text">
          <h1 style={{ fontSize: 48, lineHeight: 1.1, marginBottom: 20 }}>
            {t.heroTitle1} <br />
            <span style={{ color: 'var(--primary)' }}>{t.heroTitle2}</span>
          </h1>
          <p style={{ fontSize: 18, color: 'var(--text-muted)', marginBottom: 32, maxWidth: 500 }}>
            {t.heroSub}
          </p>
          <div style={{ display: 'flex', gap: 16 }}>
            <button onClick={onEnter} className="btn btn-hero">
              {t.btnStart} →
            </button>
            <a href="#about" className="btn" style={{ background: 'var(--surface)', color: 'var(--text-dark)', border: '1px solid var(--border)', textDecoration: 'none', width: 'auto' }}>
              {t.btnLearn}
            </a>
          </div>
        </div>

        {/* DASHBOARD MOCKUP */}
        <div className="hero-mockup">
          <div className="mockup-card main-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
              <div style={{ width: 48, height: 48, borderRadius: '50%', overflow: 'hidden' }}>
                <img src="https://images.unsplash.com/photo-1531983412531-1f49a365ffed?q=80&w=150&auto=format&fit=crop" alt="Mother" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div>
                <b style={{ fontSize: 16 }}>Mwaramutse, Aline</b>
                <p className="mu" style={{ margin: 0, fontSize: 12 }}>Ibyumweru 22 n'iminsi 3</p>
              </div>
            </div>
            
            <div style={{ background: 'var(--pastel-lavender)', padding: 16, borderRadius: 16, marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 'bold', color: '#6b21a8' }}>Urugendo rw'Inda</span>
                <span style={{ fontSize: 12 }}>👶🏾</span>
              </div>
              <div style={{ height: 8, background: 'rgba(255,255,255,0.5)', borderRadius: 4 }}>
                <div style={{ width: '55%', height: '100%', background: '#a855f7', borderRadius: 4 }}></div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div style={{ background: 'var(--pastel-green)', padding: 12, borderRadius: 12 }}>
                <span style={{ fontSize: 20 }}>🥗</span>
                <b style={{ display: 'block', fontSize: 12, marginTop: 8 }}>Imirire</b>
                <p style={{ margin: 0, fontSize: 10, color: '#065f46' }}>Ifunguro ryuzuye</p>
              </div>
              <div style={{ background: 'var(--primary-light)', padding: 12, borderRadius: 12 }}>
                <span style={{ fontSize: 20 }}>🤖</span>
                <b style={{ display: 'block', fontSize: 12, marginTop: 8 }}>Umufasha AI</b>
                <p style={{ margin: 0, fontSize: 10, color: 'var(--primary)' }}>Baza ikibazo</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section id="about" className="landing-section">
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <h2 style={{ fontSize: 36, marginBottom: 16 }}>{t.aboutTitle}</h2>
          <p style={{ color: 'var(--text-muted)', maxWidth: 700, margin: '0 auto', fontSize: 16, lineHeight: 1.6 }}>
            {t.aboutDesc}
          </p>
        </div>

        <div className="landing-grid">
          {/* Feature 1 */}
          <div className="landing-card">
            <img src="https://images.unsplash.com/photo-1584515933487-779824d29309?q=80&w=400&auto=format&fit=crop" alt="Pregnancy" style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 16, marginBottom: 20 }} />
            <h3 style={{ fontSize: 20, marginBottom: 12 }}>{t.feat1Title}</h3>
            <p className="mu" style={{ fontSize: 14, lineHeight: 1.5 }}>{t.feat1Desc}</p>
          </div>

          {/* Feature 2 */}
          <div className="landing-card">
            <img src="https://images.unsplash.com/photo-1490818387583-1b9f63c9c2b8?q=80&w=400&auto=format&fit=crop" alt="Nutrition" style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 16, marginBottom: 20 }} />
            <h3 style={{ fontSize: 20, marginBottom: 12 }}>{t.feat2Title}</h3>
            <p className="mu" style={{ fontSize: 14, lineHeight: 1.5 }}>{t.feat2Desc}</p>
          </div>

          {/* Feature 3 */}
          <div className="landing-card">
            <img src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=400&auto=format&fit=crop" alt="AI Assistant" style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 16, marginBottom: 20 }} />
            <h3 style={{ fontSize: 20, marginBottom: 12 }}>{t.feat3Title}</h3>
            <p className="mu" style={{ fontSize: 14, lineHeight: 1.5 }}>{t.feat3Desc}</p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="landing-footer">
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <Logo size={48} white />
          <h2 style={{ fontSize: 24, margin: '16px 0 8px' }}>HekaMama Inc.</h2>
          <p style={{ color: '#9CA3AF', marginBottom: 32, fontSize: 14 }}>
            {t.footerDesc}
          </p>

          {/* Founder Info */}
          <div style={{ background: 'rgba(255,255,255,0.05)', padding: 20, borderRadius: 16, marginBottom: 32, display: 'inline-block' }}>
            <p style={{ margin: 0, fontSize: 14, color: '#9CA3AF' }}>{t.founder}</p>
            <h3 style={{ margin: 0, fontSize: 18, color: 'white' }}>HAKIZIMANA Heritier</h3>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 16, marginBottom: 40 }}>
            <a href="https://wa.me/250783694911" target="_blank" rel="noreferrer" className="social-btn" style={{ background: '#25D366' }}>
              <Ico name="chat" size={20} /> WhatsApp
            </a>
            <a href="https://instagram.com/hekamama_inc" target="_blank" rel="noreferrer" className="social-btn" style={{ background: 'linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888)' }}>
              <Ico name="heart" size={20} /> @hekamama_inc
            </a>
            <button onClick={() => alert('Uburyo bwo gutanga inkunga buraza vuba. Murakoze!')} className="social-btn" style={{ background: '#f59e0b', border: 'none', cursor: 'pointer' }}>
              <Ico name="heart" size={20} /> {t.donate}
            </button>
          </div>

          <p style={{ color: '#6B7280', fontSize: 12 }}>
            &copy; {new Date().getFullYear()} HekaMama Inc. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}