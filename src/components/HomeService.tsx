import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { requireUserId } from '../lib/auth'
import { Ico } from './Icons'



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

  // Geolocation State
  const [coords, setCoords] = useState<{ lat: number, lng: number } | null>(null)
  const [placeName, setPlaceName] = useState<string>('')
  const [locStatus, setLocStatus] = useState<'idle' | 'loading' | 'granted' | 'denied'>('idle')
  const [shareLoc, setShareLoc] = useState(false)

  useEffect(() => {
    supabase.from('professionals').select('*').then(({ data }) => {
      if (data) setPros(data)
    })
  }, [])
  // Inside the useEffect that fetches professionals:
useEffect(() => {
  // ONLY fetch approved professionals for the public swiper
  supabase.from('professionals').select('*').eq('status', 'approved').then(({ data }) => {
    if (data) setPros(data)
  })
}, [])

  const requestLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation ntishobora gukoreshwa kuri iyi browser.')
      return
    }
    setLocStatus('loading')

    // ... (keep all your imports and the top part of the component)

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedPro) return
    setLoading(true); setMsg('')

    try {
      const userId = await requireUserId()
      if (!userId) throw new Error('Ugomba kwinjira mbere.')

      // Format the location beautifully
      let finalLocation = location
      if (shareLoc && coords) {
        finalLocation = `${location} | GPS Name: ${placeName} | Coordinates: (${coords.lat}, ${coords.lng}) | Map: https://maps.google.com/?q=${coords.lat},${coords.lng}`
      }

      // 1. Save Request to Database
      const { data: order, error } = await supabase.from('service_requests').insert({
        user_id: userId,
        patient_name: name,
        patient_phone: phone,
        patient_location: finalLocation,
        severity: severity,
        professional_id: selectedPro.id,
        service_type: `Visit from ${selectedPro.name} (${selectedPro.occupation})`,
        status: 'Pending'
      }).select().single()

      if (error) throw error

      // 2. Trigger WhatsApp/Email Notification
      supabase.functions.invoke('notify-new-order-whatsapp', { body: { requestId: order.id } })

      setMsg('Icyifuzo cyawe cyoherejwe! Tugiye kuguhamagara.')
      setTimeout(() => { setView('list'); setMsg('') }, 3000)
    } catch (err: any) {
      setMsg(err.message)
    } finally {
      setLoading(false)
    }
  }

