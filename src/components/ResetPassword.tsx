import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function ResetPassword() {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [hasRecovery, setHasRecovery] = useState(true)

  useEffect(() => {
    // If someone opens this view without a recovery session, kick them out
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) setHasRecovery(false)
    })
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password.length < 8) {
      setError('Ijambobanga rigomba kuba nibura inyuguti 8.')
      return
    }
    if (password !== confirm) {
      setError('Amagambo abiri yanditswe ntahuye.')
      return
    }

    setLoading(true)
    const { error } = await supabase.auth.updateUser({ password })
    setLoading(false)

    if (error) {
      setError(error.message)
      return
    }

    setSuccess(true)
    // Sign out so they must log in with the new password
    setTimeout(async () => {
      await supabase.auth.signOut()
      window.location.hash = ''
      window.location.href = '/'
    }, 1500)
  }

  if (!hasRecovery) {
    return (
      <div className="card" style={{ maxWidth: 400, margin: '40px auto', textAlign: 'center' }}>
        <h2>⚠️ Umurongo ntukora</h2>
        <p className="mu">
          Umurongo wo guhindura ijambobanga ntubonetse cyangwa warangiye. Ongera usabe umurongo mushya.
        </p>
        <button className="btn" onClick={() => { window.location.href = '/' }} style={{ marginTop: 16 }}>
          Subira ku kwinjira
        </button>
      </div>
    )
  }

  if (success) {
    return (
      <div className="card" style={{ maxWidth: 400, margin: '40px auto', textAlign: 'center' }}>
        <h2>✅ Ijambobanga ryahinduwe</h2>
        <p className="mu">Urasubizwa ku kwinjira...</p>
      </div>
    )
  }

  return (
    <div className="card" style={{ maxWidth: 400, margin: '40px auto' }}>
      <h2>Ijambobanga rishya</h2>
      <p className="mu" style={{ marginBottom: 16 }}>
        Andika ijambobanga rishya. Rigomba kuba nibura inyuguti 8.
      </p>

      <form onSubmit={handleSubmit}>
        <label>Ijambobanga rishya</label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          minLength={8}
          autoComplete="new-password"
        />

        <label>Emeza ijambobanga rishya</label>
        <input
          type="password"
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder="••••••••"
          minLength={8}
          autoComplete="new-password"
        />

        {error && <p style={{ color: 'red', fontSize: 13 }}>{error}</p>}

        <button className="btn" disabled={loading} style={{ marginTop: 8 }}>
          {loading ? 'Kohereza...' : 'Hindura ijambobanga'}
        </button>
      </form>
    </div>
  )
}