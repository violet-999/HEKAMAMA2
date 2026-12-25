import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Ico, Logo } from './Icons'
import ThemeToggle from './ThemeToggle'
import AdminRecipes from './AdminRecipes'

type Section =
  | 'overview' | 'users' | 'professionals' | 'bookings'
  | 'chats' | 'transport' | 'content' | 'services'
  | 'finance' | 'audit' | 'settings' | 'recipes'

type UserRow = { id: string; email: string; display_name: string; role: string; created_at: string }
type ProRow = {
  id: string; user_id: string; name: string; occupation: string; phone: string; photo_url: string
  price: number; status: string; bio: string | null; years_experience: number
  license_number: string | null; license_document_url: string | null; created_at: string
}
type BookingRow = {
  id: string; patient_name: string; patient_phone: string; patient_location: string
  service_name: string | null; subtotal_rwf: number; platform_fee_rwf: number
  provider_payout_rwf: number; status: string; admin_status: string | null
  booking_date: string; booking_time: string; created_at: string; provider_id: string
}
type ChatReqRow = {
  id: string; patient_id: string; professional_id: string; message: string | null
  status: string; created_at: string
}
type TransportRow = {
  id: string; requester_id: string | null; pickup_location: string; destination: string
  pickup_time: string | null; notes: string | null; status: string
  price_rwf: number | null; created_at: string
}
type ContentRow = {
  id: string; category_id: string | null; title_rw: string; title_en: string | null
  body_rw: string | null; body_en: string | null; media_url: string | null
  media_type: string | null; status: string; clinical_review: boolean
  created_at: string
}
type CategoryRow = {
  id: string; name_rw: string; name_en: string | null; description_rw: string | null
  icon: string; color: string; is_active: boolean; sort_order: number
}
type AnnouncementRow = { id: string; title: string; body: string; severity: string; created_at: string }
type AuditRow = {
  id: string; actor_email: string | null; action: string
  target_type: string | null; target_id: string | null; created_at: string; metadata: any
}

const ROLE_LABELS: Record<string, string> = {
  super_admin: 'Super Admin', admin: 'Admin',
  mother: 'Umubyeyi', girl: 'Umukobwa', husband: 'Umugabo',
  nurse: 'Infermiye', midwife: "Umuforomo w'inda", doctor: 'Muganga',
  community_health_worker: 'CHW', motorcycle_driver: 'Moto', moto: 'Moto',
}

const ALL_ROLES = [
  'mother', 'girl', 'husband', 'nurse', 'midwife', 'doctor',
  'community_health_worker', 'moto', 'admin',
]

const thStyle: React.CSSProperties = {
  padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 700,
  color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em',
}
const tdStyle: React.CSSProperties = { padding: '12px 16px', fontSize: 13 }

