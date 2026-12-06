import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { requireUserId } from '../lib/auth'
import { Ico } from './Icons'

type Pro = { id: string, name: string, occupation: string, photo_url: string, price: number }
type Tab = 'list' | 'form'

type Hospital = {
  id: string
  name: string
  type: string
  distanceMeters: number
  lat: number
  lng: number
}

// Haversine formula to calculate distance in meters
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371e3 // meters
  const φ1 = lat1 * Math.PI/180
  const φ2 = lat2 * Math.PI/180
  const Δφ = (lat2-lat1) * Math.PI/180
  const Δλ = (lon2-lon1) * Math.PI/180

  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ/2) * Math.sin(Δλ/2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))

  return R * c
}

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

  // Geolocation & Hospitals State
  const [coords, setCoords] = useState<{ lat: number, lng: number } | null>(null)
  const [placeName, setPlaceName] = useState<string>('')
  const [locStatus, setLocStatus] = useState<'idle' | 'loading' | 'granted' | 'denied'>('idle')
  const [shareLoc, setShareLoc] = useState(false)
  
  const [hospitals, setHospitals] = useState<Hospital[]>([])
  const [fetchingHospitals, setFetchingHospitals] = useState(false)
  const [searchError, setSearchError] = useState('')

  const GEOAPIFY_API_KEY = '0614b2a412344fd89a2597b9dd9a1bb4'

  useEffect(() => {
    // Fetch approved professionals for the swiper
    supabase.from('professionals').select('*').eq('status', 'approved').then(({ data }) => {
      if (data) setPros(data)
    })
  }, [])

  // --- HOSPITAL SEARCH USING GEOAPIFY PLACES API ---
  const fetchNearbyHospitals = async (lat: number, lng: number) => {
    setFetchingHospitals(true)
    setSearchError('')
    
    try {
      // Search within 25,000 meters (25km) for hospitals and clinics
      const categories = 'healthcare.hospital,healthcare.clinic_or_praxis'
      const filter = `circle:${lng},${lat},25000`
      const bias = `proximity:${lng},${lat}`
      const limit = 30
      
      const url = `https://api.geoapify.com/v2/places?categories=${categories}&filter=${filter}&bias=${bias}&limit=${limit}&apiKey=${GEOAPIFY_API_KEY}`

      const res = await fetch(url)
      
      if (!res.ok) {
        throw new Error(`API Error: ${res.status}`)
      }

      const data = await res.json()
      
      if (!data.features) {
        throw new Error('No results found')
      }

      const results: Hospital[] = data.features.map((feature: any) => {
        const props = feature.properties
        const elLat = props.lat
        const elLng = props.lon
        const dist = calculateDistance(lat, lng, elLat, elLng)
        
        // Determine type based on categories
        let type = 'Ikigo nderabuzima'
        if (props.categories?.includes('healthcare.hospital')) type = 'Ibitaro'
        if (props.categories?.includes('healthcare.clinic_or_praxis')) type = 'Kiliniki'

        return {
          id: props.place_id || Math.random().toString(),
          name: props.name || props.address_line1 || `Ikigo (${type})`,
          type: type,
          distanceMeters: dist,
          lat: elLat,
          lng: elLng
        }
      })
      
      // Sort by closest
      results.sort((a, b) => a.distanceMeters - b.distanceMeters)
      setHospitals(results)

    } catch (err: any) {
      console.warn("Geoapify Fetch Error:", err)
      setSearchError(err.message || 'Habaye ikibazo mu gushakisha ibitaro. Ongera ugerageze.')
    } finally {
      setFetchingHospitals(false)
    }
  }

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
        fetchNearbyHospitals(lat, lng)
      },
      (error) => {
        setLocStatus('denied')
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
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
        total_amount: selectedPro.price,
        status: 'Pending'
      }).select().single()

      if (error) throw error

      supabase.functions.invoke('notify-new-order-whatsapp', { body: { requestId: order.id } })

      setMsg('Icyifuzo cyawe cyoherejwe! Tugiye kuguhamagara.')
      setTimeout(() => { setView('list'); setMsg('') }, 3000)
    } catch (err: any) {
      setMsg(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleCustomMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    setMsgLoading(true)
    setMsgStatus('')

    try {
      const userId = await requireUserId()
      if (!userId) throw new Error('Ugomba kwinjira mbere.')

      const { data: { user } } = await supabase.auth.getUser()
      const patientName = user?.user_metadata?.display_name || 'Unknown'

      const { error } = await supabase.from('custom_messages').insert({
        user_id: userId,
        patient_name: patientName,
        message: customMsg
      })

      if (error) throw error

      const { data, error: fnError } = await supabase.functions.invoke('send-custom-email', {
        body: { patientName, message: customMsg }
      })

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

  const formatDistance = (meters: number) => {
    if (meters < 1000) return `${Math.round(meters)} m`;
    return `${(meters / 1000).toFixed(1)} km`;
  }

  if (view === 'form' && selectedPro) {
    return (
      <div className="card">
        <button onClick={() => setView('list')} style={{ background: 'none', border: 0, color: 'var(--accent)', cursor: 'pointer', marginBottom: 16, fontWeight: 'bold' }}>← Subira inyuma</button>
        
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <img src={selectedPro.photo_url || 'https://via.placeholder.com/80'} alt="" style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', margin: '0 auto', border: '3px solid var(--accent)' }} />
          <h2 style={{ margin: '8px 0 0' }}>Saba isura ya {selectedPro.name}</h2>
          <p className="mu">{selectedPro.occupation}</p>
          
          <div style={{ marginTop: 12, background: 'var(--primary-light)', color: 'var(--accent)', padding: '8px 16px', borderRadius: 20, display: 'inline-block', fontWeight: 'bold', fontSize: 18 }}>
            Igiciro: {selectedPro.price ? `${selectedPro.price} RWF` : 'N/A'}
          </div>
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

        <div style={{ marginTop: 32, paddingTop: 24, borderTop: '2px dashed var(--border)' }}>
          <h3 style={{ marginBottom: 12 }}>Kwishyura (Payment)</h3>
          <div style={{ background: 'var(--surface2)', padding: 16, borderRadius: 12, textAlign: 'center' }}>
            <p style={{ margin: '0 0 12px 0', fontWeight: 'bold' }}>
              Total: {selectedPro.price ? `${selectedPro.price} RWF` : 'Biteganyijwe'}
            </p>
            <button className="btn" style={{ background: '#10b981', color: 'white' }} onClick={() => alert('Payment integration coming soon!')}>
              Kanda hano kwishyura (Pay Now)
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="card">
        <h2>Serivisi zo mu Rugo</h2>
        <p className="mu">Swinga ibumoso cyangwa iburyo uhitemo umuganga cyangwa umuforomo wifuza kuza iwawe.</p>
      </div>

      {/* Professional Swiper */}
      <div className="hide-scrollbar" style={{ display: 'flex', overflowX: 'auto', gap: 16, paddingBottom: 16, scrollSnapType: 'x mandatory' }}>
        {pros.map(p => (
          <div key={p.id} style={{ minWidth: 200, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, padding: 20, textAlign: 'center', scrollSnapAlign: 'start', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <img src={p.photo_url || 'https://via.placeholder.com/80'} alt={p.name} style={{ width: 90, height: 90, borderRadius: '50%', objectFit: 'cover', marginBottom: 12, border: '3px solid var(--surface2)' }} />
            <span style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 0.5 }}>{p.occupation}</span>
            <b style={{ display: 'block', fontSize: 18, margin: '4px 0 12px 0', color: 'var(--text-dark)' }}>{p.name}</b>
            <div style={{ background: 'var(--surface2)', padding: '6px 16px', borderRadius: 20, fontWeight: 'bold', fontSize: 14, marginBottom: 16 }}>
              {p.price ? `${p.price} RWF` : 'Free'}
            </div>
            <button 
              onClick={() => { setSelectedPro(p); setView('form'); }} 
              className="btn" 
              style={{ marginTop: 'auto', padding: '10px 20px', width: '100%', borderRadius: 12, fontSize: 14 }}
            >
              Saba
            </button>
          </div>
        ))}
        {pros.length === 0 && <p className="mu">Nta baganga barandikwa.</p>}
      </div>

      {/* Custom Message Form */}
      <div className="card" style={{ marginTop: 16 }}>
        <h3>Andikira HekaMama</h3>
        <p className="mu" style={{ fontSize: 13, marginBottom: 12 }}>Ufite ikibazo cyangwa ubutumwa bwihariye? Bandikira hano, tuzagusubiza ku imeyili.</p>
        <form onSubmit={handleCustomMessage}>
          <textarea required placeholder="Andika ubutumwa bwawe hano..." value={customMsg} onChange={(e) => setCustomMsg(e.target.value)} style={{ width: '100%', padding: 12, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface2)', color: 'var(--text-dark)', minHeight: 100, fontFamily: 'inherit', resize: 'vertical' }} />
          <button className="btn" disabled={msgLoading} style={{ marginTop: 12 }}>
            {msgLoading ? 'Kohereza...' : 'Ohereza Ubutumwa'}
          </button>
          {msgStatus && <p style={{ color: msgStatus.includes('neza') ? 'green' : 'red', marginTop: 12, fontSize: 14, fontWeight: 'bold' }}>{msgStatus}</p>}
        </form>
      </div>

      {/* WhatsApp Button */}
      <a href="https://wa.me/message/72X6SKONRAIPJ1" target="_blank" rel="noopener noreferrer" className="btn" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, background: '#25D366', color: 'white', textDecoration: 'none', marginTop: 16, padding: '16px', borderRadius: 'var(--radius-md)', fontWeight: 'bold', fontSize: 16 }}>
        <svg viewBox="0 0 32 32" width="24" height="24" fill="currentColor">
          <path d="M16 3C8.8 3 3 8.8 3 16c0 2.3.6 4.5 1.7 6.4L3 29l6.8-1.8A13 13 0 0016 29c7.2 0 13-5.8 13-13S23.2 3 16 3zm0 23.7c-2 0-3.9-.6-5.6-1.6l-.4-.2-4 1 1.1-3.9-.3-.4A10.7 10.7 0 1116 26.7zm5.9-8c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.5.1-.2.1-.4 0-.6l-1-2.3c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.7s1.2 3.1 1.3 3.3c.2.2 2.3 3.5 5.6 4.9.8.3 1.4.5 1.9.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.8.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z" />
        </svg>
        Contact HekaMama on WhatsApp
      </a>

      {/* Hospital Search Section */}
      <div className="card" style={{ marginTop: 16, marginBottom: 24 }}>
        <div style={{ marginBottom: 16 }}>
          <h3 style={{ margin: '0 0 8px 0', fontSize: 20 }}>Ibitaro biri hafi</h3>
          <p className="mu" style={{ fontSize: 13 }}>Shakisha ibitaro, kiliniki n'abaganga bari hafi yawe ukoresheje GPS.</p>
          
          {locStatus === 'idle' && (
            <button className="btn" onClick={requestLocation} style={{ marginTop: 12, background: 'var(--primary-light)', color: 'var(--accent)' }}>
              <Ico name="location" size={18} /> Shakisha Ibitaro Hafi Yanjye
            </button>
          )}
          {locStatus === 'loading' && <p className="mu" style={{ marginTop: 12, color: 'var(--accent)', fontWeight: 'bold' }}>🔄 Turashakisha aho uri...</p>}
          {locStatus === 'denied' && <p style={{ marginTop: 12, color: 'red', fontSize: 13, background: '#fee2e2', padding: 12, borderRadius: 8 }}>⚠️ Wanze uruhushya rwo kumenya aho uri. Ushobora kubyemeza muri Settings za browser yawe.</p>}
        </div>

        {locStatus === 'granted' && coords && (
          <div>
            <div style={{ padding: 12, background: '#dcfce7', color: '#166534', borderRadius: 8, fontSize: 13, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Ico name="location" size={18} /> <b>Aho uherereye:</b> {placeName}
            </div>
            
            {fetchingHospitals ? (
              <div style={{ textAlign: 'center', padding: 32 }}>
                <div className="spinner" style={{ border: '4px solid var(--surface2)', borderTop: '4px solid var(--accent)', borderRadius: '50%', width: 40, height: 40, margin: '0 auto 16px', animation: 'spin 1s linear infinite' }}></div>
                <p className="mu">Turashakisha ibitaro...</p>
              </div>
            ) : searchError ? (
              <div style={{ background: '#fee2e2', color: '#991b1b', padding: 16, borderRadius: 12, fontSize: 14 }}>
                {searchError} <br/><br/>
                <button onClick={() => fetchNearbyHospitals(coords.lat, coords.lng)} style={{ background: 'var(--accent)', color: 'white', border: 0, padding: '8px 16px', borderRadius: 8, fontWeight: 'bold' }}>Ongera ugerageze</button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {hospitals.map(h => (
                  <div key={h.id} className="interactive" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 16, background: 'var(--surface)', borderRadius: 16, border: '1px solid var(--border)', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                    <div style={{ background: 'var(--primary-light)', color: 'var(--accent)', padding: 12, borderRadius: '50%' }}>
                      <Ico name="health" size={24} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <b style={{ fontSize: 15, display: 'block', color: 'var(--text-dark)' }}>{h.name}</b>
                      <small className="mu" style={{ display: 'block', fontSize: 12 }}>{h.type}</small>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ display: 'inline-block', background: 'var(--surface2)', color: 'var(--accent)', padding: '6px 12px', borderRadius: 20, fontSize: 12, fontWeight: 'bold', marginBottom: 8 }}>
                        {formatDistance(h.distanceMeters)}
                      </span>
                      <br/>
                      <a 
                        href={`https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lng}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'white', background: 'var(--accent)', padding: '4px 10px', borderRadius: 12, textDecoration: 'none', fontWeight: 'bold' }}
                      >
                        Inzira (Map)
                      </a>
                    </div>
                  </div>
                ))}
                {hospitals.length === 0 && <p className="mu" style={{ textAlign: 'center', margin: '20px 0' }}>Nta bitaro cyangwa kiliniki byabonetse mu ntera ya kilometero 25.</p>}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  )
}