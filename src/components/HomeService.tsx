import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { requireUserId } from '../lib/auth'
import { Ico } from './Icons'

// ============================================================
// TYPES
// ============================================================
type Category = {
  id: string
  name_rw: string
  name_en: string | null
  description_rw: string | null
  icon: string
  color: string
  sort_order: number
}

type Pro = {
  id: string
  user_id: string
  name: string
  occupation: string
  phone: string | null
  photo_url: string | null
  status: string
  bio: string | null
  years_experience: number
  languages: string[]
  availability_days: string[]
  availability_start: string
  availability_end: string
  provider_type: string
}

type Service = {
  id: string
  provider_id: string
  category_id: string
  name: string
  description: string | null
  included_items: string[]
  duration_minutes: number | null
  price_rwf: number
  is_active: boolean
}

type ProviderLocation = {
  id: string
  provider_id: string
  province: string
  district: string
  sector: string | null
}

type Booking = {
  id: string
  patient_id: string
  provider_id: string
  service_id: string
  service_name: string | null
  service_category: string | null
  booking_date: string
  booking_time: string
  patient_name: string
  patient_phone: string
  patient_location: string
  notes: string | null
  status: string
  subtotal_rwf: number
  platform_fee_rwf: number
  provider_payout_rwf: number
  payment_status: string
  created_at: string
  cancelled_at: string | null
  cancellation_reason: string | null
}

type ReviewStat = { avg: number; count: number }

// ============================================================
// CONSTANTS
// ============================================================
const PROVINCES = ['Kigali', 'Amajyepfo', 'Amajyaruguru', 'Iburasirazuba', 'Iburengerazuba']

const DISTRICTS_BY_PROVINCE: Record<string, string[]> = {
  Kigali: ['Gasabo', 'Kicukiro', 'Nyarugenge'],
  Amajyepfo: ['Huye', 'Muhanga', 'Ruhango', 'Nyanza', 'Kamonyi', 'Gisagara', 'Nyaruguru', 'Nyamagabe'],
  Amajyaruguru: ['Musanze', 'Gicumbi', 'Rulindo', 'Gakenke', 'Burera'],
  Iburasirazuba: ['Rwamagana', 'Kayonza', 'Bugesera', 'Nyagatare', 'Gatsibo', 'Kirehe', 'Ngoma'],
  Iburengerazuba: ['Rubavu', 'Rusizi', 'Karongi', 'Nyamasheke', 'Rutsiro', 'Ngororero', 'Nyabihu'],
}

const DAY_RW: Record<string, string> = {
  Mon: 'Kuwa mbere',
  Tue: 'Kuwa kabiri',
  Wed: 'Kuwa gatatu',
  Thu: 'Kuwa kane',
  Fri: 'Kuwa gatanu',
  Sat: 'Kuwa gatandatu',
  Sun: 'Ku cyumweru',
}

const STATUS_META: Record<string, { label: string; color: string; bg: string }> = {
  pending:   { label: 'Bitegereje',    color: '#92400E', bg: '#FEF3C7' },
  accepted:  { label: 'Byemejwe',      color: '#1E40AF', bg: '#DBEAFE' },
  rejected:  { label: 'Byanzwe',       color: '#991B1B', bg: '#FEE2E2' },
  scheduled: { label: 'Byateganyijwe', color: '#1E40AF', bg: '#DBEAFE' },
  completed: { label: 'Byarangiye',    color: '#166534', bg: '#DCFCE7' },
  cancelled: { label: 'Byahagaritswe', color: '#991B1B', bg: '#FEE2E2' },
}

const formatRwf = (n: number) => `${n.toLocaleString('en-US')} RWF`