export default function AdminControlCentre({ onSignOut }: { onSignOut: () => void }) {
  const [section, setSection] = useState<Section>('overview')
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [myId, setMyId] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [stats, setStats] = useState<any>(null)
  const [users, setUsers] = useState<UserRow[]>([])
  const [pros, setPros] = useState<ProRow[]>([])
  const [bookings, setBookings] = useState<BookingRow[]>([])
  const [chatReqs, setChatReqs] = useState<ChatReqRow[]>([])
  const [transport, setTransport] = useState<TransportRow[]>([])
  const [content, setContent] = useState<ContentRow[]>([])
  const [contentFilter, setContentFilter] = useState<'published' | 'draft' | 'all'>('published')
  const [cats, setCats] = useState<CategoryRow[]>([])
  const [announcements, setAnnouncements] = useState<AnnouncementRow[]>([])
  const [audit, setAudit] = useState<AuditRow[]>([])
  const [commission, setCommission] = useState<number>(10)
  const [savingCommission, setSavingCommission] = useState(false)

  const [newContent, setNewContent] = useState({
    category_id: 'pregnancy', title_rw: '', body_rw: '',
    media_type: 'none', media_url: '', status: 'published', clinical_review: false,
  })
  const [creatingContent, setCreatingContent] = useState(false)

  const [newAnn, setNewAnn] = useState({ title: '', body: '', severity: 'info' })
  const [creatingAnn, setCreatingAnn] = useState(false)

  const [assignReqId, setAssignReqId] = useState('')
  const [assignDriverId, setAssignDriverId] = useState('')
  const [assigning, setAssigning] = useState(false)

  const loadAll = async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    setMyId(user?.id || null)

    const [s, u, pr, bk, ch, tr, ct, ca, an, au, st] = await Promise.all([
      supabase.rpc('admin_overview_stats'),
      supabase.rpc('admin_list_users'),
      supabase.from('professionals').select('*').order('created_at', { ascending: false }),
      supabase.from('bookings').select('*').order('created_at', { ascending: false }).limit(300),
      supabase.from('chat_requests').select('*').order('created_at', { ascending: false }).limit(200),
      supabase.from('transport_requests').select('*').order('created_at', { ascending: false }).limit(200),
      supabase.from('educational_content').select('*').order('created_at', { ascending: false }).limit(200),
      supabase.from('service_categories').select('*').order('sort_order'),
      supabase.from('announcements').select('*').order('created_at', { ascending: false }).limit(100),
      supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(200),
      supabase.from('platform_settings').select('commission_pct').eq('id', 'default').maybeSingle(),
    ])

    if (s.data) setStats(s.data)
    if (u.data) setUsers(u.data)
    if (pr.data) setPros(pr.data as ProRow[])
    if (bk.data) setBookings(bk.data as BookingRow[])
    if (ch.data) setChatReqs(ch.data as ChatReqRow[])
    if (tr.data) setTransport(tr.data as TransportRow[])
    if (ct.data) setContent(ct.data as ContentRow[])
    if (ca.data) setCats(ca.data as CategoryRow[])
    if (an.data) setAnnouncements(an.data as AnnouncementRow[])
    if (au.data) setAudit(au.data as AuditRow[])
    if (st.data) setCommission(st.data.commission_pct)

    setLoading(false)
  }

  useEffect(() => { loadAll() }, [])

  const approveBooking = async (id: string) => {
    const notes = prompt('Inyandiko (si itegeko):') || null
    const { error } = await supabase.rpc('admin_approve_booking', { p_booking_id: id, p_notes: notes })
    if (error) { alert(error.message); return }
    loadAll()
  }
  const rejectBooking = async (id: string) => {
    const reason = prompt('Impamvu yo kwanga:')
    if (!reason) return
    const { error } = await supabase.rpc('admin_reject_booking', { p_booking_id: id, p_reason: reason })
    if (error) { alert(error.message); return }
    loadAll()
  }
  const approvePro = async (id: string) => {
    const { error } = await supabase.from('professionals').update({ status: 'approved' }).eq('id', id)
    if (error) { alert(error.message); return }
    loadAll()
  }
  const rejectPro = async (id: string) => {
    if (!confirm('Kwanga uyu muganga?')) return
    const { error } = await supabase.from('professionals').update({ status: 'rejected' }).eq('id', id)
    if (error) { alert(error.message); return }
    loadAll()
  }
  const suspendPro = async (id: string) => {
    if (!confirm('Guhagarika uyu muganga?')) return
    const { error } = await supabase.from('professionals').update({ status: 'suspended' }).eq('id', id)
    if (error) { alert(error.message); return }
    loadAll()
  }

  const deletePro = async (id: string, name: string, proUserId: string) => {
    if (!confirm(`Gusiba professional "${name}" burundu?\n\nAya makuru azasibwa:\n- Profile ya professional\n- Serivisi zose ari gutanga\n- Aho akorera\n- Availability blocks\n- Chat requests\n- Conversations\n\nBookings ziracyakomeza (zizahagarikwa gusa).\n\nIbi ntibishobora gusubizwa!`)) return

    const { error } = await supabase.from('professionals').delete().eq('id', id)
    if (error) {
      if (error.code === '23503' || error.message.toLowerCase().includes('foreign key')) {
        alert("Iyi professional ifite bookings ziracyakoreshwa. Banza uhagarike (Suspend) aho kuyisiba.")
        return
      }
      alert(error.message)
      return
    }

    try {
      await supabase.from('user_roles')
        .update({ role: 'mother', updated_at: new Date().toISOString() })
        .eq('user_id', proUserId)
    } catch { /* non-fatal */ }

    loadAll()
  }

  const changeUserRole = async (userId: string, newRole: string) => {
    if (userId === myId && newRole !== 'super_admin' && newRole !== 'admin') {
      if (!confirm('Urahindura uruhare rwawe bwite? Ushobora kubuza konti yawe. Ukomeze?')) return
    }
    const { error } = await supabase.from('user_roles').update({ role: newRole, updated_at: new Date().toISOString() }).eq('user_id', userId)
    if (error) { alert(error.message); return }
    loadAll()
  }

  const saveCommission = async () => {
    setSavingCommission(true)
    const { error } = await supabase.from('platform_settings')
      .update({ commission_pct: commission, updated_at: new Date().toISOString() })
      .eq('id', 'default')
    setSavingCommission(false)
    if (error) alert(error.message)
    else alert('Byabitswe!')
  }

  const createContent = async () => {
    if (!newContent.title_rw.trim()) { alert('Izina rirakenewe.'); return }
    setCreatingContent(true)
    const { error } = await supabase.from('educational_content').insert({
      category_id: newContent.category_id,
      title_rw: newContent.title_rw.trim(),
      body_rw: newContent.body_rw.trim() || null,
      media_type: newContent.media_type,
      media_url: newContent.media_url.trim() || null,
      status: newContent.status,
      clinical_review: newContent.clinical_review,
      published_at: newContent.status === 'published' ? new Date().toISOString() : null,
      created_by: myId,
    })
    setCreatingContent(false)
    if (error) { alert(error.message); return }
    setNewContent({ category_id: 'pregnancy', title_rw: '', body_rw: '', media_type: 'none', media_url: '', status: 'published', clinical_review: false })
    loadAll()
  }

  const updateContentStatus = async (id: string, status: string) => {
    const { error } = await supabase.from('educational_content').update({
      status, updated_at: new Date().toISOString(),
      published_at: status === 'published' ? new Date().toISOString() : null,
    }).eq('id', id)
    if (error) { alert(error.message); return }
    loadAll()
  }

  const deleteContent = async (id: string) => {
    if (!confirm('Gusiba iyi ngingo burundu? Ibi ntibishobora gusubizwa.')) return
    const { error } = await supabase.from('educational_content').delete().eq('id', id)
    if (error) { alert(error.message); return }
    loadAll()
  }

  const createAnnouncement = async () => {
    if (!newAnn.title.trim() || !newAnn.body.trim()) { alert("Uzuza izina n'ubutumwa."); return }
    setCreatingAnn(true)
    const { error } = await supabase.from('announcements').insert({
      title: newAnn.title.trim(), body: newAnn.body.trim(),
      severity: newAnn.severity, target_roles: ['all'], created_by: myId,
    })
    setCreatingAnn(false)
    if (error) { alert(error.message); return }
    setNewAnn({ title: '', body: '', severity: 'info' })
    loadAll()
  }

  const toggleCategory = async (id: string, active: boolean) => {
    const { error } = await supabase.from('service_categories').update({ is_active: !active }).eq('id', id)
    if (error) { alert(error.message); return }
    loadAll()
  }

  const assignDriver = async () => {
    if (!assignReqId || !assignDriverId) { alert('Hitamo icyifuzo na moto.'); return }
    setAssigning(true)
    const { error } = await supabase.from('driver_assignments').insert({
      request_id: assignReqId,
      driver_id: assignDriverId,
      assigned_by: myId,
    })
    setAssigning(false)
    if (error) { alert(error.message); return }
    setAssignReqId(''); setAssignDriverId('')
    loadAll()
  }

  const q = search.toLowerCase()
  const filteredUsers = users.filter(u => !q || (u.email + ' ' + u.display_name + ' ' + u.role).toLowerCase().includes(q))
  const filteredPros = pros.filter(p => !q || (p.name + ' ' + p.occupation).toLowerCase().includes(q))
  const filteredBookings = bookings.filter(b => !q || (b.patient_name + ' ' + (b.service_name || '')).toLowerCase().includes(q))
  const pendingBookings = filteredBookings.filter(b => !b.admin_status || b.admin_status === 'pending_review')

  const drivers = users.filter(u => u.role === 'moto' || u.role === 'motorcycle_driver')
  const pendingChats = chatReqs.filter(c => c.status === 'pending')
  const pendingTransport = transport.filter(t => t.status === 'pending')

  const sidebarItems: { id: Section; label: string; icon: string; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: 'dashboard' },
    { id: 'users', label: 'Users', icon: 'users', badge: users.length },
    { id: 'professionals', label: 'Professionals', icon: 'health', badge: pros.filter(p => p.status === 'pending').length },
    { id: 'bookings', label: 'Bookings', icon: 'calendar', badge: pendingBookings.length },
    { id: 'chats', label: 'Chats', icon: 'chat', badge: pendingChats.length },
    { id: 'transport', label: 'Transport', icon: 'moto', badge: pendingTransport.length },
    { id: 'content', label: 'Content CMS', icon: 'file-text' },
    { id: 'services', label: 'Services', icon: 'list' },
    { id: 'finance', label: 'Finance', icon: 'wallet' },
    { id: 'recipes', label: 'Imirire', icon: 'salad' },
    { id: 'audit', label: 'Audit Logs', icon: 'shield' },
    { id: 'settings', label: 'Settings', icon: 'settings' },
  ]

  const currentLabel = sidebarItems.find(i => i.id === section)?.label || 'Admin'

  const navigate = (id: Section) => {
    setSection(id)
    setSidebarOpen(false)
  }

  return (
    <div className="portal-shell">
      {/* Mobile drawer overlay */}
      {sidebarOpen && (
        <div className="portal-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`portal-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="portal-sidebar-head">
          <Logo white size={34} />
          <div>
            <div style={{ fontWeight: 800, fontSize: 15 }}>HekaMama</div>
            <div style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600 }}>Control Centre</div>
          </div>
          <button
            type="button"
            className="portal-close-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Funga menu"
          >
            <Ico name="x" size={18} />
          </button>
        </div>

        <nav className="portal-nav">
          {sidebarItems.map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              className={`portal-nav-item ${section === item.id ? 'on' : ''}`}
            >
              <Ico name={item.icon} size={17} style={{ flexShrink: 0 }} />
              <span style={{ flex: 1 }}>{item.label}</span>
              {item.badge && item.badge > 0 ? (
                <span className="portal-nav-badge">{item.badge}</span>
              ) : null}
            </button>
          ))}
        </nav>

        <button type="button" onClick={onSignOut} className="portal-signout">
          <Ico name="x" size={16} /> Sign out
        </button>
      </aside>

      <div className="portal-content">
        {/* Mobile topbar */}
        <div className="portal-topbar">
          <button
            type="button"
            className="portal-icon-btn"
            onClick={() => setSidebarOpen(true)}
            aria-label="Fungura menu"
          >
            <Ico name="list" size={18} />
          </button>
          <div className="portal-topbar-title">{currentLabel}</div>
          <ThemeToggle />
          <button
            type="button"
            className="portal-icon-btn"
            onClick={loadAll}
            aria-label="Ongera usuzume"
          >
            <Ico name="refresh" size={16} />
          </button>
        </div>

        <main className="portal-main">
          {/* Desktop header */}
          <div className="portal-header-row">
            <h1 className="portal-header-title">{currentLabel}</h1>

            <div className="portal-header-actions">
              <label className="portal-search">
                <Ico name="search" size={16} color="var(--text-muted)" />
                <input
                  placeholder="Shakisha..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </label>
              <ThemeToggle />
              <button
                type="button"
                className="portal-icon-btn"
                onClick={loadAll}
                aria-label="Refresh"
              >
                <Ico name="refresh" size={16} />
              </button>
            </div>
          </div>

          {/* Mobile search */}
          <div style={{ marginBottom: 14 }}>
            <label className="portal-search" style={{ maxWidth: 'none', display: 'flex' }}>
              <Ico name="search" size={16} color="var(--text-muted)" />
              <input
                placeholder="Shakisha..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </label>
          </div>

          {loading && <p className="mu">Turashakisha...</p>}

          {/* OVERVIEW */}
          {!loading && section === 'overview' && stats && (
            <>
              <div className="portal-grid-4" style={{ marginBottom: 20 }}>
                <StatCard icon="users" label="Total users" value={stats.total_users} />
                <StatCard icon="health" label="Approved professionals" value={stats.approved_pros} sub={`${stats.pending_pros} pending`} />
                <StatCard icon="calendar" label="Total bookings" value={stats.total_bookings} sub={`${stats.pending_bookings} pending review`} />
                <StatCard icon="check-circle" label="Completed bookings" value={stats.completed_bookings} />
                <StatCard icon="wallet" label="Total revenue" value={`${Number(stats.total_revenue || 0).toLocaleString()} RWF`} />
                <StatCard icon="bar-chart" label="Platform fee" value={`${Number(stats.platform_fee || 0).toLocaleString()} RWF`} />
                <StatCard icon="chat" label="Pending chat requests" value={stats.pending_chat_reqs} sub={`${stats.active_convs} active`} />
                <StatCard icon="moto" label="Drivers" value={stats.drivers} />
              </div>

              <div className="card" style={{ padding: 20 }}>
                <h3 style={{ marginBottom: 16, fontSize: 15 }}>User breakdown</h3>
                <div className="portal-grid-3">
                  <MiniStat label="Mothers" value={stats.mothers} color="#EC4899" />
                  <MiniStat label="Girls" value={stats.girls} color="#F59E0B" />
                  <MiniStat label="Husbands" value={stats.husbands} color="#3B82F6" />
                </div>
              </div>
            </>
          )}

          {/* USERS */}
          {!loading && section === 'users' && (
            <div className="portal-table-wrap">
              <table>
                <thead>
                  <tr style={{ background: 'var(--surface-2)' }}>
                    <th style={thStyle}>Name</th>
                    <th style={thStyle}>Email</th>
                    <th style={thStyle}>Role</th>
                    <th style={thStyle}>Registered</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(u => (
                    <tr key={u.id} style={{ borderTop: '1px solid var(--border)' }}>
                      <td style={tdStyle}><b>{u.display_name}</b></td>
                      <td style={tdStyle}>{u.email}</td>
                      <td style={tdStyle}>
                        <select
                          value={u.role}
                          onChange={e => changeUserRole(u.id, e.target.value)}
                          style={{
                            margin: 0, padding: '6px 10px', fontSize: 12, fontWeight: 700,
                            borderRadius: 8, width: 'auto', background: 'var(--surface-2)',
                          }}
                        >
                          {ALL_ROLES.map(r => (
                            <option key={r} value={r}>{ROLE_LABELS[r] || r}</option>
                          ))}
                        </select>
                      </td>
                      <td style={tdStyle}>{new Date(u.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredUsers.length === 0 && <p className="mu" style={{ padding: 24, textAlign: 'center' }}>Nta bakoresha babonetse.</p>}
            </div>
          )}

          {/* PROFESSIONALS */}
          {!loading && section === 'professionals' && (
            <>
              <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
                {['pending', 'approved', 'rejected', 'suspended'].map(s => (
                  <div key={s} className="chip" style={{ cursor: 'default' }}>
                    {s} · {filteredPros.filter(p => p.status === s).length}
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {filteredPros.map(p => (
                  <div key={p.id} className="card" style={{ padding: 18, marginBottom: 0 }}>
                    <div className="row" style={{ marginBottom: 8, flexWrap: 'wrap', gap: 10 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                        <img src={p.photo_url || '/logo.png'} alt={p.name} style={{ width: 56, height: 56, borderRadius: '50%', objectFit: 'cover', background: 'var(--surface-2)' }} />
                        <div>
                          <b style={{ fontSize: 15, display: 'block' }}>{p.name}</b>
                          <span className="mu" style={{ fontSize: 12 }}>{p.occupation} · {p.years_experience || 0} yrs · {p.phone}</span>
                        </div>
                      </div>
                      <StatusPill status={p.status} />
                    </div>

                    {p.bio && <p className="mu" style={{ fontSize: 13, marginBottom: 10 }}>{p.bio}</p>}

                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 10 }}>
                      {p.license_number && (
                        <span className="mu" style={{ fontSize: 12, background: 'var(--surface-2)', padding: '4px 10px', borderRadius: 8 }}>
                          <b>License:</b> {p.license_number}
                        </span>
                      )}
                      {p.license_document_url && (
                        <span className="mu" style={{ fontSize: 12, background: 'var(--surface-2)', padding: '4px 10px', borderRadius: 8 }}>
                          <Ico name="file-text" size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                          Document: {p.license_document_url.split('/').pop()}
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {p.status !== 'approved' && (
                        <button className="btn sm" onClick={() => approvePro(p.id)} style={{ background: '#10B981', boxShadow: 'none' }}>
                          <Ico name="check" size={14} /> Emeza
                        </button>
                      )}
                      {p.status === 'pending' && (
                        <button className="btn sm secondary" onClick={() => rejectPro(p.id)} style={{ color: 'var(--danger)' }}>
                          <Ico name="x" size={14} /> Anga
                        </button>
                      )}
                      {p.status === 'approved' && (
                        <button className="btn sm secondary" onClick={() => suspendPro(p.id)} style={{ color: 'var(--warning)' }}>
                          <Ico name="pause" size={14} /> Hagarika
                        </button>
                      )}
                      <button className="btn sm secondary" onClick={() => deletePro(p.id, p.name, p.user_id)} style={{ color: 'var(--danger)' }}>
                        <Ico name="trash" size={14} /> Siba
                      </button>
                    </div>
                  </div>
                ))}
                {filteredPros.length === 0 && (
                  <div className="card" style={{ textAlign: 'center', padding: 32 }}>
                    <p className="mu">Nta baganga babonetse.</p>
                  </div>
                )}
              </div>
            </>
          )}

          {/* BOOKINGS */}
          {!loading && section === 'bookings' && (
            <>
              {pendingBookings.length > 0 && (
                <>
                  <h3 style={{ marginBottom: 12, color: '#D97706', fontSize: 15 }}>Bitegereje kwemezwa ({pendingBookings.length})</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
                    {pendingBookings.map(b => (
                      <div key={b.id} className="card" style={{ padding: 18, marginBottom: 0, borderLeft: '4px solid #F59E0B' }}>
                        <div className="row" style={{ marginBottom: 8, flexWrap: 'wrap' }}>
                          <b style={{ fontSize: 15 }}>{b.service_name || 'Serivisi'}</b>
                          <span className="mu" style={{ fontSize: 12 }}>{b.patient_name}</span>
                        </div>
                        <p className="mu" style={{ fontSize: 13, marginBottom: 8 }}>{b.patient_phone} · {b.patient_location}</p>
                        <div style={{ display: 'flex', gap: 10, fontSize: 13, marginBottom: 12, flexWrap: 'wrap' }}>
                          <span><Ico name="calendar" size={13} style={{ verticalAlign: 'middle', color: 'var(--brand-purple)' }} /> {b.booking_date}</span>
                          <span><Ico name="clock" size={13} style={{ verticalAlign: 'middle', color: 'var(--brand-purple)' }} /> {(b.booking_time || '').slice(0, 5)}</span>
                          <span><Ico name="wallet" size={13} style={{ verticalAlign: 'middle', color: 'var(--brand-purple)' }} /> {Number(b.subtotal_rwf || 0).toLocaleString()} RWF</span>
                        </div>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          <button className="btn sm" onClick={() => approveBooking(b.id)} style={{ background: '#10B981', boxShadow: 'none' }}>
                            <Ico name="check" size={14} /> Emeza & Ohereza
                          </button>
                          <button className="btn sm secondary" onClick={() => rejectBooking(b.id)} style={{ color: 'var(--danger)' }}>
                            <Ico name="x" size={14} /> Anga
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              <h3 style={{ marginBottom: 12, fontSize: 15 }}>Byose ({filteredBookings.length})</h3>
              <div className="portal-table-wrap">
                <table>
                  <thead>
                    <tr style={{ background: 'var(--surface-2)' }}>
                      <th style={thStyle}>Service</th>
                      <th style={thStyle}>Patient</th>
                      <th style={thStyle}>Date</th>
                      <th style={thStyle}>Amount</th>
                      <th style={thStyle}>Admin</th>
                      <th style={thStyle}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.slice(0, 100).map(b => (
                      <tr key={b.id} style={{ borderTop: '1px solid var(--border)' }}>
                        <td style={tdStyle}>{b.service_name || '—'}</td>
                        <td style={tdStyle}>{b.patient_name}</td>
                        <td style={tdStyle}>{b.booking_date}</td>
                        <td style={tdStyle}>{Number(b.subtotal_rwf || 0).toLocaleString()} RWF</td>
                        <td style={tdStyle}><AdminBadge status={b.admin_status || 'pending_review'} /></td>
                        <td style={tdStyle}><BookingStatusBadge status={b.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* CHATS */}
          {!loading && section === 'chats' && (
            <>
              <h3 style={{ marginBottom: 12, fontSize: 15 }}>Bitegereje kwemezwa ({pendingChats.length})</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
                {pendingChats.map(c => {
                  const pro = pros.find(p => p.id === c.professional_id)
                  const user = users.find(u => u.id === c.patient_id)
                  return (
                    <div key={c.id} className="card" style={{ padding: 16, marginBottom: 0, borderLeft: '4px solid #8B5CF6' }}>
                      <div className="row" style={{ marginBottom: 8, flexWrap: 'wrap' }}>
                        <b style={{ fontSize: 14 }}>{user?.display_name || 'Umubyeyi'}</b>
                        <span className="mu" style={{ fontSize: 11 }}>{new Date(c.created_at).toLocaleString('en-GB')}</span>
                      </div>
                      <p className="mu" style={{ fontSize: 12, marginBottom: 8 }}>→ {pro?.name || 'Umuganga'}</p>
                      {c.message && <p style={{ fontSize: 13, padding: 10, background: 'var(--surface-2)', borderRadius: 8 }}>{c.message}</p>}
                    </div>
                  )
                })}
                {pendingChats.length === 0 && <p className="mu" style={{ padding: 16 }}>Nta bisabwa bishya bya chat.</p>}
              </div>

              <h3 style={{ marginBottom: 12, fontSize: 15 }}>Byose ({chatReqs.length})</h3>
              <div className="portal-table-wrap">
                <table>
                  <thead>
                    <tr style={{ background: 'var(--surface-2)' }}>
                      <th style={thStyle}>Patient</th>
                      <th style={thStyle}>Professional</th>
                      <th style={thStyle}>Status</th>
                      <th style={thStyle}>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {chatReqs.slice(0, 60).map(c => (
                      <tr key={c.id} style={{ borderTop: '1px solid var(--border)' }}>
                        <td style={tdStyle}>{users.find(u => u.id === c.patient_id)?.display_name || c.patient_id.slice(0, 8)}</td>
                        <td style={tdStyle}>{pros.find(p => p.id === c.professional_id)?.name || c.professional_id.slice(0, 8)}</td>
                        <td style={tdStyle}><AdminBadge status={c.status} /></td>
                        <td style={tdStyle}>{new Date(c.created_at).toLocaleDateString('en-GB')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* TRANSPORT */}
          {!loading && section === 'transport' && (
            <>
              <div className="card" style={{ padding: 20, marginBottom: 20 }}>
                <h3 style={{ marginBottom: 12, fontSize: 15 }}>Shyiraho umushoferi ku cyifuzo</h3>
                <div className="portal-grid-2" style={{ marginBottom: 10 }}>
                  <div>
                    <label>Icyifuzo</label>
                    <select value={assignReqId} onChange={e => setAssignReqId(e.target.value)} style={{ margin: 0 }}>
                      <option value="">Hitamo icyifuzo...</option>
                      {pendingTransport.map(t => (
                        <option key={t.id} value={t.id}>{t.pickup_location} → {t.destination}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label>Moto driver</label>
                    <select value={assignDriverId} onChange={e => setAssignDriverId(e.target.value)} style={{ margin: 0 }}>
                      <option value="">Hitamo...</option>
                      {drivers.map(d => (
                        <option key={d.id} value={d.id}>{d.display_name} ({d.email})</option>
                      ))}
                    </select>
                  </div>
                </div>
                <button className="btn" onClick={assignDriver} disabled={assigning}>
                  <Ico name="check" size={16} /> {assigning ? 'Turashyiraho...' : 'Ohereza'}
                </button>
              </div>

              <h3 style={{ marginBottom: 12, fontSize: 15 }}>Ibikorwa byose ({transport.length})</h3>
              <div className="portal-table-wrap">
                <table>
                  <thead>
                    <tr style={{ background: 'var(--surface-2)' }}>
                      <th style={thStyle}>Pickup</th>
                      <th style={thStyle}>Destination</th>
                      <th style={thStyle}>Status</th>
                      <th style={thStyle}>Price</th>
                      <th style={thStyle}>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transport.map(t => (
                      <tr key={t.id} style={{ borderTop: '1px solid var(--border)' }}>
                        <td style={tdStyle}>{t.pickup_location}</td>
                        <td style={tdStyle}>{t.destination}</td>
                        <td style={tdStyle}><BookingStatusBadge status={t.status} /></td>
                        <td style={tdStyle}>{t.price_rwf ? `${t.price_rwf.toLocaleString()} RWF` : '—'}</td>
                        <td style={tdStyle}>{new Date(t.created_at).toLocaleDateString('en-GB')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {transport.length === 0 && <p className="mu" style={{ padding: 24, textAlign: 'center' }}>Nta bikorwa birahari.</p>}
              </div>
            </>
          )}

          {/* CONTENT CMS */}
          {!loading && section === 'content' && (
            <>
              <div className="card" style={{ padding: 20, marginBottom: 20 }}>
                <h3 style={{ marginBottom: 12, fontSize: 15 }}>Ongeraho ingingo nshya</h3>
                <div className="portal-grid-2" style={{ marginBottom: 10 }}>
                  <div>
                    <label>Icyiciro</label>
                    <select value={newContent.category_id} onChange={e => setNewContent({ ...newContent, category_id: e.target.value })} style={{ margin: 0 }}>
                      {cats.map(c => <option key={c.id} value={c.id}>{c.name_rw}</option>)}
                      <option value="general">General</option>
                    </select>
                  </div>
                  <div>
                    <label>Media</label>
                    <select value={newContent.media_type} onChange={e => setNewContent({ ...newContent, media_type: e.target.value })} style={{ margin: 0 }}>
                      <option value="none">Nta media</option>
                      <option value="image">Ifoto</option>
                      <option value="video">Video</option>
                    </select>
                  </div>
                </div>
                <label>Izina (Kinyarwanda)</label>
                <input value={newContent.title_rw} onChange={e => setNewContent({ ...newContent, title_rw: e.target.value })} placeholder="Urugero: Kunywa amazi ahagije" />
                <label>Ibisobanuro</label>
                <textarea value={newContent.body_rw} onChange={e => setNewContent({ ...newContent, body_rw: e.target.value })} rows={4} style={{ resize: 'vertical', minHeight: 90 }} />
                {newContent.media_type !== 'none' && (
                  <>
                    <label>Media URL</label>
                    <input value={newContent.media_url} onChange={e => setNewContent({ ...newContent, media_url: e.target.value })} placeholder="https://..." />
                  </>
                )}
                <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 12, flexWrap: 'wrap' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, margin: 0, cursor: 'pointer' }}>
                    <input type="checkbox" checked={newContent.clinical_review} onChange={e => setNewContent({ ...newContent, clinical_review: e.target.checked })} style={{ width: 16, height: 16, margin: 0 }} />
                    Byemejwe n'umuganga
                  </label>
                  <select value={newContent.status} onChange={e => setNewContent({ ...newContent, status: e.target.value })} style={{ margin: 0, width: 'auto' }}>
                    <option value="published">Publish</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
                <button className="btn" onClick={createContent} disabled={creatingContent}>
                  <Ico name="plus" size={16} /> {creatingContent ? 'Turashyiraho...' : 'Ongeraho'}
                </button>
              </div>

              <div className="row" style={{ marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
                <h3 style={{ margin: 0, fontSize: 15 }}>Inyigisho ({content.length})</h3>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {(['published', 'draft', 'all'] as const).map(f => {
                    const count = f === 'all' ? content.length : content.filter(c => c.status === f).length
                    return (
                      <button
                        key={f}
                        onClick={() => setContentFilter(f)}
                        className={`chip ${contentFilter === f ? 'on' : ''}`}
                        style={{ padding: '6px 12px', fontSize: 12, cursor: 'pointer' }}
                      >
                        {f === 'published' ? 'Zatangajwe' : f === 'draft' ? 'Draft' : 'Byose'} ({count})
                      </button>
                    )
                  })}
                </div>
              </div>

              {(() => {
                const filtered = contentFilter === 'all' ? content : content.filter(c => c.status === contentFilter)
                if (filtered.length === 0) {
                  return (
                    <div className="card" style={{ textAlign: 'center', padding: 32 }}>
                      <Ico name="file-text" size={36} style={{ color: 'var(--text-muted)', margin: '0 auto 12px' }} />
                      <p className="mu">
                        {contentFilter === 'published'
                          ? "Nta nyigisho zatangajwe. Kanda 'Publish' kuri draft cyangwa ongeraho nshya."
                          : contentFilter === 'draft'
                          ? 'Nta draft iriho.'
                          : 'Nta nyigisho zirandikwa. Ongeraho nshya hejuru.'}
                      </p>
                    </div>
                  )
                }
                return (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {filtered.map(c => {
                      const cat = cats.find(x => x.id === c.category_id)
                      return (
                        <div key={c.id} className="card" style={{ padding: 16, marginBottom: 0 }}>
                          <div className="row" style={{ marginBottom: 8, alignItems: 'flex-start', gap: 8, flexWrap: 'wrap' }}>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                                {cat && (
                                  <span style={{
                                    fontSize: 10, fontWeight: 700,
                                    padding: '2px 8px', borderRadius: 999,
                                    background: `${cat.color}20`, color: cat.color,
                                  }}>
                                    {cat.name_rw}
                                  </span>
                                )}
                                <AdminBadge status={c.status} />
                                {c.clinical_review && (
                                  <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--success)', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                                    <Ico name="shield-check" size={11} /> Byemejwe
                                  </span>
                                )}
                              </div>
                              <b style={{ fontSize: 14, display: 'block', marginBottom: 4 }}>{c.title_rw}</b>
                              {c.body_rw && (
                                <p className="mu" style={{ fontSize: 12, lineHeight: 1.5 }}>
                                  {c.body_rw.slice(0, 140)}{c.body_rw.length > 140 ? '...' : ''}
                                </p>
                              )}
                            </div>
                          </div>

                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            {c.status === 'published' ? (
                              <button className="btn sm secondary" onClick={() => updateContentStatus(c.id, 'draft')} style={{ fontSize: 12 }}>
                                <Ico name="pause" size={13} /> Unpublish
                              </button>
                            ) : (
                              <button className="btn sm" onClick={() => updateContentStatus(c.id, 'published')} style={{ background: '#10B981', boxShadow: 'none', fontSize: 12 }}>
                                <Ico name="check" size={13} /> Publish
                              </button>
                            )}
                            <button className="btn sm secondary" onClick={() => deleteContent(c.id)} style={{ color: 'var(--danger)', fontSize: 12 }}>
                              <Ico name="trash" size={13} /> Siba
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )
              })()}

              <div className="card" style={{ padding: 20, marginTop: 16 }}>
                <h3 style={{ marginBottom: 12, fontSize: 15 }}>Tangaza ubutumwa (Announcement)</h3>
                <label>Izina</label>
                <input value={newAnn.title} onChange={e => setNewAnn({ ...newAnn, title: e.target.value })} placeholder="Urugero: Ubutumwa bw'ubukangurambaga" />
                <label>Ubutumwa</label>
                <textarea value={newAnn.body} onChange={e => setNewAnn({ ...newAnn, body: e.target.value })} rows={3} style={{ resize: 'vertical', minHeight: 80 }} />
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 12, flexWrap: 'wrap' }}>
                  <label style={{ margin: 0 }}>Severity</label>
                  <select value={newAnn.severity} onChange={e => setNewAnn({ ...newAnn, severity: e.target.value })} style={{ margin: 0, width: 'auto' }}>
                    <option value="info">Info</option>
                    <option value="warning">Warning</option>
                    <option value="emergency">Emergency</option>
                  </select>
                </div>
                <button className="btn" onClick={createAnnouncement} disabled={creatingAnn}>
                  <Ico name="megaphone" size={16} /> {creatingAnn ? 'Turashyiraho...' : 'Tangaza'}
                </button>
              </div>

              {announcements.length > 0 && (
                <>
                  <h3 style={{ margin: '20px 0 12px', fontSize: 15 }}>Ubutumwa bwatangajwe ({announcements.length})</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {announcements.map(a => (
                      <div key={a.id} className="card" style={{ padding: 14, marginBottom: 0 }}>
                        <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
                          <b style={{ fontSize: 14 }}>{a.title}</b>
                          <AdminBadge status={a.severity} />
                        </div>
                        <p className="mu" style={{ fontSize: 12, marginTop: 4 }}>{a.body}</p>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </>
          )}

          {/* SERVICES */}
          {!loading && section === 'services' && (
            <>
              <h3 style={{ marginBottom: 12, fontSize: 15 }}>Service Categories ({cats.length})</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {cats.map(c => (
                  <div key={c.id} className="card" style={{ padding: 16, marginBottom: 0 }}>
                    <div className="row" style={{ flexWrap: 'wrap', gap: 10 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 40, height: 40, borderRadius: 10, background: c.color, color: '#fff', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                          <Ico name={c.icon} size={20} />
                        </div>
                        <div>
                          <b style={{ fontSize: 14 }}>{c.name_rw}</b>
                          <p className="mu" style={{ fontSize: 12 }}>{c.description_rw}</p>
                        </div>
                      </div>
                      <button
                        className="btn sm secondary"
                        onClick={() => toggleCategory(c.id, c.is_active)}
                        style={{ color: c.is_active ? 'var(--danger)' : 'var(--success)' }}
                      >
                        {c.is_active ? 'Hagarika' : 'Komeza'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* RECIPES */}
          {!loading && section === 'recipes' && <AdminRecipes />}

          {/* FINANCE */}
          {!loading && section === 'finance' && stats && (
            <>
              <div className="portal-grid-4" style={{ marginBottom: 20 }}>
                <StatCard icon="wallet" label="Total transaction value" value={`${Number(stats.total_revenue || 0).toLocaleString()} RWF`} />
                <StatCard icon="bar-chart" label="HekaMama commission" value={`${Number(stats.platform_fee || 0).toLocaleString()} RWF`} />
                <StatCard icon="users" label="Provider earnings" value={`${Number(stats.provider_payouts || 0).toLocaleString()} RWF`} />
                <StatCard icon="calendar" label="Completed bookings" value={stats.completed_bookings} />
              </div>

              <div className="card" style={{ padding: 20, maxWidth: 560 }}>
                <h3 style={{ marginBottom: 12, fontSize: 15 }}>Commission rate</h3>
                <label>Commission (%)</label>
                <input type="number" min={0} max={50} step={0.5} value={commission} onChange={e => setCommission(Number(e.target.value))} />
                <button className="btn" onClick={saveCommission} disabled={savingCommission}>
                  <Ico name="check-circle" size={16} /> {savingCommission ? 'Turabika...' : 'Bika'}
                </button>
              </div>

              <h3 style={{ margin: '20px 0 12px', fontSize: 15 }}>Completed payouts</h3>
              <div className="portal-table-wrap">
                <table>
                  <thead>
                    <tr style={{ background: 'var(--surface-2)' }}>
                      <th style={thStyle}>Service</th>
                      <th style={thStyle}>Patient</th>
                      <th style={thStyle}>Subtotal</th>
                      <th style={thStyle}>Commission</th>
                      <th style={thStyle}>Payout</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.filter(b => b.status === 'completed').slice(0, 50).map(b => (
                      <tr key={b.id} style={{ borderTop: '1px solid var(--border)' }}>
                        <td style={tdStyle}>{b.service_name || '—'}</td>
                        <td style={tdStyle}>{b.patient_name}</td>
                        <td style={tdStyle}>{Number(b.subtotal_rwf || 0).toLocaleString()} RWF</td>
                        <td style={tdStyle}>{Number(b.platform_fee_rwf || 0).toLocaleString()} RWF</td>
                        <td style={tdStyle}><b style={{ color: '#166534' }}>{Number(b.provider_payout_rwf || 0).toLocaleString()} RWF</b></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* AUDIT LOGS */}
          {!loading && section === 'audit' && (
            <div className="portal-table-wrap">
              <table>
                <thead>
                  <tr style={{ background: 'var(--surface-2)' }}>
                    <th style={thStyle}>When</th>
                    <th style={thStyle}>Actor</th>
                    <th style={thStyle}>Action</th>
                    <th style={thStyle}>Target</th>
                  </tr>
                </thead>
                <tbody>
                  {audit.map(a => (
                    <tr key={a.id} style={{ borderTop: '1px solid var(--border)' }}>
                      <td style={tdStyle}>{new Date(a.created_at).toLocaleString('en-GB')}</td>
                      <td style={tdStyle}>{a.actor_email || '—'}</td>
                      <td style={tdStyle}><b>{a.action}</b></td>
                      <td style={tdStyle}>{a.target_type} {a.target_id?.slice(0, 8)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {audit.length === 0 && <p className="mu" style={{ padding: 24, textAlign: 'center' }}>Nta logs zirabikwa.</p>}
            </div>
          )}

          {/* SETTINGS */}
          {!loading && section === 'settings' && (
            <>
              <div className="card" style={{ padding: 24, maxWidth: 560 }}>
                <h3 style={{ marginBottom: 16, fontSize: 15 }}>Platform commission</h3>
                <p className="mu" style={{ marginBottom: 16 }}>Komisiyo HekaMama ifata kuri buri booking yarangiye.</p>
                <label>Commission (%)</label>
                <input type="number" min={0} max={50} step={0.5} value={commission} onChange={e => setCommission(Number(e.target.value))} />
                <button className="btn" onClick={saveCommission} disabled={savingCommission}>
                  {savingCommission ? 'Turabika...' : <><Ico name="check-circle" size={16} /> Bika</>}
                </button>
              </div>

              <div className="card" style={{ padding: 24, maxWidth: 560 }}>
                <h3 style={{ marginBottom: 12, fontSize: 15 }}>Info</h3>
                <p className="mu" style={{ fontSize: 13 }}>Admin email: imheritier9@gmail.com</p>
                <p className="mu" style={{ fontSize: 13, marginTop: 8 }}>
                  Use Content CMS for articles & announcements, Services for categories, Finance for commission & payouts.
                </p>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  )
}

function StatCard({ icon, label, value, sub }: { icon: string; label: string; value: number | string; sub?: string }) {
  return (
    <div className="card" style={{ padding: 18, marginBottom: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--brand-gradient)', color: '#fff', display: 'grid', placeItems: 'center' }}>
          <Ico name={icon} size={18} />
        </div>
        <span className="mu" style={{ fontSize: 12, fontWeight: 600 }}>{label}</span>
      </div>
      <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em' }}>{value}</div>
      {sub && <div className="mu" style={{ fontSize: 11, marginTop: 4 }}>{sub}</div>}
    </div>
  )
}

function MiniStat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div style={{ textAlign: 'center', padding: 14, background: 'var(--surface-2)', borderRadius: 12 }}>
      <div style={{ fontSize: 22, fontWeight: 800, color }}>{value}</div>
      <div className="mu" style={{ fontSize: 12, marginTop: 4 }}>{label}</div>
    </div>
  )
}

function StatusPill({ status }: { status: string }) {
  const map: Record<string, { bg: string; color: string; label: string }> = {
    approved: { bg: '#DCFCE7', color: '#166534', label: 'Approved' },
    pending: { bg: '#FEF3C7', color: '#92400E', label: 'Pending' },
    rejected: { bg: '#FEE2E2', color: '#991B1B', label: 'Rejected' },
    suspended: { bg: '#FEE2E2', color: '#991B1B', label: 'Suspended' },
  }
  const m = map[status] || map.pending
  return <span style={{ padding: '4px 10px', borderRadius: 999, fontSize: 11, fontWeight: 800, background: m.bg, color: m.color }}>{m.label}</span>
}

function AdminBadge({ status }: { status: string }) {
  const map: Record<string, { bg: string; color: string; label: string }> = {
    pending_review: { bg: '#FEF3C7', color: '#92400E', label: 'Pending' },
    approved: { bg: '#DCFCE7', color: '#166534', label: 'Approved' },
    rejected: { bg: '#FEE2E2', color: '#991B1B', label: 'Rejected' },
    pending: { bg: '#FEF3C7', color: '#92400E', label: 'Pending' },
    accepted: { bg: '#DCFCE7', color: '#166534', label: 'Accepted' },
    info: { bg: '#DBEAFE', color: '#1E40AF', label: 'Info' },
    warning: { bg: '#FEF3C7', color: '#92400E', label: 'Warning' },
    emergency: { bg: '#FEE2E2', color: '#991B1B', label: 'Emergency' },
    draft: { bg: '#F1F5F9', color: '#475569', label: 'Draft' },
    published: { bg: '#DCFCE7', color: '#166534', label: 'Published' },
  }
  const m = map[status] || map.pending
  return <span style={{ padding: '3px 9px', borderRadius: 999, fontSize: 11, fontWeight: 700, background: m.bg, color: m.color }}>{m.label}</span>
}

function BookingStatusBadge({ status }: { status: string }) {
  const map: Record<string, { bg: string; color: string }> = {
    pending: { bg: '#FEF3C7', color: '#92400E' },
    accepted: { bg: '#DBEAFE', color: '#1E40AF' },
    scheduled: { bg: '#DBEAFE', color: '#1E40AF' },
    completed: { bg: '#DCFCE7', color: '#166534' },
    cancelled: { bg: '#FEE2E2', color: '#991B1B' },
    rejected: { bg: '#FEE2E2', color: '#991B1B' },
    assigned: { bg: '#DBEAFE', color: '#1E40AF' },
    in_progress: { bg: '#DBEAFE', color: '#1E40AF' },
  }
  const m = map[status] || map.pending
  return <span style={{ padding: '3px 9px', borderRadius: 999, fontSize: 11, fontWeight: 700, background: m.bg, color: m.color, textTransform: 'capitalize' }}>{status}</span>
}