// ... (keep the rest of the component exactly the same)
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude
        const lng = position.coords.longitude
        setCoords({ lat, lng })

        // 🌍 REVERSE GEOCODING: Fetch the actual place name
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
          const data = await res.json()
          // Get a readable address (e.g., "Kimironko, Gasabo, Kigali")
          const address = data.display_name 
            ? data.display_name.split(',').slice(0, 3).join(',') 
            : 'Aho uherereye'
          setPlaceName(address)
        } catch (err) {
          console.error("Geocoding failed", err)
          setPlaceName(`GPS: ${lat.toFixed(4)}, ${lng.toFixed(4)}`)
        }
        
        setLocStatus('granted')
      },
      (error) => {
        console.error(error)
        setLocStatus('denied')
      }
    )
  }

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedPro) return
    setLoading(true); setMsg('')

    try {
      const userId = await requireUserId()
      if (!userId) throw new Error('Ugomba kwinjira mbere.')

      // Combine typed location with GPS if user checked the box
      let finalLocation = location
      if (shareLoc && coords) {
        finalLocation += ` (GPS: ${placeName} - https://maps.google.com/?q=${coords.lat},${coords.lng})`
      }

      // 1. Save Request to Database
      const { data: order, error } = await supabase.from('service_requests').insert({
        user_id: userId,
        patient_name: name,
        patient_phone: phone,
        patient_location: finalLocation,
        severity: severity,
        professional_id: selectedPro.id,
        service_type: `Visit from ${selectedPro.name} (${selectedPro.occupation})`,
        status: 'Pending'
      }).select().single()

      if (error) throw error

      // 2. Trigger WhatsApp/Email Notification
      supabase.functions.invoke('notify-new-order-whatsapp', { body: { requestId: order.id } })

      setMsg('Icyifuzo cyawe cyoherejwe! Tugiye kuguhamagara.')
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
        <button onClick={() => setView('list')} style={{ background: 'none', border: 0, color: 'var(--accent)', cursor: 'pointer', marginBottom: 16, fontWeight: 'bold' }}>← Subira inyuma</button>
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
          
          <label>Aho utuye (Aderesi y'ingenzi)</label>
          <input required value={location} onChange={e => setLocation(e.target.value)} placeholder="Kigali, Gasabo, Kimironko..." />
          
          {/* Share Location Checkbox */}
          {coords && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '12px 0', background: 'var(--surface2)', padding: 12, borderRadius: 8 }}>
              <input 
                type="checkbox" 
                id="shareLoc" 
                checked={shareLoc} 
                onChange={e => setShareLoc(e.target.checked)} 
                style={{ width: 20, height: 20, margin: 0 }} 
              />
              <label htmlFor="shareLoc" style={{ margin: 0, fontSize: 13, cursor: 'pointer' }}>
                Ohereza na GPS yanjye nyayo (<b>{placeName}</b>)
              </label>
            </div>
          )}

          <label>Uko ikibazo kiremereye (Severity)</label>
          <select value={severity} onChange={e => setSeverity(e.target.value)}>
            <option value="Low">Bike (Routine checkup)</option>
            <option value="Medium">Biringaniye (Feeling unwell)</option>
            <option value="High">Bikomeye (Severe pain)</option>
            <option value="Emergency">Byihutirwa (Emergency)</option>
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
        <h2>Serivisi zo mu Rugo</h2>
        <p className="mu">Swinga ibumoso cyangwa iburyo uhitemo umuganga cyangwa umuforomo wifuza kuza iwawe.</p>
      </div>

      {/* Swiper Carousel - Added hide-scrollbar class here! */}
      <div className="hide-scrollbar" style={{ display: 'flex', overflowX: 'auto', gap: 16, paddingBottom: 16, scrollSnapType: 'x mandatory' }}>
        {pros.map(p => (
          <div key={p.id} onClick={() => { setSelectedPro(p); setView('form'); }} style={{ minWidth: 200, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: 16, textAlign: 'center', cursor: 'pointer', scrollSnapAlign: 'start' }}>
            <img src={p.photo_url || 'https://via.placeholder.com/80'} alt={p.name} style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', margin: '0 auto 12px' }} />
            <b style={{ display: 'block', fontSize: 16 }}>{p.name}</b>
            <span style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 'bold' }}>{p.occupation}</span>
          </div>
        ))}
        {pros.length === 0 && <p className="mu">Nta baganga barandikwa.</p>}
      </div>

      {/* Location Permission Card */}
      <div className="card" style={{ marginTop: 16 }}>
        <div className="row" style={{ alignItems: 'flex-start' }}>
          <div style={{ flex: 1 }}>
            <h3 style={{ margin: '0 0 8px 0' }}>Aho uherereye (GPS)</h3>
            <p className="mu" style={{ fontSize: 13, margin: 0 }}>
              Emeza aho uherereye kugira ngo tugufashe guhuza n'umuganga uri hafi yawe cyangwa uwo wahisemo.
            </p>
            
            {locStatus === 'idle' && (
              <button className="btn sm" onClick={requestLocation} style={{ marginTop: 12 }}>
                Emeza Aho Ndi
              </button>
            )}
            {locStatus === 'loading' && <p className="mu" style={{ marginTop: 12, color: 'var(--accent)' }}>Turashakisha aho uri...</p>}
            {locStatus === 'denied' && <p style={{ marginTop: 12, color: 'red', fontSize: 13 }}>Wanze uruhushya rwo kumenya aho uri. Ushobora kubishyira mu mwanya w'aderesi.</p>}
            
            {/* Display the actual place name here */}
            {locStatus === 'granted' && coords && (
              <div style={{ marginTop: 12, padding: 12, background: '#dcfce7', color: '#166534', borderRadius: 8, fontSize: 13 }}>
                ✅ <b>Aho uherereye habonetse:</b><br/>
                {placeName}
              </div>
            )}
          </div>
          <span style={{ color: 'var(--accent)', padding: 8 }}><Ico name="search" size={28} /></span>
        </div>
      </div>
    </>
  )
}