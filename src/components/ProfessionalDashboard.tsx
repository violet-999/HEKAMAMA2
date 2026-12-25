import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Ico } from './Icons'
import ThemeToggle from './ThemeToggle'
import ProviderProfileSection from './ProviderProfileSection'

type Booking = {
  id: string; patient_name: string; patient_phone: string; patient_location: string
  service_name: string | null; subtotal_rwf: number; provider_payout_rwf: number
  status: string; booking_date: string; booking_time: string; notes: string | null
  created_at: string; admin_status: string | null
}
type AvailabilityBlock = { id: string; block_date: string; reason: string | null }
type ChatRequest = { id: string; patient_id: string; message: string | null; status: string; created_at: string }
type Conversation = {
  id: string; chat_request_id: string | null; patient_id: string
  professional_id: string; professional_user_id: string; status: string; created_at: string
}
type Message = { id: string; sender_id: string; content: string; created_at: string; read_at: string | null }

type Section = 'overview' | 'bookings' | 'chats' | 'availability' | 'profile'

export default function ProfessionalDashboard({ onSignOut }: { onSignOut: () => void }) {
  const [section, setSection] = useState<Section>('overview')
  const [loading, setLoading] = useState(true)
  const [pro, setPro] = useState<any>(null)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [blocks, setBlocks] = useState<AvailabilityBlock[]>([])
  const [chatReqs, setChatReqs] = useState<ChatRequest[]>([])
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [patientNames, setPatientNames] = useState<Record<string, string>>({})
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [activeConv, setActiveConv] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [msgInput, setMsgInput] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  const [blockDate, setBlockDate] = useState('')
  const [blockReason, setBlockReason] = useState('')

  const loadAll = async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setLoading(false); return }

    const { data: proData } = await supabase.from('professionals').select('*').eq('user_id', user.id).maybeSingle()
    if (!proData) { setLoading(false); return }
    setPro(proData)

    const [bkRes, blockRes, chatRes, convRes] = await Promise.all([
      supabase.from('bookings').select('*').eq('provider_id', proData.id)
        .eq('admin_status', 'approved').order('booking_date', { ascending: true }),
      supabase.from('professional_availability_blocks').select('*').eq('provider_id', proData.id).order('block_date'),
      supabase.from('chat_requests').select('id, patient_id, message, status, created_at')
        .eq('professional_id', proData.id).eq('status', 'pending').order('created_at', { ascending: false }),
      supabase.from('conversations').select('*').eq('professional_user_id', user.id).eq('status', 'active').order('created_at', { ascending: false }),
    ])

    if (bkRes.data) setBookings(bkRes.data as Booking[])
    if (blockRes.data) setBlocks(blockRes.data as AvailabilityBlock[])
    if (chatRes.data) setChatReqs(chatRes.data as ChatRequest[])

    if (convRes.data) {
      const list = convRes.data as Conversation[]
      setConversations(list)

      const pids = Array.from(new Set(list.map(c => c.patient_id).filter(Boolean)))
      if (pids.length > 0) {
        try {
          const { data: profiles } = await supabase.from('profiles').select('id, display_name').in('id', pids)
          if (profiles) {
            const map: Record<string, string> = {}
            profiles.forEach((p: any) => { if (p.display_name) map[p.id] = p.display_name })
            setPatientNames(map)
          }
        } catch { /* ignore */ }
      }
    }

    setLoading(false)
  }

  useEffect(() => { loadAll() }, [])

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [messages])

  useEffect(() => {
    if (!activeConv) return
    const sub = supabase.channel(`proconv:${activeConv.id}`)
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'conversation_messages', filter: `conversation_id=eq.${activeConv.id}` },
        (payload) => {
          const m = payload.new as Message
          setMessages(prev => prev.find(x => x.id === m.id) ? prev : [...prev, m])
        }
      ).subscribe()
    return () => { supabase.removeChannel(sub) }
  }, [activeConv])

  const acceptBooking = async (id: string) => {
    const { error } = await supabase.from('bookings').update({ status: 'accepted' }).eq('id', id)
    if (error) { alert(error.message); return }
    loadAll()
  }
  const rejectBooking = async (id: string) => {
    if (!confirm('Kwanga iyi booking?')) return
    const { error } = await supabase.from('bookings').update({ status: 'rejected' }).eq('id', id)
    if (error) { alert(error.message); return }
    loadAll()
  }
  const completeBooking = async (id: string) => {
    const { error } = await supabase.rpc('pro_complete_booking', { p_booking_id: id })
    if (error) { alert(error.message); return }
    loadAll()
  }

  const addBlock = async () => {
    if (!pro?.id || !blockDate) return
    const { error } = await supabase.from('professional_availability_blocks').insert({
      provider_id: pro.id, block_date: blockDate, reason: blockReason || null,
    })
    if (error) { alert(error.message); return }
    setBlockDate(''); setBlockReason('')
    loadAll()
  }
  const removeBlock = async (id: string) => {
    await supabase.from('professional_availability_blocks').delete().eq('id', id)
    loadAll()
  }

  const acceptChat = async (reqId: string) => {
    const { data: convId, error } = await supabase.rpc('accept_chat_request', { p_request_id: reqId })
    if (error) { alert(error.message); return }
    await loadAll()
    if (convId) {
      const { data: conv } = await supabase.from('conversations').select('*').eq('id', convId).maybeSingle()
      if (conv) await openConversation(conv as Conversation)
    }
  }
  const rejectChat = async (reqId: string) => {
    const { error } = await supabase.rpc('reject_chat_request', { p_request_id: reqId })
    if (error) { alert(error.message); return }
    loadAll()
  }

  const openConversation = async (c: Conversation) => {
    setActiveConv(c)
    setMsgInput('')
    const { data } = await supabase
      .from('conversation_messages')
      .select('*')
      .eq('conversation_id', c.id)
      .order('created_at')
    setMessages((data || []) as Message[])
  }

  const closeConversation = () => {
    setActiveConv(null)
    setMessages([])
    loadAll()
  }

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeConv || !msgInput.trim()) return
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const content = msgInput.trim()
    setMsgInput('')
    const { error } = await supabase.from('conversation_messages').insert({
      conversation_id: activeConv.id,
      sender_id: user.id,
      content,
    })
    if (error) alert(error.message)
  }

  const assigned = bookings.filter(b => b.status === 'accepted' || b.status === 'scheduled')
  const completed = bookings.filter(b => b.status === 'completed')
  const pendingInbox = bookings.filter(b => b.status === 'pending')

  const earnings = completed.reduce((s, b) => s + (b.provider_payout_rwf || 0), 0)
  const pendingEarnings = assigned.reduce((s, b) => s + (b.provider_payout_rwf || 0), 0)

  const sidebarItems: { id: Section; label: string; icon: string; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: 'dashboard' },
    { id: 'bookings', label: 'Bookings', icon: 'calendar', badge: pendingInbox.length },
    { id: 'chats', label: 'Chats', icon: 'chat', badge: chatReqs.length + conversations.length },
    { id: 'availability', label: 'Availability', icon: 'clock' },
    { id: 'profile', label: 'Profile', icon: 'user' },
  ]

  if (loading) {
    return (
      <div style={{ display: 'grid', placeItems: 'center', minHeight: '100dvh', background: 'var(--bg-main)' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="spinner" />
          <p className="mu">Turashakisha...</p>
        </div>
      </div>
    )
  }

  if (!pro) {
    return (
      <div style={{ display: 'grid', placeItems: 'center', minHeight: '100dvh', background: 'var(--bg-main)', padding: 24 }}>
        <div style={{ textAlign: 'center', maxWidth: 400 }}>
          <Ico name="alert-circle" size={48} style={{ color: 'var(--warning)', margin: '0 auto 12px' }} />
          <h2 style={{ fontSize: 18, marginBottom: 8 }}>Professional profile ntibonetse</h2>
          <p className="mu" style={{ marginBottom: 16 }}>
            Konti yawe ntiyanditswe nka professional. Vugana n'umuyobozi.
          </p>
          <button className="btn secondary" onClick={onSignOut} style={{ width: 'auto', margin: '0 auto' }}>
            Sign out
          </button>
        </div>
      </div>
    )
  }

  const currentLabel = sidebarItems.find(i => i.id === section)?.label || 'Professional'
  const navigate = (id: Section) => {
    setActiveConv(null)
    setMessages([])
    setSection(id)
    setSidebarOpen(false)
  }

  return (
    <div className="portal-shell pro-shell">
      {sidebarOpen && (
        <div className="portal-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`portal-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="portal-sidebar-head">
          <img
            src={pro.photo_url || '/logo.png'}
            alt=""
            style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover', background: 'var(--surface-2)', flexShrink: 0 }}
          />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{pro.name}</div>
            <div style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600 }}>{pro.occupation}</div>
          </div>
          <button type="button" className="portal-close-btn" onClick={() => setSidebarOpen(false)} aria-label="Funga menu">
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
              <Ico name={item.icon} size={18} style={{ flexShrink: 0 }} />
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
        {/* Mobile topbar — no hamburger for pro (bottom nav handles navigation) */}
        <div className="portal-topbar">
          <div className="portal-topbar-title">{currentLabel}</div>
          <ThemeToggle />
          <button type="button" className="portal-icon-btn" onClick={loadAll} aria-label="Refresh">
            <Ico name="refresh" size={16} />
          </button>
        </div>

        <main className="portal-main">
          {/* Desktop header */}
          <div className="portal-header-row">
            <h1 className="portal-header-title">{currentLabel}</h1>
            <div className="portal-header-actions">
              <ThemeToggle />
              <button type="button" className="portal-icon-btn" onClick={loadAll} aria-label="Refresh">
                <Ico name="refresh" size={16} />
              </button>
            </div>
          </div>

          {/* OVERVIEW */}
          {section === 'overview' && (
            <div className="portal-grid-4">
              <StatCard icon="calendar" label="Pending" value={pendingInbox.length} />
              <StatCard icon="check-circle" label="Accepted" value={assigned.length} />
              <StatCard icon="check" label="Completed" value={completed.length} />
              <StatCard icon="wallet" label="Earnings" value={`${earnings.toLocaleString()} RWF`} />
              <StatCard icon="clock" label="Pending payout" value={`${pendingEarnings.toLocaleString()} RWF`} />
              <StatCard icon="chat" label="Chats" value={chatReqs.length + conversations.length} />
            </div>
          )}

          {/* BOOKINGS */}
          {section === 'bookings' && (
            <>
              {pendingInbox.length > 0 && (
                <>
                  <h3 style={{ marginBottom: 12, color: '#D97706', fontSize: 15 }}>Bishya ({pendingInbox.length})</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
                    {pendingInbox.map(b => (
                      <div key={b.id} className="card" style={{ padding: 16, marginBottom: 0, borderLeft: '4px solid #F59E0B' }}>
                        <b style={{ fontSize: 15 }}>{b.service_name}</b>
                        <p className="mu" style={{ fontSize: 13, margin: '6px 0' }}>{b.patient_name} · {b.patient_phone}</p>
                        <p className="mu" style={{ fontSize: 13, margin: '6px 0' }}>{b.patient_location}</p>
                        <div style={{ display: 'flex', gap: 10, fontSize: 13, marginBottom: 12, flexWrap: 'wrap' }}>
                          <span><Ico name="calendar" size={13} style={{ verticalAlign: 'middle' }} /> {b.booking_date}</span>
                          <span><Ico name="clock" size={13} style={{ verticalAlign: 'middle' }} /> {(b.booking_time || '').slice(0, 5)}</span>
                        </div>
                        {b.notes && <p className="mu" style={{ fontSize: 12, marginBottom: 10, padding: 10, background: 'var(--surface-2)', borderRadius: 8 }}>{b.notes}</p>}
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          <button className="btn sm" onClick={() => acceptBooking(b.id)} style={{ background: '#10B981', boxShadow: 'none' }}>
                            <Ico name="check" size={14} /> Emeza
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

              <h3 style={{ marginBottom: 12, fontSize: 15 }}>Byemejwe ({assigned.length})</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
                {assigned.map(b => (
                  <div key={b.id} className="card" style={{ padding: 16, marginBottom: 0, borderLeft: '4px solid #3B82F6' }}>
                    <b style={{ fontSize: 15 }}>{b.service_name}</b>
                    <p className="mu" style={{ fontSize: 13, margin: '6px 0' }}>{b.patient_name} · {b.patient_phone}</p>
                    <p className="mu" style={{ fontSize: 13, margin: '6px 0' }}>{b.patient_location}</p>
                    <div style={{ display: 'flex', gap: 10, fontSize: 13, marginBottom: 12, flexWrap: 'wrap' }}>
                      <span>{b.booking_date}</span>
                      <span>{(b.booking_time || '').slice(0, 5)}</span>
                      <span style={{ color: '#166534', fontWeight: 700 }}>{Number(b.provider_payout_rwf || 0).toLocaleString()} RWF</span>
                    </div>
                    <button className="btn sm" onClick={() => completeBooking(b.id)} style={{ background: '#10B981', boxShadow: 'none' }}>
                      <Ico name="check-circle" size={14} /> Rangiza
                    </button>
                  </div>
                ))}
                {assigned.length === 0 && <p className="mu" style={{ padding: 24, textAlign: 'center' }}>Nta booking byemejwe.</p>}
              </div>

              <h3 style={{ marginBottom: 12, fontSize: 15 }}>Byarangiye ({completed.length})</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {completed.slice(0, 20).map(b => (
                  <div key={b.id} className="card" style={{ padding: 14, marginBottom: 0, opacity: 0.85 }}>
                    <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
                      <div>
                        <b style={{ fontSize: 14 }}>{b.service_name}</b>
                        <p className="mu" style={{ fontSize: 12 }}>{b.patient_name} · {b.booking_date}</p>
                      </div>
                      <span style={{ color: '#166534', fontWeight: 700, fontSize: 13 }}>+{Number(b.provider_payout_rwf || 0).toLocaleString()} RWF</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* CHATS */}
          {section === 'chats' && (
            <>
              {activeConv ? (
                <div className="portal-chat-overlay">
                  <div className="portal-chat-header">
                    <button type="button" className="portal-chat-back" onClick={closeConversation} aria-label="Subira">
                      <Ico name="arrow-left" size={20} />
                    </button>
                    <div className="portal-chat-avatar">
                      <Ico name="user" size={18} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <b style={{ fontSize: 14, display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {patientNames[activeConv.patient_id] || 'Umubyeyi'}
                      </b>
                      <p className="mu" style={{ fontSize: 11, margin: 0 }}>Umubyeyi</p>
                    </div>
                    <button type="button" className="portal-icon-btn" onClick={() => openConversation(activeConv)} aria-label="Refresh">
                      <Ico name="refresh" size={14} />
                    </button>
                  </div>

                  <div ref={scrollRef} className="portal-chat-scroll">
                    {messages.length === 0 && (
                      <p className="mu" style={{ textAlign: 'center', padding: 24 }}>
                        Nta butumwa. Tangira ikiganiro.
                      </p>
                    )}
                    {messages.map(m => {
                      const isMe = m.sender_id === pro?.user_id
                      return (
                        <div key={m.id} className={`msg-wrapper ${isMe ? 'user' : 'assistant'}`}>
                          <div className="msg-bubble">
                            {m.content}
                            <div style={{ fontSize: 9, opacity: 0.65, marginTop: 4 }}>
                              {new Date(m.created_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  <form onSubmit={sendMessage} className="portal-chat-form">
                    <input
                      value={msgInput}
                      onChange={e => setMsgInput(e.target.value)}
                      placeholder="Andika ubutumwa..."
                      autoComplete="off"
                    />
                    <button type="submit" className="portal-chat-send" aria-label="Ohereza">
                      <Ico name="send" size={18} />
                    </button>
                  </form>
                </div>
              ) : (
                <>
                  {chatReqs.length > 0 && (
                    <>
                      <h3 style={{ marginBottom: 12, fontSize: 15 }}>Ibibazo bishya ({chatReqs.length})</h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
                        {chatReqs.map(r => (
                          <div key={r.id} className="card" style={{ padding: 16, marginBottom: 0, borderLeft: '4px solid #8B5CF6' }}>
                            <p className="mu" style={{ fontSize: 12, marginBottom: 8 }}>
                              {new Date(r.created_at).toLocaleString('en-GB')}
                            </p>
                            {r.message && (
                              <p style={{ fontSize: 14, padding: 12, background: 'var(--surface-2)', borderRadius: 10, marginBottom: 12 }}>
                                {r.message}
                              </p>
                            )}
                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                              <button className="btn sm" onClick={() => acceptChat(r.id)} style={{ background: '#10B981', boxShadow: 'none' }}>
                                <Ico name="check" size={14} /> Emeza & Tangira
                              </button>
                              <button className="btn sm secondary" onClick={() => rejectChat(r.id)} style={{ color: 'var(--danger)' }}>
                                <Ico name="x" size={14} /> Anga
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {conversations.length > 0 && (
                    <>
                      <h3 style={{ marginBottom: 12, fontSize: 15 }}>Ikiganiro gikomeje ({conversations.length})</h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {conversations.map(c => (
                          <button
                            key={c.id}
                            className="card interactive"
                            onClick={() => openConversation(c)}
                            style={{ padding: 14, display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left', marginBottom: 0 }}
                          >
                            <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--brand-gradient)', color: '#fff', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                              <Ico name="user" size={18} />
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <b style={{ fontSize: 14, display: 'block' }}>{patientNames[c.patient_id] || 'Umubyeyi'}</b>
                              <p className="mu" style={{ fontSize: 12 }}>Kanda urebe ibiganiro</p>
                            </div>
                            <Ico name="arrow-right" size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                          </button>
                        ))}
                      </div>
                    </>
                  )}

                  {chatReqs.length === 0 && conversations.length === 0 && (
                    <div className="card" style={{ textAlign: 'center', padding: 32 }}>
                      <Ico name="chat" size={40} style={{ color: 'var(--text-muted)', margin: '0 auto 12px' }} />
                      <p className="mu">Nta bibazo bya chat cyangwa ikiganiro kikomeje.</p>
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {/* AVAILABILITY */}
          {section === 'availability' && (
            <>
              <div className="card" style={{ padding: 18, marginBottom: 16 }}>
                <h3 style={{ marginBottom: 12, fontSize: 15 }}>Ongeraho umunsi udakorera</h3>
                <div className="portal-grid-2" style={{ marginBottom: 10 }}>
                  <div>
                    <label>Itariki</label>
                    <input type="date" value={blockDate} onChange={e => setBlockDate(e.target.value)} style={{ margin: 0 }} />
                  </div>
                  <div>
                    <label>Impamvu (si itegeko)</label>
                    <input value={blockReason} onChange={e => setBlockReason(e.target.value)} placeholder="Urugero: Ikiruhuko" style={{ margin: 0 }} />
                  </div>
                </div>
                <button className="btn" onClick={addBlock} disabled={!blockDate}>
                  <Ico name="plus" size={16} /> Ongeraho
                </button>
              </div>

              <h3 style={{ marginBottom: 12, fontSize: 15 }}>Iminsi urahagaritse ({blocks.length})</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {blocks.map(b => (
                  <div key={b.id} className="card" style={{ padding: 14, marginBottom: 0 }}>
                    <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
                      <div>
                        <b style={{ fontSize: 14 }}>{new Date(b.block_date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</b>
                        {b.reason && <p className="mu" style={{ fontSize: 12 }}>{b.reason}</p>}
                      </div>
                      <button onClick={() => removeBlock(b.id)} style={{ background: 'transparent', border: 0, color: 'var(--danger)', cursor: 'pointer', padding: 6 }}>
                        <Ico name="trash" size={16} />
                      </button>
                    </div>
                  </div>
                ))}
                {blocks.length === 0 && <p className="mu" style={{ textAlign: 'center', padding: 24 }}>Nta minsi urahagaritse.</p>}
              </div>
            </>
          )}

          {/* PROFILE */}
          {section === 'profile' && (
            <ProviderProfileSection userId={pro.user_id} onPhotoUpdated={loadAll} />
          )}
        </main>
      </div>

      {/* ─── BOTTOM NAV (mobile only) ─── */}
      <nav className="pro-bottom-nav" aria-label="Professional navigation">
        {sidebarItems.map(item => (
          <button
            key={item.id}
            type="button"
            onClick={() => navigate(item.id)}
            className={`pro-bottom-nav-item ${section === item.id ? 'on' : ''}`}
          >
            <span className="pro-bn-icon">
              <Ico name={item.icon} size={19} />
            </span>
            <span className="pro-bn-label">{item.label}</span>
            {item.badge && item.badge > 0 ? (
              <span className="pro-bn-badge">{item.badge}</span>
            ) : null}
          </button>
        ))}
      </nav>
    </div>
  )
}

function StatCard({ icon, label, value }: { icon: string; label: string; value: number | string }) {
  return (
    <div className="card" style={{ padding: 18, marginBottom: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--brand-gradient)', color: '#fff', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
          <Ico name={icon} size={18} />
        </div>
        <span className="mu" style={{ fontSize: 12, fontWeight: 600 }}>{label}</span>
      </div>
      <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em' }}>{value}</div>
    </div>
  )
}