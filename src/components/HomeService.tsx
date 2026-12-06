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
  
  // Form State for Visit
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [location, setLocation] = useState('')
  const [severity, setSeverity] = useState('Medium')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')

  // Form State for Custom Message
  const [customMsg, setCustomMsg] = useState('')
  const [msgLoading, setMsgLoading] = useState(false)
  const [msgStatus, setMsgStatus] = useState('')

  // Geolocation State
  const [coords, setCoords] = useState<{ lat: number, lng: number } | null>(null)
  const [placeName, setPlaceName] = useState<string>('')
  const [locStatus, setLocStatus] = useState<'idle' | 'loading' | 'granted' | 'denied'>('idle')
  const [shareLoc, setShareLoc] = useState(false)

  useEffect(() => {
    // ONLY fetch approved professionals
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

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude
        const lng = position.coords.longitude
        setCoords({ lat, lng })

        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
          const data = await res.json()
          const address = data.display_name ? data.display_name.split(',').slice(0, 3).join(',') : 'Aho uherereye'
          setPlaceName(address)
        } catch (err) {
          setPlaceName(`GPS: ${lat.toFixed(4)}, ${lng.toFixed(4)}`)
        }
        
        setLocStatus('granted')
      },
      (error) => {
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

      let finalLocation = location
      if (shareLoc && coords) {
        finalLocation += ` (GPS: ${placeName} - https://maps.google.com/?q=${coords.lat},${coords.lng})`
      }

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

      // Trigger WhatsApp notification for visit
      supabase.functions.invoke('notify-new-order-whatsapp', { body: { requestId: order.id } })

      setMsg('Icyifuzo cyawe cyoherejwe! Tugiye kuguhamagara.')
      setTimeout(() => { setView('list'); setMsg('') }, 3000)
    } catch (err: any) {
      setMsg(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Handle custom message submission (WITH ERROR LOGGING)
  const handleCustomMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    setMsgLoading(true)
    setMsgStatus('')

    try {
      const userId = await requireUserId()
      if (!userId) throw new Error('Ugomba kwinjira mbere.')

      const { data: { user } } = await supabase.auth.getUser()
      const patientName = user?.user_metadata?.display_name || 'Unknown'

      // 1. Save to database
      const { error } = await supabase.from('custom_messages').insert({
        user_id: userId,
        patient_name: patientName,
        message: customMsg
      })

      if (error) throw error

      // 2. Trigger the Email Edge Function
      const { data, error: fnError } = await supabase.functions.invoke('send-custom-email', {
        body: { patientName, message: customMsg }
      })

      // Catch any errors from the Edge Function
      if (fnError) throw new Error(`Email Error: ${fnError.message}`)
      if (data && data.error) throw new Error(`Email Error: ${data.error}`)

      setMsgStatus('Ubutumwa bwawe bwoherejwe neza! Tuzagusubiza vuba.')
      setCustomMsg('')
    } catch (err: any) {
      console.error(err)
      setMsgStatus('Habaye ikibazo: ' + err.message)
    } finally {
      setMsgLoading(false)
    }
  }

  if (view === 'form' && selectedPro) {
    return (
      <div className="card">
        <button onClick={() => setView('list')} style={{ background: 'none', border: 0, color: 'var(--accent)', cursor: 'pointer', marginBottom: 16, fontWeight: 'bold' }}>← Subira inyuma</button>
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <img src={selectedPro.photo_url || 'https://via.placeholder.com/80'} alt="" style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', margin: '0 auto', border: '3px solid var(--accent)' }} />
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
          
          {coords && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '12px 0', background: 'var(--surface2)', padding: 12, borderRadius: 8 }}>
              <input type="checkbox" checked={shareLoc} onChange={e => setShareLoc(e.target.checked)} style={{ width: 20, height: 20, margin: 0 }} />
              <label style={{ margin: 0, fontSize: 13, cursor: 'pointer' }}>Ohereza na GPS yanjye nyayo (<b>{placeName}</b>)</label>
            </div>
          )}

          <label>Uko ikibazo kiremereye</label>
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

      <div className="hide-scrollbar" style={{ display: 'flex', overflowX: 'auto', gap: 16, paddingBottom: 16, scrollSnapType: 'x mandatory' }}>
        {pros.map(p => (
          <div key={p.id} onClick={() => { setSelectedPro(p); setView('form'); }} style={{ minWidth: 200, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: 16, textAlign: 'center', cursor: 'pointer', scrollSnapAlign: 'start', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
            <img src={p.photo_url || 'https://via.placeholder.com/80'} alt={p.name} style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', margin: '0 auto 12px', border: '3px solid var(--surface2)' }} />
            <b style={{ display: 'block', fontSize: 16 }}>{p.name}</b>
            <span style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 'bold' }}>{p.occupation}</span>
          </div>
        ))}
        {pros.length === 0 && <p className="mu">Nta baganga barandikwa.</p>}
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="row" style={{ alignItems: 'flex-start' }}>
          <div style={{ flex: 1 }}>
            <h3 style={{ margin: '0 0 8px 0' }}>Aho uherereye (GPS)</h3>
            <p className="mu" style={{ fontSize: 13, margin: 0 }}>Emeza aho uherereye kugira ngo tugufashe guhuza n'umuganga uri hafi yawe.</p>
            
            {locStatus === 'idle' && <button className="btn sm" onClick={requestLocation} style={{ marginTop: 12 }}>Emeza Aho Ndi</button>}
            {locStatus === 'loading' && <p className="mu" style={{ marginTop: 12, color: 'var(--accent)' }}>Turashakisha aho uri...</p>}
            {locStatus === 'denied' && <p style={{ marginTop: 12, color: 'red', fontSize: 13 }}>Wanze uruhushya rwo kumenya aho uri.</p>}
            
            {locStatus === 'granted' && coords && (
              <div style={{ marginTop: 12, padding: 12, background: '#dcfce7', color: '#166534', borderRadius: 8, fontSize: 13 }}>
                ✅ <b>Aho uherereye habonetse:</b><br/>{placeName}
              </div>
            )}
          </div>
          <span style={{ color: 'var(--accent)', padding: 8 }}><Ico name="search" size={28} /></span>
        </div>
      </div>

      {/* CUSTOM MESSAGE SECTION */}
      <div className="card" style={{ marginTop: 16 }}>
        <h3>Andikira HekaMama</h3>
        <p className="mu" style={{ fontSize: 13, marginBottom: 12 }}>Ufite ikibazo cyangwa ubutumwa bwihariye? Bandikira hano, tuzagusubiza ku imeyili.</p>
        
        <form onSubmit={handleCustomMessage}>
          <textarea 
            required
            placeholder="Andika ubutumwa bwawe hano wibuke nimero ya telephone yawe..."
            value={customMsg}
            onChange={(e) => setCustomMsg(e.target.value)}
            style={{ width: '100%', padding: 12, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface2)', color: 'var(--text-dark)', minHeight: 100, fontFamily: 'inherit', resize: 'vertical' }}
          />
          <button className="btn" disabled={msgLoading} style={{ marginTop: 12 }}>
            {msgLoading ? 'Kohereza...' : 'Ohereza Ubutumwa'}
          </button>
          
          {/* Status message (Success or Error) */}
          {msgStatus && (
            <p style={{ color: msgStatus.includes('neza') ? 'green' : 'red', marginTop: 12, fontSize: 14, fontWeight: 'bold', lineHeight: 1.4 }}>
              {msgStatus}
            </p>
          )}
        </form>
      </div>

      {/* WHATSAPP BUTTON */}
      <a 
        href="https://wa.me/message/72X6SKONRAIPJ1" 
        target="_blank" 
        rel="noopener noreferrer"
        className="btn"
        style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          gap: 10, 
          background: '#25D366', 
          color: 'white',
          textDecoration: 'none',
          marginTop: 16,
          marginBottom: 20,
          padding: '16px',
          borderRadius: 'var(--radius-md)',
          fontWeight: 'bold',
          fontSize: 16
        }}
      >
        <svg viewBox="0 0 32 32" width="24" height="24" fill="currentColor">
          <path d="M16 3C8.8 3 3 8.8 3 16c0 2.3.6 4.5 1.7 6.4L3 29l6.8-1.8A13 13 0 0016 29c7.2 0 13-5.8 13-13S23.2 3 16 3zm0 23.7c-2 0-3.9-.6-5.6-1.6l-.4-.2-4 1 1.1-3.9-.3-.4A10.7 10.7 0 1116 26.7zm5.9-8c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.5.1-.2.1-.4 0-.6l-1-2.3c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.7s1.2 3.1 1.3 3.3c.2.2 2.3 3.5 5.6 4.9.8.3 1.4.5 1.9.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.8.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z" />
        </svg>
        Contact HekaMama on WhatsApp
      </a>
    </>
  )
}