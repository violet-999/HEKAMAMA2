import { useState } from 'react'
import { 
  ArrowRight, Activity, HeartPulse, Apple, BookOpen, 
  Baby, Hospital, Sun, Moon, Send, CheckCircle2,
  MapPin, Phone, Mail
} from 'lucide-react'
import { useTheme } from '../lib/theme'
import './Landing.css'

// Social Icons
const InstagramIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
);
const WhatsAppIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
);
const FacebookIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
);

const T = {
  rw: {
    nav: ['Ahabanza', "Urugendo rw'inda", 'Imirire', 'Kwiga', 'Serivisi'],
    login: 'Kwinjira',
    register: 'Tangira',
    heroTop: 'Ubuzima, mu buryo bwa digitale.',
    heroTitle1: 'HekaMama, urugendo',
    heroTitle2: "rw'ubuzima bw'umubyeyi.",
    heroDesc: "HekaMama ni umufasha wawe mu rugendo rwo gutwita, kubyara no kurera. Menya uko witaho, uko urya neza n'uko ukurikirana imikurire y'umwana wawe.",
    btnStart: 'Tangira urugendo',
    btnLearn: 'Menya HekaMama',
    trusted: 'Yizewe n\'ababyeyi 12,000+ mu Rwanda',
    
    w1Title: "Urugendo rw'inda",
    w1Status: 'Umubiri wawe uhagaze neza',
    w2Title: 'Umufasha AI',
    w2Msg: 'Muraho! Nshobora kugufasha iki uyu munsi?',
    w2Input: 'Andika ikibazo cyawe...',

    srvTitle: 'Serivisi zacu',
    srvDesc: 'Ibintu byose ukeneye mu rugendo rw\'ububyeyi, ahantu hamwe.',
    srv1: "Urugendo rw'inda", srv1d: 'Kurikirana aho ugeze mu nda no kubona amasomo y\'icyumweru.',
    srv2: 'Imirire myiza', srv2d: 'Menya ibiryo byiza n\'ifunguro rya buri munsi rikwiye umubiri wawe.',
    srv3: 'Kwiga', srv3d: 'Bona amasomo ku buzima bw\'umubyeyi n\'umwana mu buryo bworoshye.',
    srv4: 'Konsa no kwita ku mwana', srv4d: 'Menya uko wonsa neza n\'uko wita ku mwana wawe mu gihe cy\'ubusore.',
    srv5: "Serivisi z'ubuvuzi", srv5d: 'Menya ibigo nderabuzima biri hafi yawe n\'abaganga baboneka.',
    srv6: 'Imikoro ya buri munsi', srv6d: 'Kora imyitozo yoroshye yo kwita ku buzima bwawe buri munsi.',

    ctaTitle: 'Tangira urugendo rwawe na HekaMama.',
    ctaDesc: 'Menya byinshi, wite ku buzima bwawe kandi ukure umwana wawe mu buzima bwiza.',
    ctaBtn: 'Tangira nonaha',
    
    findUs: 'Aho tubarizwa',
    findUsDesc: 'Kigali, Rwanda',
    callUs: 'Duhamagare',
    mailUs: 'Twandikire',
    footDesc: 'Dukorera hamwe kubuzima bwiza bw\'ababyeyi n\'abana mu Rwanda.',
    followUs: 'Dukurikire',
    usefulLinks: 'Amahuza y\'Ingirakamaro',
    link1: 'Ahabanza', link2: 'Ibyerekeye', link3: 'Serivisi', link4: 'Amasomo', link5: 'Twandikire', link6: 'Politiki y\'Ibanga',
    subscribe: 'Iyandikishe',
    subDesc: 'Ntuzacikwe n\'amakuru mashya, yuzuza ifishi iri hepfo.',
    rights: 'Copyright © 2024 HekaMama Inc. Uburenganzira bwose burafitwe.',
    terms: 'Amabwiriza', privacy: 'Politiki', contact: 'Twandikire'
  },
  en: {
    nav: ['Home', 'Pregnancy', 'Nutrition', 'Learn', 'Services'],
    login: 'Login',
    register: 'Start',
    heroTop: 'Life, in sync.',
    heroTitle1: 'HekaMama, the journey',
    heroTitle2: 'of motherhood.',
    heroDesc: 'HekaMama is your companion through pregnancy, childbirth, and parenting. Learn how to care for yourself, eat well, and track your child\'s growth.',
    btnStart: 'Start Journey',
    btnLearn: 'Learn about HekaMama',
    trusted: 'Trusted by 12,000+ mothers in Rwanda',
    
    w1Title: 'Pregnancy Journey',
    w1Status: 'Steady & Healthy',
    w2Title: 'AI Assistant',
    w2Msg: 'Hello! How can I help you today?',
    w2Input: 'Type your question...',

    srvTitle: 'Our Services',
    srvDesc: 'Everything you need for your motherhood journey, in one place.',
    srv1: 'Pregnancy Journey', srv1d: 'Track your progress and receive weekly educational lessons.',
    srv2: 'Healthy Nutrition', srv2d: 'Discover healthy foods and practical daily meal plans.',
    srv3: 'Learn', srv3d: 'Access maternal and child health education in a simple way.',
    srv4: 'Breastfeeding & Care', srv4d: 'Learn how to breastfeed and care for your newborn.',
    srv5: 'Health Services', srv5d: 'Find nearby healthcare facilities and available doctors.',
    srv6: 'Daily Wellness', srv6d: 'Participate in simple daily activities to care for your health.',

    ctaTitle: 'Start your journey with HekaMama.',
    ctaDesc: 'Learn more, care for your health, and raise your child in good health.',
    ctaBtn: 'Start Now',

    findUs: 'Find us',
    findUsDesc: 'Kigali, Rwanda',
    callUs: 'Call us',
    mailUs: 'Mail us',
    footDesc: 'Working together for the health of mothers and children in Rwanda.',
    followUs: 'Follow us',
    usefulLinks: 'Useful Links',
    link1: 'Home', link2: 'About', link3: 'Services', link4: 'Learn', link5: 'Contact', link6: 'Privacy Policy',
    subscribe: 'Subscribe',
    subDesc: "Don't miss to subscribe to our new feeds, kindly fill the form below.",
    rights: 'Copyright © 2024 HekaMama Inc. All rights reserved.',
    terms: 'Terms', privacy: 'Policy', contact: 'Contact'
  }
}

