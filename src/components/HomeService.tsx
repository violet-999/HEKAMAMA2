import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { requireUserId } from '../lib/auth'

type Pro = { id: string, name: string, occupation: string, photo_url: string }
type Tab = 'list' | 'form'

export default function HomeService() {
  const [pros, setPros] = useState<Pro[]>([])
  const [selectedPro, setSelectedPro] = useState<Pro | null>(null)
  const [view, setView] = useState<Tab>('list')
  
  // Form State
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [location, setLocation] = useState('')
  const [severity, setSeverity] = useState('Medium')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    supabase.from('professionals').select('*').then(({ data }) => {
      if (data) setPros(data)
    })
  }, [])

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedPro) return
    setLoading(true); setMsg('')

    try {
      const userId = await requireUserId()
      if (!userId) throw new Error('Ugomba kwinjira mbere.')

      // 1. Save Request to Database
      const { data: order, error } = await supabase.from('service_requests').insert({
        user_id: userId,
        patient_name: name,
        patient_phone: phone,
        patient_location: location,
        severity: severity,
        professional_id: selectedPro.id,
        service_type: `Visit from ${selectedPro.name} (${selectedPro.occupation})`,
        status: 'Pending'
      }).select().single()

      if (error) throw error

      // 2. Trigger WhatsApp to Admin
      supabase.functions.invoke('notify-new-order-whatsapp', { body: { requestId: order.id } })

      setMsg('Icyifuzo cyawe cyoherejwe! Mwihangane mugihe mutegereje ubasura.')
      setTimeout(() => { setView('list'); setMsg('') }, 3000)
    } catch (err: any) {
      setMsg(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (view === 'form' && selectedPro) {
    return (
      <div className="card">
        <button onClick={() => setView('list')} style={{ background: 'none', border: 0, color: 'var(--accent)', cursor: 'pointer', marginBottom: 16 }}>← Subira inyuma</button>
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <img src={selectedPro.photo_url} alt="" style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', margin: '0 auto' }} />
          <h2 style={{ margin: '8px 0 0' }}>Saba isura ya {selectedPro.name}</h2>
          <p className="mu">{selectedPro.occupation}</p>
        </div>

        <form onSubmit={handleBook}>
          <label>Amazina yawe</label>
          <input required value={name} onChange={e => setName(e.target.value)} placeholder="Aline Uwase" />
          
          <label>Telefoni yawe</label>
          <input required value={phone} onChange={e => setPhone(e.target.value)} placeholder="078..." />
          
          <label>Aho utuye (Aderesi)</label>
          <input required value={location} onChange={e => setLocation(e.target.value)} placeholder="Kigali, Gasabo..." />
          
          <label>Uko niyumva (Severity)</label>
          <select value={severity} onChange={e => setSeverity(e.target.value)}>
            <option value="Low">Ntabubabare Mfite (Routine checkup)</option>
            <option value="Medium">Ndababara Biringaniye (Feeling unwell)</option>
            <option value="High">Ndababara Bikomeye (Severe pain)</option>
            <option value="Emergency">Nkeneye ubufasha Byihutirwa (Emergency)</option>
          </select>

          <button className="btn" disabled={loading} style={{ marginTop: 16 }}>
            {loading ? 'Kohereza...' : 'Ohereza icyifuzo'}
          </button>
          {msg && <p style={{ color: msg.includes('cyoherejwe') ? 'green' : 'red', marginTop: 12, fontWeight: 'bold' }}>{msg}</p>}
        </form>
      </div>
    )
  }

  return (
    <>
      <div className="card">
        <h2>Hitamo gusurwa numuganga murugo iwawe!</h2>
        <p className="mu">Jyana ibumoso cyangwa iburyo uhitemo umuganga cyangwa umuforomo wifuza kuza iwawe.</p>
      </div>

      <div style={{ display: 'flex', overflowX: 'auto', gap: 16, paddingBottom: 16, scrollSnapType: 'x mandatory' }}>
        {pros.map(p => (
          <div key={p.id} onClick={() => { setSelectedPro(p); setView('form'); }} style={{ minWidth: 200, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: 16, textAlign: 'center', cursor: 'pointer', scrollSnapAlign: 'start' }}>
            <img src={p.photo_url || 'https://via.placeholder.com/80'} alt={p.name} style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', margin: '0 auto 12px' }} />
            <b style={{ display: 'block', fontSize: 16 }}>{p.name}</b>
            <span style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 'bold' }}>{p.occupation}</span>
          </div>
        ))}
        {pros.length === 0 && <p className="mu">Nta baganga barandikwa.</p>}
      </div>
    </>
  )
}