// ============================================================
// COMPONENT
// ============================================================
export default function HomeService() {
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState<string | null>(null)

  const [categories, setCategories] = useState<Category[]>([])
  const [providers, setProviders] = useState<Pro[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [locations, setLocations] = useState<ProviderLocation[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [reviewStats, setReviewStats] = useState<Record<string, ReviewStat>>({})
  const [recommendedIds, setRecommendedIds] = useState<string[]>([])

  const [topTab, setTopTab] = useState<'services' | 'appointments' | 'support'>('services')
  const [view, setView] = useState<
    | { kind: 'browse' }
    | { kind: 'category'; categoryId: string }
    | { kind: 'provider'; providerId: string }
    | { kind: 'booking'; providerId: string; serviceId: string }
  >({ kind: 'browse' })

  const [search, setSearch] = useState('')
  const [province, setProvince] = useState('')
  const [district, setDistrict] = useState('')

  const [bDate, setBDate] = useState('')
  const [bTime, setBTime] = useState('')
  const [bName, setBName] = useState('')
  const [bPhone, setBPhone] = useState('')
  const [bLocation, setBLocation] = useState('')
  const [bNotes, setBNotes] = useState('')
  const [booking, setBooking] = useState(false)
  const [bookingError, setBookingError] = useState('')

  const [customMsg, setCustomMsg] = useState('')
  const [msgLoading, setMsgLoading] = useState(false)
  const [msgStatus, setMsgStatus] = useState('')
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [placeName, setPlaceName] = useState('')
  const [locStatus, setLocStatus] = useState<'idle' | 'loading' | 'granted' | 'denied'>('idle')
  const [hospitals, setHospitals] = useState<any[]>([])
  const [fetchingHospitals, setFetchingHospitals] = useState(false)
  const [searchError, setSearchError] = useState('')
  const GEOAPIFY_API_KEY = '0614b2a412344fd89a2597b9dd9a1bb4'

  // ============================================================
  // LOAD
  // ============================================================
  useEffect(() => {
    (async () => {
      const uid = await requireUserId()
      setUserId(uid)

      const [cats, provs, svcs, locs, revs] = await Promise.all([
        supabase.from('service_categories').select('*').eq('is_active', true).order('sort_order'),
        supabase.from('professionals').select('id,user_id,name,occupation,phone,photo_url,status,bio,years_experience,languages,availability_days,availability_start,availability_end,provider_type').eq('status', 'approved'),
        supabase.from('services').select('*').eq('is_active', true),
        supabase.from('provider_locations').select('*'),
        supabase.from('reviews').select('provider_id, rating'),
      ])

      if (cats.data) setCategories(cats.data)
      if (provs.data) setProviders(provs.data as Pro[])
      if (svcs.data) setServices(svcs.data as Service[])
      if (locs.data) setLocations(locs.data as ProviderLocation[])

      if (revs.data) {
        const agg: Record<string, { sum: number; count: number }> = {}
        for (const r of revs.data) {
          if (!agg[r.provider_id]) agg[r.provider_id] = { sum: 0, count: 0 }
          agg[r.provider_id].sum += r.rating
          agg[r.provider_id].count += 1
        }
        const stats: Record<string, ReviewStat> = {}
        Object.entries(agg).forEach(([id, { sum, count }]) => {
          stats[id] = { avg: sum / count, count }
        })
        setReviewStats(stats)
      }

      if (uid) {
        const { data: bks } = await supabase
          .from('bookings')
          .select('*')
          .eq('patient_id', uid)
          .order('created_at', { ascending: false })
        if (bks) setBookings(bks as Booking[])

        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          setBName(user.user_metadata?.display_name || '')
          setBPhone(user.user_metadata?.phone || '')
          setBLocation(user.user_metadata?.district || '')

          const { data: preg } = await supabase
            .from('pregnancy_profiles')
            .select('*')
            .eq('user_id', uid)
            .maybeSingle()

          if (preg) {
            const edd = preg.estimated_due_date
              ? new Date(preg.estimated_due_date)
              : preg.last_menstrual_period
              ? new Date(new Date(preg.last_menstrual_period).getTime() + 280 * 864e5)
              : null
            const isPost = edd ? edd.getTime() < Date.now() : false
            setRecommendedIds(isPost
              ? ['postnatal', 'breastfeeding', 'newborn']
              : ['pregnancy', 'nutrition'])
          }
        }
      }

      setLoading(false)
    })()
  }, [])

  // ============================================================
  // DERIVED
  // ============================================================
  const servicesByProvider = useMemo(() => {
    const m: Record<string, Service[]> = {}
    for (const s of services) {
      if (!m[s.provider_id]) m[s.provider_id] = []
      m[s.provider_id].push(s)
    }
    return m
  }, [services])

  const locationsByProvider = useMemo(() => {
    const m: Record<string, ProviderLocation[]> = {}
    for (const l of locations) {
      if (!m[l.provider_id]) m[l.provider_id] = []
      m[l.provider_id].push(l)
    }
    return m
  }, [locations])

  const minPriceByProvider = useMemo(() => {
    const m: Record<string, number> = {}
    for (const [pid, list] of Object.entries(servicesByProvider)) {
      m[pid] = Math.min(...list.map(s => s.price_rwf))
    }
    return m
  }, [servicesByProvider])

  const filteredProviders = useMemo(() => {
    const q = search.trim().toLowerCase()
    return providers.filter(p => {
      if (p.status !== 'approved') return false
      if (!servicesByProvider[p.id]?.length) return false

      if (q) {
        const hay = `${p.name} ${p.occupation} ${p.bio || ''}`.toLowerCase()
        const svcMatch = (servicesByProvider[p.id] || []).some(s =>
          s.name.toLowerCase().includes(q) || (s.description || '').toLowerCase().includes(q)
        )
        if (!hay.includes(q) && !svcMatch) return false
      }

      if (province || district) {
        const locs = locationsByProvider[p.id] || []
        const covers = locs.some(l =>
          (!province || l.province === province) &&
          (!district || l.district === district)
        )
        if (!covers) return false
      }

      return true
    })
  }, [providers, servicesByProvider, locationsByProvider, search, province, district])

  const providersInCategory = (categoryId: string) => {
    return filteredProviders.filter(p =>
      (servicesByProvider[p.id] || []).some(s => s.category_id === categoryId)
    )
  }

  const activeProvider = view.kind === 'provider'
    ? providers.find(p => p.id === view.providerId) || null
    : null

  const activeService = view.kind === 'booking'
    ? services.find(s => s.id === view.serviceId) || null
    : null

  const activeBookingProvider = view.kind === 'booking'
    ? providers.find(p => p.id === view.providerId) || null
    : null

  // ============================================================
  // ACTIONS
  // ============================================================
  const submitBooking = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userId || !activeService || !activeBookingProvider) return
    if (!bDate || !bTime || !bName.trim() || !bPhone.trim() || !bLocation.trim()) {
      setBookingError('Uzuza amakuru yose asabwa.')
      return
    }

    setBooking(true)
    setBookingError('')

    const { data, error } = await supabase.from('bookings').insert({
      patient_id: userId,
      provider_id: activeBookingProvider.id,
      service_id: activeService.id,
      booking_date: bDate,
      booking_time: bTime,
      patient_name: bName.trim(),
      patient_phone: bPhone.trim(),
      patient_location: bLocation.trim(),
      notes: bNotes.trim() || null,
    }).select().single()

    setBooking(false)

    if (error) {
      setBookingError(error.message)
      return
    }

    if (data) {
      setBookings(prev => [data as Booking, ...prev])
      setBDate(''); setBTime(''); setBNotes('')
      setView({ kind: 'browse' })
      setTopTab('appointments')
    }
  }

  const cancelBooking = async (b: Booking) => {
    if (!confirm('Urifuza guhagarika iyi booking?')) return
    const { error } = await supabase.from('bookings').update({
      status: 'cancelled',
      cancelled_at: new Date().toISOString(),
      cancellation_reason: 'Cancelled by patient',
    }).eq('id', b.id)

    if (error) { alert(error.message); return }
    setBookings(prev => prev.map(x => x.id === b.id
      ? { ...x, status: 'cancelled', cancelled_at: new Date().toISOString(), cancellation_reason: 'Cancelled by patient' }
      : x))
  }

  const handleCustomMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    setMsgLoading(true); setMsgStatus('')
    try {
      const uid = await requireUserId()
      if (!uid) throw new Error('Ugomba kwinjira mbere.')

      const { data: { user } } = await supabase.auth.getUser()
      const patientName = user?.user_metadata?.display_name || 'Unknown'

      const { error } = await supabase.from('custom_messages').insert({
        user_id: uid, patient_name: patientName, message: customMsg,
      })
      if (error) throw error

      const { data, error: fnError } = await supabase.functions.invoke('send-custom-email', {
        body: { patientName, message: customMsg },
      })
      if (fnError) throw new Error(`Email Error: ${fnError.message}`)
      if (data?.error) throw new Error(`Email Error: ${data.error}`)

      setMsgStatus('Ubutumwa bwawe bwoherejwe neza! Tuzagusubiza vuba.')
      setCustomMsg('')
    } catch (err: any) {
      setMsgStatus('Habaye ikibazo: ' + err.message)
    } finally {
      setMsgLoading(false)
    }
  }

  // ============================================================
  // HOSPITALS
  // ============================================================
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371e3
    const f1 = lat1 * Math.PI / 180, f2 = lat2 * Math.PI / 180
    const df = (lat2 - lat1) * Math.PI / 180
    const dl = (lon2 - lon1) * Math.PI / 180
    const a = Math.sin(df / 2) ** 2 + Math.cos(f1) * Math.cos(f2) * Math.sin(dl / 2) ** 2
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  }

  const fetchHospitals = async (lat: number, lng: number) => {
    setFetchingHospitals(true); setSearchError('')
    try {
      const url = `https://api.geoapify.com/v2/places?categories=healthcare.hospital,healthcare.clinic_or_praxis&filter=circle:${lng},${lat},25000&bias=proximity:${lng},${lat}&limit=30&apiKey=${GEOAPIFY_API_KEY}`
      const res = await fetch(url)
      if (!res.ok) throw new Error(`API Error: ${res.status}`)
      const data = await res.json()
      const results = (data.features || []).map((f: any) => ({
        id: f.properties.place_id,
        name: f.properties.name || f.properties.address_line1 || 'Ikigo',
        type: f.properties.categories?.includes('healthcare.hospital') ? 'Ibitaro' : 'Kiliniki',
        distanceMeters: calculateDistance(lat, lng, f.properties.lat, f.properties.lon),
        lat: f.properties.lat,
        lng: f.properties.lon,
      })).sort((a: any, b: any) => a.distanceMeters - b.distanceMeters)
      setHospitals(results)
    } catch (err: any) {
      setSearchError(err.message || 'Habaye ikibazo.')
    } finally {
      setFetchingHospitals(false)
    }
  }

  const requestLocation = () => {
    if (!navigator.geolocation) { alert('Geolocation ntishobora gukoreshwa.'); return }
    setLocStatus('loading')
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude, lng = pos.coords.longitude
        setCoords({ lat, lng })
        try {
          const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
          const d = await r.json()
          setPlaceName(d.display_name ? d.display_name.split(',').slice(0, 3).join(',') : 'Aho uherereye')
        } catch {
          setPlaceName(`GPS: ${lat.toFixed(4)}, ${lng.toFixed(4)}`)
        }
        setLocStatus('granted')
        fetchHospitals(lat, lng)
      },
      () => setLocStatus('denied'),
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  // ============================================================
  // SWIPE CARD (horizontal carousel item)
  // ============================================================
  const renderSwipeCard = (p: Pro) => {
    const stats = reviewStats[p.id]
    const minP = minPriceByProvider[p.id] || 0
    const svcCount = servicesByProvider[p.id]?.length || 0
    const locs = locationsByProvider[p.id] || []
    const districts = Array.from(new Set(locs.map(l => l.district)))

    return (
      <button
        key={p.id}
        type="button"
        className="hs-swipe-card"
        onClick={() => setView({ kind: 'provider', providerId: p.id })}
      >
        <div className="hs-swipe-cover" />
        <div className="hs-swipe-avatar-wrap">
          <img
            src={p.photo_url || 'https://via.placeholder.com/72'}
            alt={p.name}
            className="hs-swipe-avatar"
          />
          <span className="hs-verified-badge">
            <Ico name="check" size={11} strokeWidth={3} />
          </span>
        </div>

        <div className="hs-swipe-body">
          <div className="hs-swipe-name">{p.name}</div>
          <div className="hs-swipe-role">
            {p.occupation} · {p.years_experience || 0} yrs
          </div>

          <div className="hs-swipe-meta">
            {stats && (
              <span className="hs-swipe-pill rating">
                <Ico name="star" size={10} filled /> {stats.avg.toFixed(1)}
              </span>
            )}
            <span className="hs-swipe-pill count">
              {svcCount} {svcCount === 1 ? 'serivisi' : 'serivisi'}
            </span>
            {minP > 0 && (
              <span className="hs-swipe-pill price">
                {formatRwf(minP)}
              </span>
            )}
          </div>

          {districts.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 10 }}>
              <Ico name="location" size={12} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
              <span className="mu" style={{ fontSize: 11, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {districts.slice(0, 2).join(', ')}{districts.length > 2 ? ` +${districts.length - 2}` : ''}
              </span>
            </div>
          )}

          <div className="hs-swipe-footer">
            <span>Reba profile</span>
            <Ico name="arrow-right" size={14} />
          </div>
        </div>
      </button>
    )
  }

  // ============================================================
  // BROWSE
  // ============================================================
  const renderBrowse = () => {
    const recommended = categories.filter(c => recommendedIds.includes(c.id))
    const rest = categories.filter(c => !recommendedIds.includes(c.id))

    return (
      <>
        <div className="card" style={{ padding: 16 }}>
          <label className="srch" style={{ marginBottom: 12 }}>
            <Ico name="search" size={18} color="var(--text-muted)" />
            <input
              placeholder="Ni ubuhe bufasha ukeneye?"
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ border: 0, background: 'transparent', margin: 0, paddingLeft: 10, fontSize: 13 }}
            />
          </label>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <select value={province} onChange={e => { setProvince(e.target.value); setDistrict('') }} style={{ margin: 0, fontSize: 13 }}>
              <option value="">Intara yose</option>
              {PROVINCES.map(pr => <option key={pr} value={pr}>{pr}</option>)}
            </select>
            <select value={district} onChange={e => setDistrict(e.target.value)} style={{ margin: 0, fontSize: 13 }} disabled={!province}>
              <option value="">Akarere kose</option>
              {(DISTRICTS_BY_PROVINCE[province] || []).map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>

        {recommended.length > 0 && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <Ico name="sparkles" size={18} style={{ color: 'var(--brand-purple)' }} />
              <h3 style={{ margin: 0, fontSize: 15 }}>Byagushoborerewe</h3>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10, marginBottom: 24 }}>
              {recommended.map(c => (
                <button
                  key={c.id}
                  onClick={() => setView({ kind: 'category', categoryId: c.id })}
                  className="card interactive"
                  style={{
                    textAlign: 'left', padding: 16, border: 'none',
                    background: `${c.color}15`, cursor: 'pointer',
                    display: 'flex', flexDirection: 'column', gap: 8,
                  }}
                >
                  <div style={{
                    width: 40, height: 40, borderRadius: 12,
                    background: c.color, color: 'white',
                    display: 'grid', placeItems: 'center',
                  }}>
                    <Ico name={c.icon} size={20} />
                  </div>
                  <b style={{ fontSize: 13, color: 'var(--text-dark)', lineHeight: 1.3 }}>{c.name_rw}</b>
                </button>
              ))}
            </div>
          </>
        )}

        <h3 style={{ marginBottom: 12, fontSize: 15 }}>Serivisi zose</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10, marginBottom: 24 }}>
          {[...rest, ...recommended].map(c => (
            <button
              key={c.id}
              onClick={() => setView({ kind: 'category', categoryId: c.id })}
              className="card interactive"
              style={{
                padding: 16, border: 'none', cursor: 'pointer',
                display: 'flex', flexDirection: 'column', gap: 8, textAlign: 'left',
              }}
            >
              <div style={{
                width: 44, height: 44, borderRadius: 12,
                background: c.color, color: 'white',
                display: 'grid', placeItems: 'center',
              }}>
                <Ico name={c.icon} size={22} />
              </div>
              <b style={{ fontSize: 13, lineHeight: 1.3 }}>{c.name_rw}</b>
              <p className="mu" style={{ fontSize: 11, lineHeight: 1.3 }}>{c.description_rw}</p>
            </button>
          ))}
        </div>

        {/* SWIPEABLE PROVIDERS */}
        {filteredProviders.length > 0 && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <h3 style={{ margin: 0, fontSize: 15 }}>Abaganga bemejwe ({filteredProviders.length})</h3>
              <span className="mu" style={{ fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                Swipe <Ico name="arrow-right" size={12} />
              </span>
            </div>
            <div className="hs-swiper hide-scrollbar">
              {filteredProviders.map(renderSwipeCard)}
            </div>
          </>
        )}

        {filteredProviders.length === 0 && (
          <div className="card" style={{ textAlign: 'center', padding: 32 }}>
            <Ico name="search" size={40} style={{ color: 'var(--text-muted)', margin: '0 auto 12px' }} />
            <p className="mu">Nta baganga babonetse kuri iyi ngingo. Gerageza andi majwi cyangwa uhindure aho uherereye.</p>
          </div>
        )}
      </>
    )
  }

  // ============================================================
  // CATEGORY
  // ============================================================
  const renderCategory = (categoryId: string) => {
    const cat = categories.find(c => c.id === categoryId)
    const proList = providersInCategory(categoryId)

    return (
      <>
        <button
          onClick={() => setView({ kind: 'browse' })}
          style={{ background: 'transparent', border: 0, color: 'var(--brand-purple)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 16, cursor: 'pointer', fontSize: 13 }}
        >
          <Ico name="arrow-left" size={16} /> Subira
        </button>

        {cat && (
          <div className="card" style={{ background: `${cat.color}15`, border: 'none', padding: 20, marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{
                width: 56, height: 56, borderRadius: 14,
                background: cat.color, color: 'white',
                display: 'grid', placeItems: 'center', flexShrink: 0,
              }}>
                <Ico name={cat.icon} size={26} />
              </div>
              <div>
                <h2 style={{ fontSize: 18, marginBottom: 4 }}>{cat.name_rw}</h2>
                <p className="mu" style={{ fontSize: 13, margin: 0 }}>{cat.description_rw}</p>
              </div>
            </div>
          </div>
        )}

        {proList.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 32 }}>
            <p className="mu">Nta baganga batanga iyi serivisi ubu.</p>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <h3 style={{ margin: 0, fontSize: 15 }}>Abaganga ({proList.length})</h3>
              <span className="mu" style={{ fontSize: 12 }}>Swipe urebe bose</span>
            </div>
            <div className="hs-swiper hide-scrollbar" style={{ marginBottom: 24 }}>
              {proList.map(renderSwipeCard)}
            </div>
          </>
        )}
      </>
    )
  }

  // ============================================================
  // PROVIDER PROFILE — reference social card layout
  // ============================================================
  const renderProvider = (p: Pro) => {
    const svcs = servicesByProvider[p.id] || []
    const locs = locationsByProvider[p.id] || []
    const stats = reviewStats[p.id]
    const years = Math.min(p.years_experience || 0, 10)

    const waNumber = p.phone ? p.phone.replace(/\D/g, '') : ''
    const waLink = waNumber
      ? `https://wa.me/${waNumber.startsWith('250') ? waNumber : `250${waNumber.replace(/^0/, '')}`}`
      : null

    return (
      <>
        <button
          onClick={() => setView({ kind: 'browse' })}
          style={{ background: 'transparent', border: 0, color: 'var(--brand-purple)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 16, cursor: 'pointer', fontSize: 13 }}
        >
          <Ico name="arrow-left" size={16} /> Subira
        </button>

        {/* Social-style profile card */}
        <div className="hs-profile-card">
          <div className="hs-cover">
            <button
              type="button"
              className="hs-cover-pill"
              onClick={() => {
                const first = svcs[0]
                if (first) setView({ kind: 'booking', providerId: p.id, serviceId: first.id })
                else document.getElementById('provider-services')?.scrollIntoView({ behavior: 'smooth' })
              }}
            >
              <Ico name="calendar" size={14} />
              Bika
            </button>
          </div>

          <div className="hs-avatar-ring-wrap">
            <div className="hs-avatar-inner">
              <img src={p.photo_url || 'https://via.placeholder.com/100'} alt={p.name} />
            </div>
            <span className="hs-avatar-check">
              <Ico name="check" size={13} strokeWidth={3} />
            </span>
          </div>

          <div className="hs-profile-head">
            <div className="hs-exp-row">
              <span className="hs-exp-label">exp.</span>
              <span className="hs-exp-bars">
                {Array.from({ length: 10 }).map((_, i) => (
                  <span key={i} className={`hs-exp-bar ${i < years ? 'filled' : ''}`} />
                ))}
              </span>
            </div>

            <h2 className="hs-profile-name">{p.name}</h2>
            <div className="hs-profile-role">{p.occupation}</div>
            {p.bio && <p className="hs-profile-bio">{p.bio}</p>}
          </div>

          {/* Stats box */}
          <div className="hs-stats-box">
            <div className="hs-stat">
              <div className="hs-stat-value">
                {stats ? stats.avg.toFixed(1) : '—'}
                {stats && <Ico name="star" size={13} filled style={{ color: '#F59E0B' }} />}
              </div>
              <div className="hs-stat-label">
                {stats ? `${stats.count} reviews` : 'Nta reviews'}
              </div>
            </div>
            <div className="hs-stat">
              <div className="hs-stat-value">{p.years_experience || 0} yrs</div>
              <div className="hs-stat-label">Uburambe</div>
            </div>
            <div className="hs-stat">
              <div className="hs-stat-value">{svcs.length}</div>
              <div className="hs-stat-label">Serivisi</div>
            </div>
          </div>

          {/* Bottom action bar */}
          <div className="hs-action-bar">
            {p.phone ? (
              <a href={`tel:${p.phone}`} className="hs-action-btn">
                <Ico name="phone" size={18} />
                Hamagara
              </a>
            ) : (
              <button type="button" className="hs-action-btn" disabled style={{ opacity: 0.45 }}>
                <Ico name="phone" size={18} />
                Nta nimero
              </button>
            )}

            {waLink ? (
              <a href={waLink} target="_blank" rel="noopener noreferrer" className="hs-action-btn">
                <Ico name="chat" size={18} />
                WhatsApp
              </a>
            ) : (
              <button type="button" className="hs-action-btn" disabled style={{ opacity: 0.45 }}>
                <Ico name="chat" size={18} />
                WhatsApp
              </button>
            )}

            <button
              type="button"
              className="hs-action-btn"
              onClick={() => document.getElementById('provider-services')?.scrollIntoView({ behavior: 'smooth' })}
            >
              <Ico name="calendar" size={18} />
              Bika
            </button>
          </div>
        </div>

        {/* Extra info card */}
        <div className="card" style={{ padding: 18 }}>
          {p.languages?.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <small className="mu" style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: 6 }}>
                Indimi
              </small>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {p.languages.map(l => (
                  <span key={l} style={{ fontSize: 12, padding: '4px 10px', background: 'var(--primary-light)', color: 'var(--brand-purple)', borderRadius: 999, fontWeight: 600 }}>
                    {l}
                  </span>
                ))}
              </div>
            </div>
          )}

          {locs.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <small className="mu" style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: 6 }}>
                Aho akorera
              </small>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {locs.map(l => (
                  <span key={l.id} style={{ fontSize: 12, padding: '4px 10px', background: 'var(--pastel-green)', color: '#166534', borderRadius: 999, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Ico name="location" size={11} /> {l.district}{l.sector ? `, ${l.sector}` : ''}
                  </span>
                ))}
              </div>
            </div>
          )}

          {p.availability_days?.length > 0 && (
            <div>
              <small className="mu" style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: 6 }}>
                Igihe aboneka
              </small>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
                {p.availability_days.map(d => (
                  <span key={d} style={{ fontSize: 12, padding: '4px 10px', background: 'var(--surface-2)', borderRadius: 999, fontWeight: 600 }}>
                    {DAY_RW[d] || d}
                  </span>
                ))}
              </div>
              <div className="mu" style={{ fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Ico name="clock" size={13} />
                {(p.availability_start || '08:00').slice(0, 5)} – {(p.availability_end || '18:00').slice(0, 5)}
              </div>
            </div>
          )}
        </div>

        {/* Services */}
        <div id="provider-services">
          <h3 style={{ marginBottom: 12, fontSize: 15 }}>Serivisi atanga ({svcs.length})</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {svcs.map(s => {
              const cat = categories.find(c => c.id === s.category_id)
              return (
                <div key={s.id} className="card" style={{ padding: 16, marginBottom: 0 }}>
                  <div className="row" style={{ marginBottom: 8 }}>
                    <div style={{ flex: 1 }}>
                      <b style={{ fontSize: 15, display: 'block', marginBottom: 4 }}>{s.name}</b>
                      {cat && (
                        <span style={{
                          fontSize: 11, fontWeight: 700,
                          background: `${cat.color}20`, color: cat.color,
                          padding: '2px 8px', borderRadius: 999,
                        }}>
                          {cat.name_rw}
                        </span>
                      )}
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--brand-purple)' }}>
                        {formatRwf(s.price_rwf)}
                      </div>
                      {s.duration_minutes && (
                        <small className="mu" style={{ fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Ico name="clock" size={11} /> {s.duration_minutes} min
                        </small>
                      )}
                    </div>
                  </div>

                  {s.description && (
                    <p className="mu" style={{ fontSize: 13, marginBottom: 10 }}>{s.description}</p>
                  )}

                  {s.included_items?.length > 0 && (
                    <div style={{ marginBottom: 12 }}>
                      <small className="mu" style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Birimo</small>
                      <ul style={{ margin: '6px 0 0 0', paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 4 }}>
                        {s.included_items.map((item, i) => (
                          <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                            <Ico name="check-circle" size={14} style={{ color: '#10B981', flexShrink: 0 }} />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <button
                    className="btn"
                    onClick={() => setView({ kind: 'booking', providerId: p.id, serviceId: s.id })}
                  >
                    <Ico name="calendar" size={16} /> Bika iki gihe
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      </>
    )
  }

  // ============================================================
  // BOOKING
  // ============================================================
  const renderBooking = (pro: Pro, svc: Service) => {
    const today = new Date().toISOString().split('T')[0]
    const commission = Math.round(svc.price_rwf * 0.1)
    const providerPayout = svc.price_rwf - commission

    return (
      <>
        <button
          onClick={() => setView({ kind: 'provider', providerId: pro.id })}
          style={{ background: 'transparent', border: 0, color: 'var(--brand-purple)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 16, cursor: 'pointer', fontSize: 13 }}
        >
          <Ico name="arrow-left" size={16} /> Subira
        </button>

        <div className="card" style={{ padding: 20 }}>
          <h2 style={{ fontSize: 18, marginBottom: 4 }}>Bika isura</h2>
          <p className="mu" style={{ fontSize: 13, marginBottom: 16 }}>
            {svc.name} na {pro.name}
          </p>

          <div style={{ background: 'var(--brand-gradient)', color: 'white', padding: 16, borderRadius: 14, marginBottom: 20 }}>
            <div className="row" style={{ marginBottom: 8 }}>
              <span style={{ fontSize: 13, opacity: 0.9 }}>Serivisi</span>
              <b style={{ fontSize: 14 }}>{svc.name}</b>
            </div>
            <div className="row" style={{ marginBottom: 8 }}>
              <span style={{ fontSize: 13, opacity: 0.9 }}>Igihe</span>
              <b style={{ fontSize: 14 }}>{svc.duration_minutes || 30} min</b>
            </div>
            <div style={{ height: 1, background: 'rgba(255,255,255,0.2)', margin: '10px 0' }} />
            <div className="row">
              <span style={{ fontSize: 13, fontWeight: 700 }}>Igiciro cyose</span>
              <b style={{ fontSize: 20 }}>{formatRwf(svc.price_rwf)}</b>
            </div>
          </div>

          <form onSubmit={submitBooking}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
              <div>
                <label style={{ display: 'block', marginBottom: 6, fontSize: 12, fontWeight: 600 }}>Itariki</label>
                <input
                  type="date"
                  required
                  min={today}
                  value={bDate}
                  onChange={e => setBDate(e.target.value)}
                  style={{ margin: 0 }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 6, fontSize: 12, fontWeight: 600 }}>Isaha</label>
                <input
                  type="time"
                  required
                  value={bTime}
                  onChange={e => setBTime(e.target.value)}
                  style={{ margin: 0 }}
                />
              </div>
            </div>

            <label>Amazina yawe</label>
            <input required value={bName} onChange={e => setBName(e.target.value)} placeholder="Uwase Aline" />

            <label>Telefoni yawe</label>
            <input required type="tel" value={bPhone} onChange={e => setBPhone(e.target.value)} placeholder="078..." />

            <label>Aho utuye</label>
            <input required value={bLocation} onChange={e => setBLocation(e.target.value)} placeholder="Kigali, Gasabo, Kimironko" />

            <label>Inyandiko zinyongera (si itegeko)</label>
            <textarea
              value={bNotes}
              onChange={e => setBNotes(e.target.value)}
              placeholder="Andika ikindi gikenewe..."
              rows={3}
              style={{ resize: 'vertical', minHeight: 80 }}
            />

            {bookingError && (
              <div className="hauth-banner error" style={{ marginBottom: 12 }}>
                <Ico name="alert-circle" size={16} />
                <span>{bookingError}</span>
              </div>
            )}

            <div style={{ background: 'var(--surface-2)', padding: 12, borderRadius: 10, marginBottom: 16, fontSize: 12 }}>
              <div className="row" style={{ marginBottom: 4 }}>
                <span className="mu">Amafaranga yose</span>
                <b>{formatRwf(svc.price_rwf)}</b>
              </div>
              <div className="row" style={{ marginBottom: 4 }}>
                <span className="mu">Komisiyo ya HekaMama (10%)</span>
                <span className="mu">{formatRwf(commission)}</span>
              </div>
              <div className="row">
                <span className="mu">Umuganga azabona</span>
                <b style={{ color: '#166534' }}>{formatRwf(providerPayout)}</b>
              </div>
            </div>

            <button type="submit" className="btn" disabled={booking}>
              {booking ? 'Kohereza...' : (
                <>
                  <Ico name="check-circle" size={16} /> Ohereza icyifuzo
                </>
              )}
            </button>
          </form>
        </div>
      </>
    )
  }

  // ============================================================
  // APPOINTMENTS
  // ============================================================
  const renderAppointments = () => {
    if (bookings.length === 0) {
      return (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <div style={{
            width: 64, height: 64, borderRadius: '50%',
            background: 'var(--brand-gradient)', color: 'white',
            display: 'grid', placeItems: 'center', margin: '0 auto 16px',
          }}>
            <Ico name="calendar" size={28} />
          </div>
          <h3 style={{ marginBottom: 8 }}>Nta booking ufite</h3>
          <p className="mu" style={{ fontSize: 13, marginBottom: 16 }}>
            Hitamo serivisi ukenera, ubone umuganga, ubike isura.
          </p>
          <button className="btn" onClick={() => { setTopTab('services'); setView({ kind: 'browse' }) }}>
            <Ico name="search" size={16} /> Shakisha serivisi
          </button>
        </div>
      )
    }

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {bookings.map(b => {
          const pro = providers.find(p => p.id === b.provider_id)
          const meta = STATUS_META[b.status] || STATUS_META.pending
          const canCancel = b.status === 'pending' || b.status === 'accepted'

          return (
            <div key={b.id} className="card" style={{ padding: 16, marginBottom: 0 }}>
              <div className="row" style={{ marginBottom: 10 }}>
                <span style={{
                  fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em',
                  padding: '3px 10px', borderRadius: 999,
                  background: meta.bg, color: meta.color,
                }}>
                  {meta.label}
                </span>
                <small className="mu" style={{ fontSize: 11 }}>
                  {new Date(b.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                </small>
              </div>

              <b style={{ fontSize: 15, display: 'block', marginBottom: 4 }}>
                {b.service_name || 'Serivisi'}
              </b>
              <p className="mu" style={{ fontSize: 13, marginBottom: 12 }}>
                {pro?.name || 'Umuganga'} · {b.patient_name}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, fontSize: 13, marginBottom: 12 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Ico name="calendar" size={14} style={{ color: 'var(--brand-purple)' }} />
                  {new Date(b.booking_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Ico name="clock" size={14} style={{ color: 'var(--brand-purple)' }} />
                  {b.booking_time.slice(0, 5)}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Ico name="wallet" size={14} style={{ color: 'var(--brand-purple)' }} />
                  {formatRwf(b.subtotal_rwf)}
                </span>
              </div>

              <div style={{
                background: 'var(--surface-2)',
                padding: 10, borderRadius: 8,
                fontSize: 12, marginBottom: 12,
                display: 'flex', alignItems: 'center', gap: 6,
              }}>
                <Ico name="wallet" size={14} style={{ color: 'var(--text-muted)' }} />
                <span className="mu">
                  Kwishyura: <b>{b.payment_status === 'paid' ? 'Byishyuwe' : 'Bitegereje (cash ku isura)'}</b>
                </span>
              </div>

              {canCancel && (
                <button
                  className="btn secondary sm"
                  onClick={() => cancelBooking(b)}
                  style={{ color: 'var(--danger)' }}
                >
                  <Ico name="x" size={14} /> Hagarika
                </button>
              )}
            </div>
          )
        })}
      </div>
    )
  }

  // ============================================================
  // SUPPORT (redesigned pro)
  // ============================================================
  const renderSupport = () => (
    <>
      {/* Emergency quick access — always free */}
      <div className="hs-support-hero">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
          <div className="hs-tile-icon emg">
            <Ico name="sos" size={22} />
          </div>
          <div>
            <h3 style={{ fontSize: 15, margin: 0 }}>Ubufasha bw'ihutirwa</h3>
            <p className="mu" style={{ fontSize: 12, margin: 0 }}>
              Ibimenyetso by'akaga? Hamagara ako kanya.
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <a href="tel:912" className="btn" style={{ background: '#EF4444', boxShadow: 'none', textDecoration: 'none', padding: '10px 12px', fontSize: 13 }}>
            <Ico name="phone" size={15} /> SAMU 912
          </a>
          <a href="tel:114" className="btn secondary" style={{ textDecoration: 'none', padding: '10px 12px', fontSize: 13 }}>
            <Ico name="phone" size={15} /> RBC 114
          </a>
        </div>
      </div>

      {/* Contact tiles */}
      <div className="hs-support-grid">
        <a
          href="https://wa.me/message/72X6SKONRAIPJ1"
          target="_blank"
          rel="noopener noreferrer"
          className="hs-support-tile wa-tile"
        >
          <div className="hs-tile-icon wa">
            <Ico name="chat" size={22} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <b style={{ fontSize: 14, display: 'block' }}>WhatsApp</b>
            <span className="mu" style={{ fontSize: 12 }}>Vugana natwe ako kanya</span>
          </div>
          <Ico name="arrow-up-right" size={16} style={{ color: 'var(--text-muted)' }} />
        </a>

        <a href="mailto:imheritier9@gmail.com" className="hs-support-tile">
          <div className="hs-tile-icon grad">
            <Ico name="mail" size={22} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <b style={{ fontSize: 14, display: 'block' }}>Imeyili</b>
            <span className="mu" style={{ fontSize: 12 }}>Andikira HekaMama</span>
          </div>
          <Ico name="arrow-up-right" size={16} style={{ color: 'var(--text-muted)' }} />
        </a>
      </div>

      {/* Feedback form */}
      <div className="card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
          <div className="hs-tile-icon grad">
            <Ico name="mail" size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: 15, margin: 0 }}>Andikira HekaMama</h3>
            <p className="mu" style={{ fontSize: 12, margin: 0 }}>Ufite ikibazo? Tuzagusubiza ku imeyili.</p>
          </div>
        </div>

        <form onSubmit={handleCustomMessage}>
          <textarea
            required
            placeholder="Andika ubutumwa bwawe hano..."
            value={customMsg}
            onChange={(e) => setCustomMsg(e.target.value)}
            style={{ width: '100%', padding: 14, borderRadius: 14, minHeight: 110, resize: 'vertical' }}
          />
          <button className="btn" disabled={msgLoading} style={{ marginTop: 12 }}>
            {msgLoading ? 'Kohereza...' : <><Ico name="send" size={16} /> Ohereza ubutumwa</>}
          </button>
          {msgStatus && (
            <div
              className={`hauth-banner ${msgStatus.includes('neza') ? 'success' : 'error'}`}
              style={{ marginTop: 12, marginBottom: 0 }}
            >
              <Ico name={msgStatus.includes('neza') ? 'check-circle' : 'alert-circle'} size={16} />
              <span>{msgStatus}</span>
            </div>
          )}
        </form>
      </div>

      {/* Nearby hospitals */}
      <div className="card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
          <div className="hs-tile-icon loc">
            <Ico name="location" size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: 15, margin: 0 }}>Ibitaro biri hafi</h3>
            <p className="mu" style={{ fontSize: 12, margin: 0 }}>Shakisha ibitaro ukoresheje GPS.</p>
          </div>
        </div>

        {locStatus === 'idle' && (
          <button
            className="btn secondary"
            onClick={requestLocation}
            style={{ color: 'var(--brand-purple)' }}
          >
            <Ico name="location" size={16} /> Shakisha ibitaro hafi yanjye
          </button>
        )}

        {locStatus === 'loading' && (
          <div style={{ textAlign: 'center', padding: 20 }}>
            <div className="spinner" />
            <p className="mu">Turashakisha aho uri...</p>
          </div>
        )}

        {locStatus === 'denied' && (
          <div className="hauth-banner error" style={{ marginBottom: 0 }}>
            <Ico name="alert-circle" size={16} />
            <span>Wanze uruhushya rwo kumenya aho uri. Ushobora kubyemeza muri Settings za browser yawe.</span>
          </div>
        )}

        {locStatus === 'granted' && coords && (
          <>
            <div style={{
              background: 'var(--success-bg)',
              color: 'var(--success-text)',
              padding: 12,
              borderRadius: 12,
              fontSize: 12,
              marginBottom: 14,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontWeight: 600,
            }}>
              <Ico name="location" size={15} />
              <span><b>Aho uherereye:</b> {placeName}</span>
            </div>

            {fetchingHospitals ? (
              <div style={{ textAlign: 'center', padding: 20 }}>
                <div className="spinner" />
                <p className="mu">Turashakisha ibitaro...</p>
              </div>
            ) : searchError ? (
              <div className="hauth-banner error" style={{ marginBottom: 0 }}>
                <Ico name="alert-circle" size={16} />
                <span>{searchError}</span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {hospitals.map(h => (
                  <div key={h.id} className="hs-hospital-row">
                    <div style={{
                      width: 40, height: 40, borderRadius: 12,
                      background: 'var(--primary-light)', color: 'var(--brand-purple)',
                      display: 'grid', placeItems: 'center', flexShrink: 0,
                    }}>
                      <Ico name="health" size={20} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <b style={{ fontSize: 14, display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {h.name}
                      </b>
                      <small className="mu" style={{ fontSize: 11 }}>
                        {h.type} · {Math.round(h.distanceMeters / 100) / 10} km
                      </small>
                    </div>
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: 4,
                        fontSize: 12, color: 'white', background: 'var(--brand-purple)',
                        padding: '7px 12px', borderRadius: 10, textDecoration: 'none', fontWeight: 700,
                        flexShrink: 0,
                      }}
                    >
                      Inzira
                    </a>
                  </div>
                ))}
                {hospitals.length === 0 && (
                  <p className="mu" style={{ textAlign: 'center', padding: 16 }}>
                    Nta bitaro byabonetse.
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </>
  )

  // ============================================================
  // MAIN
  // ============================================================
  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Turashakisha...</div>

  return (
    <div style={{ paddingBottom: 40 }}>
      {/* Hero */}
      <div className="card" style={{ background: 'var(--brand-gradient)', color: 'white', border: 'none', padding: 24, marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(255,255,255,0.2)', display: 'grid', placeItems: 'center' }}>
            <Ico name="health" size={22} />
          </div>
          <div>
            <h1 style={{ color: 'white', fontSize: 22, margin: 0 }}>Serivisi zo mu Rugo</h1>
            <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, margin: 0 }}>
              Ubufasha bw'ubuzima bw'umubyeyi n'umwana, mu rugo rwawe
            </p>
          </div>
        </div>
      </div>

      {/* Top tabs */}
      <div className="chips" style={{ marginBottom: 16 }}>
        <button className={`chip ${topTab === 'services' ? 'on' : ''}`} onClick={() => { setTopTab('services'); setView({ kind: 'browse' }) }}>
          <Ico name="list" size={14} /> Serivisi
        </button>
        <button className={`chip ${topTab === 'appointments' ? 'on' : ''}`} onClick={() => setTopTab('appointments')}>
          <Ico name="calendar" size={14} /> Gusurwa Murugo ({bookings.length})
        </button>
        <button className={`chip ${topTab === 'support' ? 'on' : ''}`} onClick={() => setTopTab('support')}>
          <Ico name="chat" size={14} /> Ubufasha
        </button>
      </div>

      {topTab === 'services' && (
        <>
          {view.kind === 'browse' && renderBrowse()}
          {view.kind === 'category' && renderCategory(view.categoryId)}
          {view.kind === 'provider' && activeProvider && renderProvider(activeProvider)}
          {view.kind === 'booking' && activeBookingProvider && activeService && renderBooking(activeBookingProvider, activeService)}
        </>
      )}
      {topTab === 'appointments' && renderAppointments()}
      {topTab === 'support' && renderSupport()}
    </div>
  )
}