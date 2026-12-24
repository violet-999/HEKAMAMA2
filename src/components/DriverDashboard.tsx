import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Ico } from './Icons'

type Assignment = {
  id: string; request_id: string; status: string
  accepted_at: string | null; completed_at: string | null; created_at: string
  transport_requests: {
    pickup_location: string; destination: string; pickup_time: string | null
    notes: string | null; price_rwf: number | null; status: string
  }
}

export default function DriverDashboard({ onSignOut }: { onSignOut: () => void }) {
  const [loading, setLoading] = useState(true)
  const [assignments, setAssignments] = useState<Assignment[]>([])

  const loadAll = async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setLoading(false); return }

    const { data } = await supabase
      .from('driver_assignments')
      .select('id, request_id, status, accepted_at, completed_at, created_at, transport_requests(pickup_location, destination, pickup_time, notes, price_rwf, status)')
      .eq('driver_id', user.id)
      .order('created_at', { ascending: false })
    if (data) setAssignments(data as any)
    setLoading(false)
  }

  useEffect(() => { loadAll() }, [])

  const accept = async (id: string) => {
    const { error } = await supabase.rpc('driver_accept_assignment', { p_assignment_id: id })
    if (error) { alert(error.message); return }
    loadAll()
  }

  const complete = async (id: string) => {
    const { error } = await supabase.rpc('driver_complete_assignment', { p_assignment_id: id })
    if (error) { alert(error.message); return }
    loadAll()
  }

  const pending = assignments.filter(a => a.status === 'pending')
  const active = assignments.filter(a => a.status === 'accepted' || a.status === 'in_progress')
  const completed = assignments.filter(a => a.status === 'completed')
  const earnings = completed.reduce((s, a) => s + (a.transport_requests?.price_rwf || 0), 0)

  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Turashakisha...</div>

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-main)', padding: '24px 16px 60px', maxWidth: 720, margin: '0 auto' }}>
      <div className="row" style={{ marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em' }}>Moto Driver</h1>
          <p className="mu" style={{ fontSize: 13 }}>Ibikorwa byawe</p>
        </div>
        <button onClick={onSignOut} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 14px', fontWeight: 700, fontSize: 13, color: 'var(--danger)', cursor: 'pointer' }}>
          <Ico name="x" size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} /> Sohoka
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginBottom: 20 }}>
        <StatCard label="Pending" value={pending.length} icon="clock" />
        <StatCard label="Active" value={active.length} icon="moto" />
        <StatCard label="Completed" value={completed.length} icon="check-circle" />
        <StatCard label="Earnings" value={`${earnings.toLocaleString()} RWF`} icon="wallet" />
      </div>

      {pending.length > 0 && (
        <>
          <h2 style={{ fontSize: 15, marginBottom: 10 }}>Ibishya ({pending.length})</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
            {pending.map(a => (
              <div key={a.id} className="card" style={{ padding: 16, marginBottom: 0, borderLeft: '4px solid #F59E0B' }}>
                <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
                  <Ico name="location" size={16} style={{ color: 'var(--brand-purple)', marginTop: 2, flexShrink: 0 }} />
                  <div>
                    <b style={{ fontSize: 14, display: 'block' }}>{a.transport_requests.pickup_location}</b>
                    <span className="mu" style={{ fontSize: 12 }}>→ {a.transport_requests.destination}</span>
                  </div>
                </div>
                {a.transport_requests.pickup_time && (
                  <p className="mu" style={{ fontSize: 12, marginBottom: 8 }}>
                    <Ico name="clock" size={12} style={{ verticalAlign: 'middle' }} /> {new Date(a.transport_requests.pickup_time).toLocaleString('en-GB')}
                  </p>
                )}
                {a.transport_requests.notes && (
                  <p className="mu" style={{ fontSize: 12, padding: 8, background: 'var(--surface-2)', borderRadius: 8, marginBottom: 10 }}>
                    {a.transport_requests.notes}
                  </p>
                )}
                {a.transport_requests.price_rwf && (
                  <p style={{ fontSize: 14, fontWeight: 800, color: '#166534', marginBottom: 10 }}>
                    {a.transport_requests.price_rwf.toLocaleString()} RWF
                  </p>
                )}
                <button className="btn" onClick={() => accept(a.id)}>
                  <Ico name="check" size={16} /> Emeza
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      {active.length > 0 && (
        <>
          <h2 style={{ fontSize: 15, marginBottom: 10 }}>Bikomeje ({active.length})</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
            {active.map(a => (
              <div key={a.id} className="card" style={{ padding: 16, marginBottom: 0, borderLeft: '4px solid #3B82F6' }}>
                <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
                  <Ico name="location" size={16} style={{ color: 'var(--brand-purple)', marginTop: 2, flexShrink: 0 }} />
                  <div>
                    <b style={{ fontSize: 14, display: 'block' }}>{a.transport_requests.pickup_location}</b>
                    <span className="mu" style={{ fontSize: 12 }}>→ {a.transport_requests.destination}</span>
                  </div>
                </div>
                <button className="btn" onClick={() => complete(a.id)} style={{ background: '#10B981', boxShadow: 'none' }}>
                  <Ico name="check-circle" size={16} /> Rangiza
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      {assignments.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <Ico name="moto" size={48} style={{ color: 'var(--text-muted)', margin: '0 auto 12px' }} />
          <p className="mu">Nta bikorwa birahari. Utegereje gushyirwaho.</p>
        </div>
      )}
    </div>
  )
}

function StatCard({ label, value, icon }: { label: string; value: number | string; icon: string }) {
  return (
    <div className="card" style={{ padding: 16, marginBottom: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <div style={{ width: 30, height: 30, borderRadius: 8, background: 'var(--brand-gradient)', color: '#fff', display: 'grid', placeItems: 'center' }}>
          <Ico name={icon} size={15} />
        </div>
        <span className="mu" style={{ fontSize: 11, fontWeight: 600 }}>{label}</span>
      </div>
      <div style={{ fontSize: 20, fontWeight: 800 }}>{value}</div>
    </div>
  )
}