import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Ico } from './Icons'

const RESEND_COOLDOWN = 60

export default function ForgotPassword({ onBack }: { onBack: () => void }) {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [countdown, setCountdown] = useState(0)
  const [resending, setResending] = useState(false)

  useEffect(() => {
    if (countdown <= 0) return
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [countdown])

  const sendReset = async (targetEmail: string, isResend = false) => {
    if (isResend) setResending(true)
    else setLoading(true)
    setError('')

    const { error } = await supabase.auth.resetPasswordForEmail(targetEmail.trim(), {
      redirectTo: `${window.location.origin}/`,
    })

    if (isResend) setResending(false)
    else setLoading(false)

    if (error) {
      setError(error.message)
      return false
    }

    setSent(true)
    setCountdown(RESEND_COOLDOWN)
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await sendReset(email)
  }

  const handleResend = async () => {
    if (countdown > 0 || resending) return
    await sendReset(email, true)
  }

  // ────────────────────────────────────────────────
  // SUCCESS VIEW — check your inbox
  // ────────────────────────────────────────────────
  if (sent) {
    return (
      <div className="hauth-wrap">
        <div className="hauth-glow" />
        <div className="hauth-card">
          <div className="hauth-icon-badge success">
            <Ico name="mail-check" size={34} strokeWidth={2.2} />
          </div>

          <h2 className="hauth-title">Reba imeyili yawe</h2>
          <p className="hauth-subtitle">
            Twakohereje umurongo wo guhindura ijambobanga. Kanda umurongo uri mu imeyili kugira ngo ukomeze.
          </p>

          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <span className="hauth-chip">
              <Ico name="mail" size={14} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{email}</span>
            </span>
          </div>

          <div className="hauth-steps">
            <div className="hauth-step">
              <span className="hauth-step-num">1</span>
              <span className="hauth-step-label">Fungura imeyili</span>
            </div>
            <div className="hauth-step">
              <span className="hauth-step-num">2</span>
              <span className="hauth-step-label">Kanda umurongo</span>
            </div>
            <div className="hauth-step">
              <span className="hauth-step-num">3</span>
              <span className="hauth-step-label">Andika ijambobanga</span>
            </div>
          </div>

          <div
            className="hauth-banner"
            style={{
              background: 'var(--bg-main)',
              color: 'var(--text-muted)',
              border: '1px solid var(--border)',
            }}
          >
            <Ico name="alert-circle" size={16} style={{ flexShrink: 0, color: 'var(--primary)' }} />
            <span style={{ fontSize: 12, fontWeight: 600 }}>
              Ntubonye imeyili? Reba muri <b>Spam</b> cyangwa <b>Promotions</b>.
            </span>
          </div>

          <button
            className="hauth-btn secondary"
            onClick={handleResend}
            disabled={countdown > 0 || resending}
            style={{ marginTop: 8 }}
          >
            {resending ? (
              <>
                <span className="hauth-spinner" style={{ borderColor: 'var(--border)', borderTopColor: 'var(--primary)' }} />
                Turasubiramo...
              </>
            ) : countdown > 0 ? (
              <>
                <Ico name="refresh" size={16} />
                Subiramo mu {countdown}s
              </>
            ) : (
              <>
                <Ico name="refresh" size={16} />
                Ohereza ukundi
              </>
            )}
          </button>

          <div className="hauth-divider">cyangwa</div>

          <button className="hauth-link" onClick={onBack}>
            <Ico name="arrow-left" size={16} />
            Subira ku kwinjira
          </button>

          <div className="hauth-secure">
            <Ico name="shield-check" size={14} />
            <span>Umurongo ni wihariye kandi uzarangira mu isaha imwe</span>
          </div>
        </div>
      </div>
    )
  }

  // ────────────────────────────────────────────────
  // FORM VIEW — enter email
  // ────────────────────────────────────────────────
  return (
    <div className="hauth-wrap">
      <div className="hauth-glow" />
      <div className="hauth-card">
        <div className="hauth-icon-badge">
          <Ico name="key" size={32} strokeWidth={2.2} />
        </div>

        <h2 className="hauth-title">Wibagiwe ijambobanga?</h2>
        <p className="hauth-subtitle">
          Andika imeyili yawe. Tuzakohereza umurongo wo guhindura ijambobanga.
        </p>

        <form onSubmit={handleSubmit}>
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
              autoFocus
            />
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
                Turiko...
              </>
            ) : (
              <>
                <Ico name="send" size={16} />
                Ohereza umurongo
              </>
            )}
          </button>
        </form>

        <div className="hauth-divider">cyangwa</div>

        <button className="hauth-link" onClick={onBack}>
          <Ico name="arrow-left" size={16} />
          Subira ku kwinjira
        </button>

        <div className="hauth-secure">
          <Ico name="shield-check" size={14} />
          <span>Amakuru yawe arinzwe</span>
        </div>
      </div>
    </div>
  )
}