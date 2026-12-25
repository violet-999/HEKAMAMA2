import { useEffect, useState } from 'react'
import { Ico, Logo } from './Icons'
import './Landing.css'

export default function Landing({ onEnter }: { onEnter: () => void }) {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')

  useEffect(() => {
    document.documentElement.setAttribute('data-hm-theme', theme)
  }, [theme])

  const scrollTo = (id: string) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="hm-landing-root" data-theme={theme}>
      <div className="hm-main-container">
        <div className="hm-glow hm-glow-blue" />
        <div className="hm-glow hm-glow-pink" />

        {/* NAVBAR */}
        <header className="hm-nav-wrapper">
          <nav className="hm-navbar" aria-label="Landing navigation">
            <a
              className="hm-logo"
              href="/"
              onClick={e => {
                e.preventDefault()
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            >
              <img src="/logo.png" alt="HekaMama" className="hm-logo-img" />
              <span>HekaMama</span>
            </a>

            <div className="hm-nav-links">
              <a
                className="hm-nav-link"
                href="#features"
                onClick={e => {
                  e.preventDefault()
                  scrollTo('features')
                }}
              >
                Ibyo dukora
              </a>
              <a
                className="hm-nav-link"
                href="#services"
                onClick={e => {
                  e.preventDefault()
                  scrollTo('services')
                }}
              >
                Serivisi
              </a>
              <a
                className="hm-nav-link"
                href="#why"
                onClick={e => {
                  e.preventDefault()
                  scrollTo('why')
                }}
              >
                Kuki HekaMama
              </a>
              <a
                className="hm-nav-link"
                href="#contact"
                onClick={e => {
                  e.preventDefault()
                  scrollTo('contact')
                }}
              >
                Twandikire
              </a>
            </div>

            <div className="hm-nav-actions">
              <button
                type="button"
                className="hm-theme-switch"
                onClick={() => setTheme(t => (t === 'dark' ? 'light' : 'dark'))}
                aria-label="Hindura ibara"
              >
                <span className="hm-theme-switch-track">
                  <span className={`hm-theme-switch-thumb ${theme === 'light' ? 'translate-x' : ''}`}>
                    <Ico name={theme === 'dark' ? 'moon' : 'sun'} size={11} />
                  </span>
                </span>
              </button>

              <button type="button" className="hm-btn-login" onClick={onEnter}>
                Injira
              </button>
              <button type="button" className="hm-btn-nav-primary" onClick={onEnter}>
                Tangira
              </button>
            </div>
          </nav>
        </header>

        <main>
          {/* HERO */}
          <section className="hm-hero">
            <div className="hm-hero-left">
              <p className="hm-hero-label">
                <span className="hm-line" />
                UBUZIMA BW'UMUBYEYI N'UMWANA • RWANDA
              </p>

              <h1 className="hm-hero-title">
                Ubuzima bwiza ku babyeyi <br />
                <span className="hm-text-gradient">n'abana, mu Rwanda.</span>
              </h1>

              <p className="hm-hero-desc">
                HekaMama ikorana n'ababyeyi, abakobwa, abaganga n'abajyanama mu buzima bwo mu Rwanda.
                Kurikirana inda, imikoro y'ubuzima, imihango, imirire, serivisi zo mu rugo  byose mu
                Kinyarwanda, kuri telefone yawe.
              </p>

              <div className="hm-hero-btns">
                <button type="button" className="hm-btn-hero-primary" onClick={onEnter}>
                  Tangira HekaMama
                  <Ico name="arrow-right" size={18} />
                </button>
                <button
                  type="button"
                  className="hm-btn-hero-outline"
                  onClick={() => scrollTo('services')}
                >
                  Reba serivisi
                </button>
              </div>

              <div className="hm-trusted">
                <div className="hm-avatars" aria-hidden="true">
                  <img src="/logo.png" alt="" />
                  <img src="/logo.png" alt="" />
                  <img src="/logo.png" alt="" />
                </div>
                <div className="hm-trusted-text">
                  <p>Yakorewe ku babyeyi n'abaganga mu Rwanda</p>
                  <a
                    href="#why"
                    onClick={e => {
                      e.preventDefault()
                      scrollTo('why')
                    }}
                  >
                    KUKI HEKAMAMA →
                  </a>
                </div>
              </div>
            </div>

            <div className="hm-hero-right">
              <div className="hm-image-wrapper">
                <img
                  src="/landing-hero.jpg?v=3"
                  alt="Umukobwa uri kwerekana porogaramu ya HekaMama kuri terefone ye, yambaye umupira w'igihugu cya Rwanda"
                  className="hm-hero-img"
                  loading="eager"
                  decoding="async"
                />

                <div className="hm-widget hm-widget-preg" aria-hidden="true">
                  <div className="hm-widget-header">
                    <span className="hm-dot-pink" />
                    Urugendo rw'Inda
                  </div>
                  <div className="hm-widget-num">
                    28 <span>ibyumweru</span>
                  </div>
                  <div className="hm-chart">
                    <div className="hm-bar" style={{ height: '40%' }} />
                    <div className="hm-bar" style={{ height: '55%' }} />
                    <div className="hm-bar hm-bar-active" style={{ height: '70%' }} />
                    <div className="hm-bar" style={{ height: '60%' }} />
                    <div className="hm-bar" style={{ height: '85%' }} />
                    <div className="hm-bar hm-bar-active" style={{ height: '100%' }} />
                  </div>
                  <div className="hm-widget-footer">
                    <span className="text-green">Igice cya 3</span> · 84% byarangiye
                  </div>
                </div>

                <div className="hm-widget hm-widget-ai" aria-hidden="true">
                  <div className="hm-widget-header">
                    <span className="hm-dot-blue" />
                    Umufasha HekaMama
                  </div>
                  <div className="hm-ai-msg">
                    Muraho! Ndi HekaMama. Ni iki nshobora kugufashamo uyu munsi ku buzima bw'umubyeyi?
                  </div>
                  <div className="hm-ai-input">
                    Andika ikibazo...
                    <Ico name="send" size={12} />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* FEATURES */}
          <section id="features" className="hm-section">
            <div className="hm-section-header">
              <h2 className="hm-section-title">Ibyo HekaMama ikorera umuryango wawe</h2>
              <p className="hm-section-desc">
                Serivisi zigezweho, zoroshye kandi zubahiriza umuco nyarwanda, kuva ku gutwita kugeza
                ku kubyara no gukurira kw'umwana.
              </p>
            </div>

            <div id="services" className="hm-services-grid">
              <article className="hm-service-card">
                <div className="hm-service-icon-wrapper">
                  <Ico name="baby" size={22} />
                </div>
                <h3>Urugendo rw'Inda</h3>
                <p>
                  Kurikirana ibyumweru, amasura (ANC), ubuzima bw'umwana n'ibimenyetso by'akaga mu gihe
                  cyo gutwita.
                </p>
              </article>

              <article className="hm-service-card">
                <div className="hm-service-icon-wrapper">
                  <Ico name="droplet" size={22} />
                </div>
                <h3>Abakobwa bari Mukwezi</h3>
                <p>
                  Kurikirana ukwezi kwawe, andika ibimenyetso by'umubiri n'ubuzima bwa buri
                  munsi.
                </p>
              </article>

              <article className="hm-service-card">
                <div className="hm-service-icon-wrapper">
                  <Ico name="flame" size={22} />
                </div>
                <h3>Imikoro y'Ubuzima</h3>
                <p>
                  Imikoro mito ya buri munsi: kunywa amazi, imyitozo yoroheje, indyo yuzuye n'ibindi bigufasha kumera neza
                </p>
              </article>

              <article className="hm-service-card">
                <div className="hm-service-icon-wrapper">
                  <Ico name="salad" size={22} />
                </div>
                <h3>Imirire</h3>
                <p>
                  Inyigisho z'imirire ku batwite, abonsa n'abana ndetse nimitekere y'ibiryo bikunda kuboneka mu Rwanda.
                </p>
              </article>

              <article className="hm-service-card">
                <div className="hm-service-icon-wrapper">
                  <Ico name="moto" size={22} />
                </div>
                <h3>Serivisi zo mu Rugo</h3>
                <p>
                  Shakisha abaganga, abaforomo, ibitaro biri hafi cyangwa ufate randevu yo gusurwa mu rugo rwawe.
                </p>
              </article>

              <article className="hm-service-card">
                <div className="hm-service-icon-wrapper">
                  <Ico name="chat" size={22} />
                </div>
                <h3>Umufasha w'Ubuzima</h3>
                <p>Baza ibibazo ku buzima bw'umubyeyi n'umwana mu Kinyarwanda.</p>
              </article>
            </div>
          </section>

          {/* WHY */}
          <section id="why" className="hm-section">
            <div className="hm-section-header">
              <h2 className="hm-section-title">Kuki HekaMama yihariye</h2>
              <p className="hm-section-desc">
                Yakorewe mu Rwanda, ikorera abanyarwanda ikorwa mu rurimi rwacu, kandi ku buzima bwacu.
              </p>
            </div>

            <div className="hm-services-grid">
              <article className="hm-service-card">
                <div className="hm-service-icon-wrapper">
                  <Ico name="shield-check" size={22} />
                </div>
                <h3>Byizewe kandi byihariye</h3>
                <p>
                  Amakuru yawe arihariye. Nta muntu abona amakuru ku buzima bwawe utamuhaye uburenganzira.
                </p>
              </article>

              <article className="hm-service-card">
                <div className="hm-service-icon-wrapper">
                  <Ico name="users" size={22} />
                </div>
                <h3>Umuryango wose</h3>
                <p>
                  Ababyeyi, abagabo n'abakobwa bose bashobora gukoresha HekaMama, buri wese akabona
                  ibimukwiye.
                </p>
              </article>

              <article className="hm-service-card">
                <div className="hm-service-icon-wrapper">
                  <Ico name="health" size={22} />
                </div>
                <h3>Bikorana n'abaganga</h3>
                <p>
                  Vugana n'abaforomo n'abaganga bemejwe. Ubufasha bwihutirwa buhari amasaha 24.
                </p>
              </article>
            </div>
          </section>

          {/* CTA */}
          <section className="hm-cta">
            <div className="hm-cta-box">
              <h2>Tangira urugendo rwawe uyu munsi</h2>
              <p>
                Konti ni ubuntu. Injira ukoreshe HekaMama ku telefone yawe cyangwa kuri mudasobwa.
              </p>
              <button type="button" className="hm-btn-hero-primary" onClick={onEnter}>
                Fungura HekaMama
                <Ico name="arrow-right" size={18} />
              </button>
            </div>
          </section>
        </main>

        {/* FOOTER */}
        <footer id="contact" className="hm-dark-footer">
          <div className="hm-footer-container">
            <div className="hm-footer-top">
              <div className="hm-contact-item">
                <Ico name="phone" size={22} className="hm-f-icon" />
                <div>
                  <h5>Hamagara</h5>
                  <p>+250 783 694 911</p>
                </div>
              </div>
              <div className="hm-contact-item">
                <Ico name="mail" size={22} className="hm-f-icon" />
                <div>
                  <h5>Imeyili</h5>
                  <p>hekamamainnitiatives@gmail.com</p>
                </div>
              </div>
              <div className="hm-contact-item">
                <Ico name="location" size={22} className="hm-f-icon" />
                <div>
                  <h5>Aho turi</h5>
                  <p>Kigali, Rwanda</p>
                </div>
              </div>
            </div>

            <div className="hm-footer-divider" />

            <div className="hm-footer-middle">
              <div>
                <div className="hm-footer-logo">
                  <Logo size={36} white />
                </div>
                <p className="hm-brand-desc">
                  HekaMama ni porogaramu y'ubuzima bw'umubyeyi n'umwana mu Rwanda. Ikorana n'ababyeyi,
                  abakobwa, abaganga n'abajyanama mu buzima bwo mu Rwanda kandi mu Kinyarwanda.
                </p>
                <h4 className="hm-social-title">Dukurikire</h4>
                <div className="hm-social-links">
                  <a href="#" className="hm-social-btn hm-fb" aria-label="Facebook">
                    <Ico name="users" size={14} />
                  </a>
                  <a href="#" className="hm-social-btn hm-tw" aria-label="Instagram">
                    <Ico name="camera" size={14} />
                  </a>
                  <a href="#" className="hm-social-btn hm-wa" aria-label="WhatsApp">
                    <Ico name="chat" size={14} />
                  </a>
                </div>
              </div>

              <div>
                <h4 className="hm-col-title">Ibyo dukora</h4>
                <div className="hm-links-grid">
                  <a href="#features">Urugendo rw'Inda</a>
                  <a href="#features">Imihango</a>
                  <a href="#features">Imikoro</a>
                  <a href="#features">Imirire</a>
                  <a href="#features">Serivisi</a>
                  <a href="#features">Umufasha AI</a>
                </div>
              </div>

              <div>
                <h4 className="hm-col-title">Menyesha ukoresheje imeyili</h4>
                <p className="hm-sub-desc">
                  Andika imeyili yawe kugira ngo ubone amakuru mashya ku HekaMama.
                </p>
                <form className="hm-subscribe-form" onSubmit={e => e.preventDefault()}>
                  <input type="email" placeholder="you@example.com" aria-label="Imeyili" />
                  <button type="submit" aria-label="Ohereza">
                    <Ico name="send" size={16} />
                  </button>
                </form>
              </div>
            </div>

            <div className="hm-footer-bottom">
              <p>© {new Date().getFullYear()} HekaMama. Byose birafitwe. Yakorewe mu Rwanda.</p>
              <div className="hm-bottom-links">
                <a href="#why">Amabwiriza y'ubuzima bwite</a>
                <a href="#why">Amabwiriza y'ikoreshwa</a>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}