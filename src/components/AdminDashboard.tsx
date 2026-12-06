import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Ico } from './Icons'

type Pro = { id: string, name: string, occupation: string, phone: string, photo_url: string, status?: string }

// Add goBack prop
export default function AdminDashboard({ goBack }: { goBack: () => void }) {
  const [pros, setPros] = useState<Pro[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  const load = async () => {
    try {
      setLoading(true)
      setErrorMsg('')
      const { data, error } = await supabase.from('professionals').select('*').order('created_at', { ascending: false })
      if (error) throw error
      if (data) setPros(data)
    } catch (err: any) {
      console.error("Dashboard Error:", err)
      setErrorMsg(err.message || 'Habaye ikibazo mu kubona abaganga.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleApprove = async (id: string) => {
    try {
      await supabase.from('professionals').update({ status: 'approved' }).eq('id', id)
      load()
    } catch (err) {
      alert('Ntibyakunze. Reba niba column "status" ibaho muri Supabase.')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Urifuza gusiba uyu muganga?')) return
    await supabase.from('professionals').delete().eq('id', id)
    load()
  }

  const pendingPros = pros.filter(p => !p.status || p.status === 'pending')
  const approvedPros = pros.filter(p => p.status === 'approved')

  return (
    <div className="card">
      <div className="row" style={{ marginBottom: 16 }}>
        {/* Changed to use the goBack function */}
        <button 
          onClick={goBack} 
          style={{ background: 'transparent', border: 0, color: 'var(--accent)', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 4 }}
        >
          ← Subira Ahabanza
        </button>
        <button 
          onClick={() => supabase.auth.signOut()} 
          style={{ background: 'var(--surface2)', color: 'red', border: 0, padding: '6px 12px', borderRadius: 8, fontWeight: 'bold', fontSize: 12 }}
        >
          Sohoka (Sign Out)
        </button>
      </div>

      <h2 style={{ marginBottom: 16 }}>Admin Dashboard</h2>

      {errorMsg && (
        <div style={{ background: '#fee2e2', color: '#991b1b', padding: 12, borderRadius: 8, marginBottom: 16, fontSize: 13 }}>
          <b>Error:</b> {errorMsg}
        </div>
      )}

      {loading && <p className="mu">Turashakisha abakozi...</p>}

      {/* PENDING APPROVALS */}
      {!loading && pendingPros.length > 0 && (
        <>
          <h3 style={{ color: 'orange' }}>Abategereje kwemezwa ({pendingPros.length})</h3>
          {pendingPros.map(p => (
            <div key={p.id} style={{ background: 'var(--surface2)', padding: 12, borderRadius: 8, marginBottom: 12, border: '1px solid var(--border)' }}>
              <div className="row">
                <div>
                  <b>{p.name}</b> <span style={{ fontSize: 12, color: 'var(--muted)' }}>({p.occupation})</span><br />
                  <small>{p.phone}</small>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => handleApprove(p.id)} style={{ background: '#10b981', color: 'white', border: 0, padding: '6px 12px', borderRadius: 6, fontWeight: 'bold' }}>Emeza</button>
                  <button onClick={() => handleDelete(p.id)} style={{ background: '#ef4444', color: 'white', border: 0, padding: '6px 12px', borderRadius: 6 }}><Ico name="trash" size={16} /></button>
                </div>
              </div>
            </div>
          ))}
          <hr style={{ margin: '24px 0', borderColor: 'var(--border)' }} />
        </>
      )}

      <h3>Abaganga bemejwe ({approvedPros.length})</h3>
      {!loading && approvedPros.length === 0 && <p className="mu">Nta baganga bemejwe baraza.</p>}
      
      {approvedPros.map(p => (
        <div className="row" key={p.id} style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <img src={p.photo_url || 'https://via.placeholder.com/40'} alt="" style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} />
            <div>
              <b>{p.name}</b><br /><small className="mu">{p.occupation} · {p.phone}</small>
            </div>
          </div>
          <button onClick={() => handleDelete(p.id)} style={{ background: 'transparent', border: 0, color: 'red', cursor: 'pointer' }}>
            <Ico name="trash" size={20} />
          </button>
        </div>
      ))}
    </div>
  )
}