export default function Landing({ onEnter }: { onEnter: (mode: 'login' | 'register') => void }) {
  const [lang, setLang] = useState<'rw' | 'en'>('rw')
  const { theme, toggle } = useTheme()
  const t = T[lang]

  return (
    <div className="hm-landing-root" data-theme={theme}>
      <div className="hm-main-container">
        
        {/* Ambient Background Glows */}
        <div className="hm-glow hm-glow-blue"></div>
        <div className="hm-glow hm-glow-pink"></div>

        {/* FLOATING NAVBAR */}
        <nav className="hm-nav-wrapper">
          <div className="hm-navbar">
            <div className="hm-logo">
              <img src="/logo.png" alt="HekaMama" className="hm-logo-img" />
              <span>HekaMama</span>
            </div>

            <div className="hm-nav-links">
              {t.nav.map((link, i) => (
                <a key={i} href={`#hm-sec-${i}`} className="hm-nav-link">{link}</a>
              ))}
            </div>

            <div className="hm-nav-actions">
              <button onClick={() => setLang(lang === 'rw' ? 'en' : 'rw')} className="hm-lang-btn">
                {lang === 'rw' ? 'EN' : 'RW'}
              </button>

              {/* Theme Toggle */}
              <button onClick={toggle} className="hm-theme-switch" aria-label="Toggle Theme">
                <div className="hm-theme-switch-track">
                  <div className={`hm-theme-switch-thumb ${theme === 'light' ? 'translate-x' : ''}`}>
                    {theme === 'dark' ? <Moon size={12} /> : <Sun size={12} />}
                  </div>
                </div>
              </button>

              <button onClick={() => onEnter('login')} className="hm-btn-login">
                {t.login}
              </button>
              <button onClick={() => onEnter('register')} className="hm-btn-nav-primary">
                {t.register}
              </button>
            </div>
          </div>
        </nav>

        {/* HERO SECTION */}
        <header className="hm-hero">
          <div className="hm-hero-left">
            <div className="hm-hero-label">
              <span className="hm-line"></span> {t.heroTop}
            </div>
            <h1 className="hm-hero-title">
              {t.heroTitle1} <br />
              <span className="hm-text-gradient">{t.heroTitle2}</span>
            </h1>
            <p className="hm-hero-desc">{t.heroDesc}</p>
            
            <div className="hm-hero-btns">
              <button onClick={() => onEnter('register')} className="hm-btn-hero-primary">
                {t.btnStart} <ArrowRight size={18} />
              </button>
              <a href="#hm-sec-1" className="hm-btn-hero-outline">
                {t.btnLearn}
              </a>
            </div>

            <div className="hm-trusted">
              <div className="hm-avatars">
                {/* Reliable Mobile Images */}
                <img src="https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=100" alt="User" />
                <img src="https://images.pexels.com/photos/3768149/pexels-photo-3768149.jpeg?auto=compress&cs=tinysrgb&w=100" alt="User" />
                <img src="https://images.pexels.com/photos/3184394/pexels-photo-3184394.jpeg?auto=compress&cs=tinysrgb&w=100" alt="User" />
              </div>
              <div className="hm-trusted-text">
                <p>{t.trusted}</p>
                <a href="#hm-sec-0">SEE THEIR STORIES →</a>
              </div>
            </div>
          </div>

          <div className="hm-hero-right">
            <div className="hm-image-wrapper">
              {/* Reliable Mobile Image */}
              <img 
                src="https://images.pexels.com/photos/3768131/pexels-photo-3768131.jpeg?auto=compress&cs=tinysrgb&w=800" 
                alt="African Mother" 
                className="hm-hero-img"
              />
            </div>

            {/* Floating Widget 1 */}
            <div className="hm-widget hm-widget-preg">
              <div className="hm-widget-header">
                <span className="hm-dot-pink"></span> {t.w1Title}
              </div>
              <div className="hm-widget-num">
                24 <span>weeks</span>
              </div>
              <div className="hm-chart">
                <div className="hm-bar" style={{height: '40%'}}></div>
                <div className="hm-bar" style={{height: '60%'}}></div>
                <div className="hm-bar" style={{height: '50%'}}></div>
                <div className="hm-bar" style={{height: '80%'}}></div>
                <div className="hm-bar hm-bar-active" style={{height: '100%'}}></div>
              </div>
              <div className="hm-widget-footer">
                <CheckCircle2 size={12} className="text-green" /> {t.w1Status}
              </div>
            </div>

            {/* Floating Widget 2 */}
            <div className="hm-widget hm-widget-ai">
              <div className="hm-widget-header">
                <span className="hm-dot-blue"></span> {t.w2Title}
              </div>
              <div className="hm-ai-msg">"{t.w2Msg}"</div>
              <div className="hm-ai-input">
                <span>{t.w2Input}</span>
                <Send size={14} />
              </div>
            </div>
          </div>
        </header>

        {/* SERVICES SECTION */}
        <section className="hm-section" id="hm-sec-1">
          <div className="hm-section-header">
            <h2 className="hm-section-title">{t.srvTitle}</h2>
            <p className="hm-section-desc">{t.srvDesc}</p>
          </div>
          
          <div className="hm-services-grid">
            {[
              { icon: Activity, title: t.srv1, desc: t.srv1d },
              { icon: Apple, title: t.srv2, desc: t.srv2d },
              { icon: BookOpen, title: t.srv3, desc: t.srv3d },
              { icon: Baby, title: t.srv4, desc: t.srv4d },
              { icon: Hospital, title: t.srv5, desc: t.srv5d },
              { icon: HeartPulse, title: t.srv6, desc: t.srv6d }
            ].map((srv, i) => (
              <div key={i} className="hm-service-card">
                <div className="hm-service-icon-wrapper">
                  <srv.icon size={24} />
                </div>
                <h3>{srv.title}</h3>
                <p>{srv.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA SECTION */}
        <section className="hm-cta">
          <div className="hm-cta-box">
            <h2>{t.ctaTitle}</h2>
            <p>{t.ctaDesc}</p>
            <button onClick={() => onEnter('register')} className="hm-btn-hero-primary">
              {t.ctaBtn} <ArrowRight size={18} />
            </button>
          </div>
        </section>

        {/* NEW DARK FOOTER (Based on your image) */}
        <footer className="hm-dark-footer">
          <div className="hm-footer-container">
            
            {/* Top Row: Contact Info */}
            <div className="hm-footer-top">
              <div className="hm-contact-item">
                <MapPin className="hm-f-icon" size={24} />
                <div>
                  <h5>{t.findUs}</h5>
                  <p>{t.findUsDesc}</p>
                </div>
              </div>
              <div className="hm-contact-item">
                <Phone className="hm-f-icon" size={24} />
                <div>
                  <h5>{t.callUs}</h5>
                  <p>+250 783 694 911</p>
                </div>
              </div>
              <div className="hm-contact-item">
                <Mail className="hm-f-icon" size={24} />
                <div>
                  <h5>{t.mailUs}</h5>
                  <p>imheritier9@gmail.com</p>
                </div>
              </div>
            </div>

            <div className="hm-footer-divider"></div>

            {/* Middle Row: Brand, Links, Subscribe */}
            <div className="hm-footer-middle">
              {/* Brand Column */}
              <div className="hm-footer-brand">
                <div className="hm-logo hm-footer-logo">
                  <img src="/logo.png" alt="HekaMama" className="hm-logo-img" />
                  <span>HekaMama</span>
                </div>
                <p className="hm-brand-desc">{t.footDesc}</p>
                <h4 className="hm-social-title">{t.followUs}</h4>
                <div className="hm-social-links">
                  <a href="#" className="hm-social-btn hm-fb"><FacebookIcon /></a>
                  <a href="#" className="hm-social-btn hm-tw"><InstagramIcon /></a>
                  <a href="https://wa.me/250783694911" target="_blank" rel="noreferrer" className="hm-social-btn hm-wa"><WhatsAppIcon /></a>
                </div>
              </div>

              {/* Links Column */}
              <div className="hm-footer-links-col">
                <h4 className="hm-col-title">{t.usefulLinks}</h4>
                <div className="hm-links-grid">
                  <a href="#">{t.link1}</a>
                  <a href="#">{t.link2}</a>
                  <a href="#">{t.link3}</a>
                  <a href="#">{t.link4}</a>
                  <a href="#">{t.link5}</a>
                  <a href="#">{t.link6}</a>
                </div>
              </div>

              {/* Subscribe Column */}
              <div className="hm-footer-sub-col">
                <h4 className="hm-col-title">{t.subscribe}</h4>
                <p className="hm-sub-desc">{t.subDesc}</p>
                <div className="hm-subscribe-form">
                  <input type="email" placeholder="Email Address" />
                  <button type="button"><Send size={16} /></button>
                </div>
              </div>
            </div>

            {/* Bottom Row: Copyright & Links */}
            <div className="hm-footer-bottom">
              <p>{t.rights}</p>
              <div className="hm-bottom-links">
                <a href="#">Home</a>
                <a href="#">{t.terms}</a>
                <a href="#">{t.privacy}</a>
                <a href="#">{t.contact}</a>
              </div>
            </div>

          </div>
        </footer>
      </div>
    </div>
  )
}