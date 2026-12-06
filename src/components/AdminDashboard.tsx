import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Ico } from './Icons'

type Pro = { id: string, name: string, occupation: string, phone: string, photo_url: string, status: string }

export default function AdminDashboard() {
  const [pros, setPros] = useState<Pro[]>([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    const { data } = await supabase.from('professionals').select('*').order('created_at', { ascending: false })
    if (data) setPros(data)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleApprove = async (id: string) => {
    await supabase.from('professionals').update({ status: 'approved' }).eq('id', id)
    load()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to remove this professional?')) return
    await supabase.from('professionals').delete().eq('id', id)
    load()
  }

  const pendingPros = pros.filter(p => p.status === 'pending' || !p.status)
  const approvedPros = pros.filter(p => p.status === 'approved')

  return (
    <div className="card">
      <div className="row" style={{ marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>Admin Dashboard</h2>
        <button onClick={() => window.location.reload()} style={{ background: 'transparent', border: 0, color: 'var(--accent)', cursor: 'pointer', fontWeight: 'bold' }}>
          ← Subira
        </button>
      </div>

      {/* PENDING APPROVALS */}
      {pendingPros.length > 0 && (
        <>
          <h3 style={{ color: 'orange' }}>Abategereje kwemezwa ({pendingPros.length})</h3>
          {pendingPros.map(p => (
            <div key={p.id} style={{ background: '#fff3cd', padding: 12, borderRadius: 8, marginBottom: 12, border: '1px solid #ffeeba' }}>
              <div className="row">
                <div>
                  <b>{p.name}</b> <span style={{ fontSize: 12, color: '#856404' }}>({p.occupation})</span><br />
                  <small>{p.phone}</small>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => handleApprove(p.id)} style={{ background: 'green', color: 'white', border: 0, padding: '6px 12px', borderRadius: 6, fontWeight: 'bold' }}>Emeza</button>
                  <button onClick={() => handleDelete(p.id)} style={{ background: 'red', color: 'white', border: 0, padding: '6px 12px', borderRadius: 6 }}><Ico name="trash" size={16} /></button>
                </div>
              </div>
            </div>
          ))}
          <hr style={{ margin: '24px 0', borderColor: 'var(--border)' }} />
        </>
      )}

      <h3>Abaganga bemejwe ({approvedPros.length})</h3>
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