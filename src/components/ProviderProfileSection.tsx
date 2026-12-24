import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Ico } from './Icons'

type Props = { userId: string }

type Category = { id: string; name_rw: string; icon: string; color: string }

const PROVINCES = ['Kigali', 'Amajyepfo', 'Amajyaruguru', 'Iburasirazuba', 'Iburengerazuba']
const DAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const DAY_RW: Record<string, string> = {
  Mon: 'Kuwa mbere', Tue: 'Kuwa kabiri', Wed: 'Kuwa gatatu', Thu: 'Kuwa kane',
  Fri: 'Kuwa gatanu', Sat: 'Kuwa gatandatu', Sun: 'Ku cyumweru',
}
const LANGS = ['Ikinyarwanda', 'English', 'Français', 'Kiswahili']

export default function ProviderProfileSection({ userId }: Props) {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')
  const [expanded, setExpanded] = useState<string>('basic')

  const [proId, setProId] = useState<string | null>(null)
  const [proStatus, setProStatus] = useState<string>('pending')

  // Basic info
  const [bio, setBio] = useState('')
  const [years, setYears] = useState(0)
  const [languages, setLanguages] = useState<string[]>(['Ikinyarwanda'])
  const [licenseNumber, setLicenseNumber] = useState('')
  const [licenseUrl, setLicenseUrl] = useState<string | null>(null)

  // Availability
  const [availStart, setAvailStart] = useState('08:00')
  const [availEnd, setAvailEnd] = useState('18:00')
  const [availDays, setAvailDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri'])

  // Coverage
  const [coverage, setCoverage] = useState<{ id?: string; province: string; district: string; sector: string }[]>([])
  const [newLoc, setNewLoc] = useState({ province: 'Kigali', district: '', sector: '' })

  // Services
  const [categories, setCategories] = useState<Category[]>([])
  const [services, setServices] = useState<any[]>([])
  const [newSvc, setNewSvc] = useState({ category_id: 'pregnancy', name: '', description: '', duration: '30', price: '', items: '' })
  const [addingSvc, setAddingSvc] = useState(false)

  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  // ============================================================
  // LOAD
  // ============================================================
  useEffect(() => {
    (async () => {
      const { data: pro } = await supabase
        .from('professionals')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle()

      if (pro) {
        setProId(pro.id)
        setProStatus(pro.status)
        setBio(pro.bio || '')
        setYears(pro.years_experience || 0)
        setLanguages(pro.languages || ['Ikinyarwanda'])
        setLicenseNumber(pro.license_number || '')
        setLicenseUrl(pro.license_document_url || null)
        setAvailStart((pro.availability_start || '08:00').slice(0, 5))
        setAvailEnd((pro.availability_end || '18:00').slice(0, 5))
        setAvailDays(pro.availability_days || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'])

        const [cats, svcs, locs] = await Promise.all([
          supabase.from('service_categories').select('id,name_rw,icon,color').eq('is_active', true).order('sort_order'),
          supabase.from('services').select('*').eq('provider_id', pro.id).order('created_at'),
          supabase.from('provider_locations').select('*').eq('provider_id', pro.id),
        ])
        if (cats.data) setCategories(cats.data)
        if (svcs.data) setServices(svcs.data)
        if (locs.data) setCoverage(locs.data.map((l: any) => ({ id: l.id, province: l.province, district: l.district, sector: l.sector || '' })))
      }

      setLoading(false)
    })()
  }, [userId])

  // ============================================================
  // SAVE BASIC
  // ============================================================
  const saveBasic = async () => {
    if (!proId) return
    setSaving(true); setMsg(''); setError('')
    const { error } = await supabase.from('professionals').update({
      bio: bio.trim() || null,
      years_experience: Number(years) || 0,
      languages,
      license_number: licenseNumber.trim() || null,
      availability_start: availStart,
      availability_end: availEnd,
      availability_days: availDays,
    }).eq('id', proId)

    setSaving(false)
    if (error) setError(error.message)
    else setMsg('Amakuru yabitswe!')
  }

  // ============================================================
  // LICENSE UPLOAD
  // ============================================================
  const uploadLicense = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !proId) return

    setUploading(true); setError('')
    try {
      const ext = file.name.split('.').pop()
      const path = `${userId}/license-${Date.now()}.${ext}`

      const { error: upErr } = await supabase.storage.from('licenses').upload(path, file, { upsert: true })
      if (upErr) throw upErr

      const { data: signed } = await supabase.storage.from('licenses').createSignedUrl(path, 60 * 60 * 24 * 365)

      await supabase.from('professionals').update({ license_document_url: path }).eq('id', proId)
      setLicenseUrl(path)
      setMsg('Inyandiko yoherejwe. Utegereje kwemezwa n\'umuyobozi.')
      setTimeout(() => setMsg(''), 4000)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setUploading(false)
    }
  }

  // ============================================================
  // COVERAGE
  // ============================================================
  const addLocation = async () => {
    if (!proId || !newLoc.district.trim()) return
    const { data, error } = await supabase.from('provider_locations').insert({
      provider_id: proId,
      province: newLoc.province,
      district: newLoc.district.trim(),
      sector: newLoc.sector.trim() || null,
    }).select().single()

    if (error) { setError(error.message); return }
    setCoverage(prev => [...prev, { id: data.id, province: data.province, district: data.district, sector: data.sector || '' }])
    setNewLoc({ ...newLoc, district: '', sector: '' })
  }

  const removeLocation = async (id?: string) => {
    if (!id) return
    await supabase.from('provider_locations').delete().eq('id', id)
    setCoverage(prev => prev.filter(l => l.id !== id))
  }

  // ============================================================
  // SERVICES
  // ============================================================
  const addService = async () => {
    if (!proId) return
    if (proStatus !== 'approved') {
      setError('Ugomba kwemezwa mbere yo kongeraho serivisi.')
      return
    }
    if (!newSvc.name.trim() || !newSvc.price) {
      setError('Uzuza izina n\'igiciro.')
      return
    }
    setAddingSvc(true); setError('')

    const items = newSvc.items.split('\n').map(s => s.trim()).filter(Boolean)
    const { data, error } = await supabase.from('services').insert({
      provider_id: proId,
      category_id: newSvc.category_id,
      name: newSvc.name.trim(),
      description: newSvc.description.trim() || null,
      included_items: items,
      duration_minutes: Number(newSvc.duration) || null,
      price_rwf: Number(newSvc.price),
    }).select().single()

    setAddingSvc(false)
    if (error) { setError(error.message); return }
    setServices(prev => [...prev, data])
    setNewSvc({ category_id: 'pregnancy', name: '', description: '', duration: '30', price: '', items: '' })
  }

  const toggleService = async (id: string, current: boolean) => {
    await supabase.from('services').update({ is_active: !current }).eq('id', id)
    setServices(prev => prev.map(s => s.id === id ? { ...s, is_active: !current } : s))
  }

  const deleteService = async (id: string) => {
    if (!confirm('Gusiba iyi serivisi?')) return
    const { error } = await supabase.from('services').delete().eq('id', id)
    if (error) {
      if (error.message.includes('foreign key')) {
        alert('Iyi serivisi ifite bookings. Irashobora guhagarikwa gusa (deactivate).')
        return
      }
      setError(error.message)
      return
    }
    setServices(prev => prev.filter(s => s.id !== id))
  }

  // ============================================================
  // RENDER
  // ============================================================
  if (loading) return <div className="card">Turashakisha...</div>
  if (!proId) return <div className="card"><p className="mu">Nta professional profile ibonetse.</p></div>

  const SectionHeader = ({ id, title, icon }: { id: string; title: string; icon: string }) => (
    <button
      onClick={() => setExpanded(expanded === id ? '' : id)}
      style={{
        width: '100%', background: 'transparent', border: 0, padding: '12px 0',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        cursor: 'pointer', borderBottom: '1px solid var(--border)',
      }}
    >
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontWeight: 700, fontSize: 14, color: 'var(--text-dark)' }}>
        <Ico name={icon} size={18} style={{ color: 'var(--brand-purple)' }} /> {title}
      </span>
      <Ico name={expanded === id ? 'minus' : 'plus'} size={18} />
    </button>
  )

  return (
    <div className="card" style={{ padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <div style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--brand-gradient)', color: 'white', display: 'grid', placeItems: 'center' }}>
          <Ico name="user" size={20} />
        </div>
        <div>
          <h3 style={{ margin: 0, fontSize: 16 }}>Professional Profile</h3>
          <p className="mu" style={{ margin: 0, fontSize: 12 }}>
            Status: <b style={{ color: proStatus === 'approved' ? 'var(--success)' : 'var(--warning)' }}>
              {proStatus === 'approved' ? 'Yemejwe' : 'Itegereje kwemezwa'}
            </b>
          </p>
        </div>
      </div>

      {msg && (
        <div className="hauth-banner success" style={{ marginBottom: 12 }}>
          <Ico name="check-circle" size={16} />
          <span>{msg}</span>
        </div>
      )}
      {error && (
        <div className="hauth-banner error" style={{ marginBottom: 12 }}>
          <Ico name="alert-circle" size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* BASIC INFO */}
      <SectionHeader id="basic" title="Amakuru y'ibanze" icon="user" />
      {expanded === 'basic' && (
        <div style={{ paddingTop: 16 }}>
          <label>Inyandiko igufasha (Bio)</label>
          <textarea
            value={bio}
            onChange={e => setBio(e.target.value)}
            placeholder="Vuga kuri wowe, uburambe bwawe, uko ukorana n'ababyeyi..."
            rows={3}
            style={{ resize: 'vertical', minHeight: 80 }}
          />

          <label>Imyaka y'uburambe</label>
          <input
            type="number"
            min={0}
            max={60}
            value={years}
            onChange={e => setYears(Number(e.target.value))}
          />

          <label>Indimi uvuga</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            {LANGS.map(l => (
              <button
                key={l}
                type="button"
                onClick={() => setLanguages(prev => prev.includes(l) ? prev.filter(x => x !== l) : [...prev, l])}
                className={`chip ${languages.includes(l) ? 'on' : ''}`}
              >
                {languages.includes(l) && <Ico name="check" size={12} />}
                {l}
              </button>
            ))}
          </div>

          <label>Nomero ya license</label>
          <input
            value={licenseNumber}
            onChange={e => setLicenseNumber(e.target.value)}
            placeholder="e.g. RNC-12345"
          />

          <label>Inyandiko ya license (document)</label>
          <input
            ref={fileRef}
            type="file"
            accept="image/*,application/pdf"
            onChange={uploadLicense}
            style={{ display: 'none' }}
          />
          <button
            type="button"
            className="btn secondary"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            style={{ marginBottom: 8 }}
          >
            <Ico name="mail" size={16} />
            {uploading ? 'Kohereza...' : (licenseUrl ? 'Hindura inyandiko' : 'Ohereza inyandiko')}
          </button>
          {licenseUrl && (
            <p className="mu" style={{ fontSize: 12, marginBottom: 12 }}>
              <Ico name="check-circle" size={12} style={{ color: 'var(--success)', verticalAlign: 'middle' }} /> Inyandiko yoherejwe
            </p>
          )}
        </div>
      )}

      {/* AVAILABILITY */}
      <SectionHeader id="avail" title="Igihe uboneka" icon="clock" />
      {expanded === 'avail' && (
        <div style={{ paddingTop: 16 }}>
          <label>Iminsi ukorera</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            {DAY_SHORT.map(d => (
              <button
                key={d}
                type="button"
                onClick={() => setAvailDays(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d])}
                className={`chip ${availDays.includes(d) ? 'on' : ''}`}
              >
                {DAY_RW[d]}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div>
              <label>Gutangira</label>
              <input type="time" value={availStart} onChange={e => setAvailStart(e.target.value)} style={{ margin: 0 }} />
            </div>
            <div>
              <label>Kurangira</label>
              <input type="time" value={availEnd} onChange={e => setAvailEnd(e.target.value)} style={{ margin: 0 }} />
            </div>
          </div>
        </div>
      )}

      {/* COVERAGE */}
      <SectionHeader id="coverage" title="Aho ukorera" icon="location" />
      {expanded === 'coverage' && (
        <div style={{ paddingTop: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
            {coverage.map(l => (
              <div key={l.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 10, background: 'var(--surface-2)', borderRadius: 8 }}>
                <Ico name="location" size={16} style={{ color: 'var(--brand-purple)' }} />
                <span style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>
                  {l.province}, {l.district}{l.sector ? `, ${l.sector}` : ''}
                </span>
                <button
                  type="button"
                  onClick={() => removeLocation(l.id)}
                  style={{ background: 'transparent', border: 0, color: 'var(--danger)', cursor: 'pointer', padding: 4 }}
                >
                  <Ico name="x" size={16} />
                </button>
              </div>
            ))}
            {coverage.length === 0 && (
              <p className="mu" style={{ fontSize: 13, textAlign: 'center', padding: 16 }}>
                Nta hantu uranditse. Ongeraho aho ukorera.
              </p>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
            <select value={newLoc.province} onChange={e => setNewLoc({ ...newLoc, province: e.target.value })} style={{ margin: 0 }}>
              {PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            <input value={newLoc.district} onChange={e => setNewLoc({ ...newLoc, district: e.target.value })} placeholder="Akarere" style={{ margin: 0 }} />
          </div>
          <input value={newLoc.sector} onChange={e => setNewLoc({ ...newLoc, sector: e.target.value })} placeholder="Umurenge (si itegeko)" style={{ marginBottom: 8 }} />
          <button type="button" className="btn secondary" onClick={addLocation}>
            <Ico name="plus" size={16} /> Ongeraho
          </button>
        </div>
      )}

      {/* SERVICES */}
      <SectionHeader id="services" title={`Serivisi utanga (${services.length})`} icon="list" />
      {expanded === 'services' && (
        <div style={{ paddingTop: 16 }}>
          {services.length === 0 && (
            <p className="mu" style={{ fontSize: 13, marginBottom: 16 }}>
              Nta serivisi uratanga. Ongeraho serivisi ya mbere.
            </p>
          )}

          {services.map(s => (
            <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, background: s.is_active ? 'var(--surface-2)' : 'var(--danger-bg)', borderRadius: 10, marginBottom: 8 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <b style={{ fontSize: 14, display: 'block' }}>{s.name}</b>
                <small className="mu" style={{ fontSize: 12 }}>{s.price_rwf.toLocaleString()} RWF · {s.duration_minutes || '-'} min</small>
              </div>
              <button
                type="button"
                onClick={() => toggleService(s.id, s.is_active)}
                style={{ background: 'transparent', border: '1px solid var(--border)', borderRadius: 6, padding: 6, cursor: 'pointer' }}
                title={s.is_active ? 'Hagarika' : 'Komeza'}
              >
                <Ico name={s.is_active ? 'pause' : 'play'} size={14} />
              </button>
              <button
                type="button"
                onClick={() => deleteService(s.id)}
                style={{ background: 'transparent', border: '1px solid var(--border)', borderRadius: 6, padding: 6, cursor: 'pointer', color: 'var(--danger)' }}
              >
                <Ico name="trash" size={14} />
              </button>
            </div>
          ))}

          {proStatus === 'approved' ? (
            <div style={{ marginTop: 16, padding: 16, background: 'var(--surface-2)', borderRadius: 12 }}>
              <h4 style={{ marginBottom: 12, fontSize: 14 }}>Ongeraho serivisi nshya</h4>

              <label>Icyiciro</label>
              <select value={newSvc.category_id} onChange={e => setNewSvc({ ...newSvc, category_id: e.target.value })}>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name_rw}</option>)}
              </select>

              <label>Izina rya serivisi</label>
              <input value={newSvc.name} onChange={e => setNewSvc({ ...newSvc, name: e.target.value })} placeholder="Isura yo mu rugo ku mugore utwite" />

              <label>Ibisobanuro</label>
              <textarea value={newSvc.description} onChange={e => setNewSvc({ ...newSvc, description: e.target.value })} rows={2} style={{ minHeight: 60, resize: 'vertical' }} />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div>
                  <label>Igihe (min)</label>
                  <input type="number" value={newSvc.duration} onChange={e => setNewSvc({ ...newSvc, duration: e.target.value })} style={{ margin: 0 }} />
                </div>
                <div>
                  <label>Igiciro (RWF)</label>
                  <input type="number" value={newSvc.price} onChange={e => setNewSvc({ ...newSvc, price: e.target.value })} style={{ margin: 0 }} />
                </div>
              </div>

              <label>Ibirimo (umurongo umwe kuri kimwe)</label>
              <textarea
                value={newSvc.items}
                onChange={e => setNewSvc({ ...newSvc, items: e.target.value })}
                rows={3}
                placeholder="Kubara umuvuduko w'amaraso&#10;Kuganira ku mirire&#10;Gupima ibiro"
                style={{ minHeight: 80, resize: 'vertical' }}
              />

              <button type="button" className="btn" onClick={addService} disabled={addingSvc}>
                <Ico name="plus" size={16} /> {addingSvc ? 'Turashyiraho...' : 'Ongeraho serivisi'}
              </button>
            </div>
          ) : (
            <div style={{ marginTop: 16, padding: 16, background: 'var(--warning-bg)', borderRadius: 12, fontSize: 13, color: 'var(--warning-text)' }}>
              <Ico name="alert-triangle" size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              Ugomba kwemezwa n'umuyobozi mbere yo kongeraho serivisi.
            </div>
          )}
        </div>
      )}

      <button
        className="btn"
        onClick={saveBasic}
        disabled={saving}
        style={{ marginTop: 20 }}
      >
        {saving ? 'Turabika...' : <><Ico name="check-circle" size={16} /> Bika amakuru</>}
      </button>
    </div>
  )
}