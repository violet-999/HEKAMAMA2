import { useState } from 'react'
import { supabase } from '../lib/supabase'
import ForgotPassword from './ForgotPassword'
import { Ico } from './Icons'

type Mode = 'login' | 'signup' | 'forgot'

const ROLES: { value: string; label: string }[] = [
  { value: 'mother', label: 'Umubyeyi (Mother)' },
  { value: 'girl', label: 'Umukobwa (Girl)' },
  { value: 'husband', label: 'Umugabo (Husband)' },
  { value: 'nurse', label: 'Infermiye (Nurse)' },
  { value: 'midwife', label: "Umuforomo w'inda (Midwife)" },
  { value: 'doctor', label: 'Muganga (Doctor)' },
  { value: 'moto', label: 'Umushoferi wa Moto (Moto Driver)' },
]

const PROFESSIONAL_ROLES = ['nurse', 'midwife', 'doctor']
const isProfessional = (role: string) => PROFESSIONAL_ROLES.includes(role)

export default function Auth() {
  const [mode, setMode] = useState<Mode>('login')

  // Login
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [showLoginPw, setShowLoginPw] = useState(false)

  // Signup
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showSignupPw, setShowSignupPw] = useState(false)
  const [displayName, setDisplayName] = useState('')
  const [role, setRole] = useState('mother')
  const [phone, setPhone] = useState('')
  const [district, setDistrict] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const clearMessages = () => {
    setError('')
    setSuccess('')
  }

  // ─── Login ────────────────────────────────────────────
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    clearMessages()
    setLoading(true)

    const { error } = await supabase.auth.signInWithPassword({
      email: loginEmail.trim(),
      password: loginPassword,
    })

    setLoading(false)
    if (error) setError(error.message)
  }

  // ─── Sign up ──────────────────────────────────────────
  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    clearMessages()

    if (password.length < 8) {
      setError('Ijambobanga rigomba kuba nibura inyuguti 8.')
      return
    }
    if (password !== confirmPassword) {
      setError('Amagambo abiri yanditswe ntahuye.')
      return
    }
    if (isProfessional(role) && !phone.trim()) {
      setError("Abaganga n'abaforomo bagomba kwandika nimero ya telefoni.")
      return
    }

    setLoading(true)

    const metadata: Record<string, any> = {
      display_name: displayName.trim() || 'Umukoresha',
      role,
      district: district.trim() || 'Rwanda',
    }
    if (phone.trim()) metadata.phone = phone.trim()

    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: metadata },
    })

    setLoading(false)

    if (error) {
      setError(error.message)
      return
    }

    if (isProfessional(role)) {
      setSuccess(
        "Konti yawe yarakozwe! Utegereje kwemezwa n'umuyobozi. Ushobora kwinjira nonaha ariko ntuzabona abarwayi kugeza bemejwe."
      )
    } else {
      setSuccess(
        'Konti yawe yarakozwe! Reba imeyili yawe kugira ngo wemeze, hanyuma winjire.'
      )
    }

    setEmail('')
    setPassword('')
    setConfirmPassword('')
    setDisplayName('')
    setPhone('')
    setDistrict('')

    setTimeout(() => {
      setMode('login')
      setSuccess('')
    }, 4000)
  }

  // ─── Forgot password ──────────────────────────────────
  if (mode === 'forgot') {
    return (
      <ForgotPassword
        onBack={() => {
          setMode('login')
          clearMessages()
        }}
      />
    )
  }

  // ─── Sign up view ─────────────────────────────────────
  if (mode === 'signup') {
    return (
      <div className="hauth-wrap">
        <div className="hauth-glow" />
        <div className="hauth-card">
          <div className="hauth-icon-badge">
            <img src="/logo.png" alt="HekaMama" />
          </div>

          <h2 className="hauth-title">Fungura konti</h2>
          <p className="hauth-subtitle">Iyandikishe kuri HekaMama.</p>

          <form onSubmit={handleSignup}>
            <div className="hauth-input-wrap">
              <span className="hauth-input-icon">
                <Ico name="user" size={18} />
              </span>
              <input
                className="hauth-input"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Uwase Aline"
                autoComplete="name"
              />
            </div>

            <div className="hauth-input-wrap">
              <span className="hauth-input-icon">
                <Ico name="mail" size={18} />
              </span>
              <input
                className="hauth-input"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>

            <div className="hauth-input-wrap">
              <span className="hauth-input-icon">
                <Ico name="heart" size={18} />
              </span>
              <select
                className="hauth-input"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                {ROLES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            {isProfessional(role) && (
              <div className="hauth-input-wrap">
                <span className="hauth-input-icon">
                  <Ico name="sos" size={18} />
                </span>
                <input
                  className="hauth-input"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="078..."
                  autoComplete="tel"
                />
              </div>
            )}

            <div className="hauth-input-wrap">
              <span className="hauth-input-icon">
                <Ico name="location" size={18} />
              </span>
              <input
                className="hauth-input"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="Kigali, Gasabo..."
              />
            </div>

            <div className="hauth-input-wrap with-toggle">
              <span className="hauth-input-icon">
                <Ico name="lock" size={18} />
              </span>
              <input
                className="hauth-input"
                type={showSignupPw ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                minLength={8}
                autoComplete="new-password"
              />
              <button
                type="button"
                className="hauth-input-toggle"
                onClick={() => setShowSignupPw((v) => !v)}
                aria-label={showSignupPw ? 'Hisha' : 'Erekana'}
              >
                <Ico name={showSignupPw ? 'eye-off' : 'eye'} size={18} />
              </button>
            </div>

            <div className="hauth-input-wrap with-toggle">
              <span className="hauth-input-icon">
                <Ico name="lock" size={18} />
              </span>
              <input
                className="hauth-input"
                type={showSignupPw ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                minLength={8}
                autoComplete="new-password"
              />
            </div>

            {error && (
              <div className="hauth-banner error">
                <Ico name="alert-circle" size={16} style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="hauth-banner success">
                <Ico name="check-circle" size={16} style={{ flexShrink: 0 }} />
                <span>{success}</span>
              </div>
            )}

            <button className="hauth-btn" disabled={loading} style={{ marginTop: 8 }}>
              {loading ? (
                <>
                  <span className="hauth-spinner" />
                  Turiko...
                </>
              ) : (
                <>
                  <Ico name="sparkles" size={16} />
                  Fungura konti
                </>
              )}
            </button>
          </form>

          <div className="hauth-divider">cyangwa</div>

          <button
            type="button"
            className="hauth-link"
            onClick={() => {
              setMode('login')
              clearMessages()
            }}
          >
            <Ico name="arrow-left" size={16} />
            Usanzwe ufite konti? Injira
          </button>

          <div className="hauth-secure">
            <Ico name="shield-check" size={14} />
            <span>Amakuru yawe arinzwe</span>
          </div>
        </div>
      </div>
    )
  }

  // ─── Login view ───────────────────────────────────────
  return (
    <div className="hauth-wrap">
      <div className="hauth-glow" />
      <div className="hauth-card">
        <div className="hauth-icon-badge">
          <img src="/logo.png" alt="HekaMama" />
        </div>

        <h2 className="hauth-title">Injira muri HekaMama</h2>
        <p className="hauth-subtitle">Ikaze! Injira kugira ngo ukomeze.</p>

        <form onSubmit={handleLogin}>
          <div className="hauth-input-wrap">
            <span className="hauth-input-icon">
              <Ico name="mail" size={18} />
            </span>
            <input
              className="hauth-input"
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>

          <div className="hauth-input-wrap with-toggle">
            <span className="hauth-input-icon">
              <Ico name="lock" size={18} />
            </span>
            <input
              className="hauth-input"
              type={showLoginPw ? 'text' : 'password'}
              required
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
            />
            <button
              type="button"
              className="hauth-input-toggle"
              onClick={() => setShowLoginPw((v) => !v)}
              aria-label={showLoginPw ? 'Hisha' : 'Erekana'}
            >
              <Ico name={showLoginPw ? 'eye-off' : 'eye'} size={18} />
            </button>
          </div>

          {error && (
            <div className="hauth-banner error">
              <Ico name="alert-circle" size={16} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          <button className="hauth-btn" disabled={loading} style={{ marginTop: 8 }}>
            {loading ? (
              <>
                <span className="hauth-spinner" />
                Turacyinjira...
              </>
            ) : (
              <>
                <Ico name="shield-check" size={16} />
                Injira
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('forgot')
              clearMessages()
            }}
            className="hauth-link"
            style={{ marginTop: 4 }}
          >
            <Ico name="key" size={15} />
            Wibagiwe ijambobanga?
          </button>
        </form>

        <div className="hauth-divider">cyangwa</div>

        <button
          type="button"
          className="hauth-link"
          onClick={() => {
            setMode('signup')
            clearMessages()
          }}
        >
          <Ico name="sparkles" size={16} />
          Nta konti ufite? Fungura konti
        </button>

        <div className="hauth-secure">
          <Ico name="shield-check" size={14} />
          <span>Amakuru yawe arinzwe</span>
        </div>
      </div>
    </div>
  )
}