import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { requireUserId } from '../lib/auth'
import { Ico } from './Icons'

type Pro = {
  id: string
  user_id: string
  name: string
  occupation: string
  photo_url: string | null
  bio: string | null
  years_experience: number
  status: string
}

type ChatRequest = {
  id: string
  professional_id: string
  message: string | null
  status: string
  created_at: string
  responded_at: string | null
}

type Conversation = {
  id: string
  professional_id: string
  professional_user_id: string
  status: string
  created_at: string
}

type Message = {
  id: string
  sender_id: string
  content: string
  created_at: string
  read_at: string | null
}

export default function ChatWithProfessional() {
  const [view, setView] = useState<'list' | 'pro' | 'conv'>('list')
  const [pros, setPros] = useState<Pro[]>([])
  const [requests, setRequests] = useState<ChatRequest[]>([])
  const [convs, setConvs] = useState<Conversation[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [activePro, setActivePro] = useState<Pro | null>(null)
  const [activeConv, setActiveConv] = useState<Conversation | null>(null)
  const [requestMsg, setRequestMsg] = useState('')
  const [msgInput, setMsgInput] = useState('')
  const [userId, setUserId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  const loadAll = async () => {
    setLoading(true)
    const uid = await requireUserId()
    setUserId(uid)

    const [prosRes, reqsRes, convsRes] = await Promise.all([
      supabase
        .from('professionals')
        .select('id,user_id,name,occupation,photo_url,bio,years_experience,status')
        .eq('status', 'approved'),
      uid
        ? supabase.from('chat_requests').select('*').eq('patient_id', uid).order('created_at', { ascending: false })
        : Promise.resolve({ data: [] as ChatRequest[] }),
      uid
        ? supabase.from('conversations').select('*').eq('patient_id', uid).eq('status', 'active').order('created_at', { ascending: false })
        : Promise.resolve({ data: [] as Conversation[] }),
    ])

    if (prosRes.data) setPros(prosRes.data as Pro[])
    if (reqsRes.data) setRequests(reqsRes.data as ChatRequest[])
    if (convsRes.data) setConvs(convsRes.data as Conversation[])
    setLoading(false)
  }

  useEffect(() => {
    loadAll()
  }, [])

  const openConversation = async (c: Conversation) => {
    setActiveConv(c)
    setView('conv')
    const { data } = await supabase
      .from('conversation_messages')
      .select('*')
      .eq('conversation_id', c.id)
      .order('created_at')
    if (data) setMessages(data as Message[])
  }

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [messages])

  useEffect(() => {
    if (!activeConv) return
    const sub = supabase
      .channel(`conv:${activeConv.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'conversation_messages',
          filter: `conversation_id=eq.${activeConv.id}`,
        },
        (payload) => {
          const m = payload.new as Message
          setMessages((prev) => (prev.find((x) => x.id === m.id) ? prev : [...prev, m]))
        }
      )
      .subscribe()
    return () => {
      supabase.removeChannel(sub)
    }
  }, [activeConv])

  const sendChatRequest = async () => {
    if (!userId || !activePro || !requestMsg.trim()) return
    setSending(true)
    const { error } = await supabase.from('chat_requests').insert({
      patient_id: userId,
      professional_id: activePro.id,
      message: requestMsg.trim() || null,
    })
    setSending(false)
    if (error) {
      alert(error.message)
      return
    }
    setRequestMsg('')
    alert("Icyifuzo cyoherejwe! Utegereje kwemezwa n'umuganga.")
    setView('list')
    setActivePro(null)
    loadAll()
  }

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeConv || !msgInput.trim() || !userId) return
    const content = msgInput.trim()
    setMsgInput('')
    const { error } = await supabase.from('conversation_messages').insert({
      conversation_id: activeConv.id,
      sender_id: userId,
      content,
    })
    if (error) alert(error.message)
  }

  if (loading) {
    return <div style={{ padding: 40, textAlign: 'center' }}>Turashakisha...</div>
  }

  // ─── CONVERSATION VIEW ───
  if (view === 'conv' && activeConv) {
    const pro = pros.find((p) => p.id === activeConv.professional_id)
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 200px)', maxHeight: 720 }}>
        <div className="card" style={{ padding: 14, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            onClick={() => {
              setView('list')
              setActiveConv(null)
              setMessages([])
              loadAll()
            }}
            style={{ background: 'transparent', border: 0, cursor: 'pointer', padding: 6 }}
          >
            <Ico name="arrow-left" size={20} />
          </button>
          {pro && (
            <img
              src={pro.photo_url || '/logo.png'}
              alt=""
              style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }}
            />
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <b style={{ fontSize: 14 }}>{pro?.name || 'Umuganga'}</b>
            <p className="mu" style={{ fontSize: 11 }}>{pro?.occupation}</p>
          </div>
        </div>

        <div
          ref={scrollRef}
          style={{ flex: 1, overflowY: 'auto', padding: '8px 4px', display: 'flex', flexDirection: 'column', gap: 6 }}
        >
          {messages.length === 0 && (
            <p className="mu" style={{ textAlign: 'center', padding: 24 }}>
              Tangira ikiganiro...
            </p>
          )}
          {messages.map((m) => (
            <div key={m.id} className={`msg-wrapper ${m.sender_id === userId ? 'user' : 'assistant'}`}>
              <div className="msg-bubble">
                {m.content}
                <div style={{ fontSize: 9, opacity: 0.65, marginTop: 4 }}>
                  {new Date(m.created_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={sendMessage}
          style={{
            display: 'flex',
            gap: 8,
            background: 'var(--surface)',
            padding: 8,
            borderRadius: 20,
            border: '1px solid var(--border)',
          }}
        >
          <input
            value={msgInput}
            onChange={(e) => setMsgInput(e.target.value)}
            placeholder="Andika ubutumwa..."
            style={{ margin: 0, padding: '10px 14px', border: 0, background: 'transparent', flex: 1 }}
          />
          <button
            type="submit"
            style={{
              background: 'var(--brand-gradient)',
              border: 0,
              color: '#fff',
              width: 42,
              height: 42,
              borderRadius: '50%',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
            }}
          >
            <Ico name="send" size={16} />
          </button>
        </form>
      </div>
    )
  }

  // ─── PRO DETAIL VIEW ───
  if (view === 'pro' && activePro) {
    return (
      <>
        <button
          onClick={() => {
            setView('list')
            setActivePro(null)
          }}
          style={{
            background: 'transparent',
            border: 0,
            color: 'var(--brand-purple)',
            fontWeight: 700,
            marginBottom: 16,
            cursor: 'pointer',
            fontSize: 13,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <Ico name="arrow-left" size={16} /> Subira
        </button>

        <div className="card" style={{ textAlign: 'center', padding: 24 }}>
          <img
            src={activePro.photo_url || '/logo.png'}
            alt=""
            style={{
              width: 90,
              height: 90,
              borderRadius: '50%',
              objectFit: 'cover',
              margin: '0 auto 12px',
            }}
          />
          <h2 style={{ fontSize: 20 }}>{activePro.name}</h2>
          <p className="mu" style={{ fontSize: 13 }}>
            {activePro.occupation} · {activePro.years_experience || 0} yrs
          </p>
          {activePro.bio && (
            <p className="mu" style={{ fontSize: 13, marginTop: 12, lineHeight: 1.5 }}>
              {activePro.bio}
            </p>
          )}
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 12, fontSize: 15 }}>Saba ikiganiro</h3>
          <label>Ubutumwa (si itegeko)</label>
          <textarea
            value={requestMsg}
            onChange={(e) => setRequestMsg(e.target.value)}
            placeholder="Vuga muri make ikibazo cyawe..."
            rows={3}
            style={{ minHeight: 80, resize: 'vertical' }}
          />
          <button className="btn" onClick={sendChatRequest} disabled={sending}>
            {sending ? (
              'Kohereza...'
            ) : (
              <>
                <Ico name="chat" size={16} /> Saba chat
              </>
            )}
          </button>
        </div>
      </>
    )
  }

  // ─── LIST VIEW ───
  const pendingReqs = requests.filter((r) => r.status === 'pending')
  const rejectedReqs = requests.filter((r) => r.status === 'rejected')

  return (
    <>
      <div
        className="card"
        style={{
          background: 'var(--brand-gradient)',
          color: 'white',
          border: 'none',
          padding: 20,
          marginBottom: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: 'rgba(255,255,255,0.2)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Ico name="chat" size={22} />
          </div>
          <div>
            <h2 style={{ color: 'white', fontSize: 18, margin: 0 }}>Vugana n'Inzobere</h2>
            <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, margin: 0 }}>
              Baza umuganga wemejwe
            </p>
          </div>
        </div>
      </div>

      <div
        className="card"
        style={{
          background: 'var(--danger-bg)',
          border: '1px solid var(--danger-border)',
          padding: 14,
          marginBottom: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
          <Ico name="alert-triangle" size={18} style={{ color: 'var(--danger)', flexShrink: 0, marginTop: 2 }} />
          <p style={{ fontSize: 12, color: 'var(--danger-text)', fontWeight: 600, margin: 0, lineHeight: 1.5 }}>
            Iyi chat NTI ikoreshwa mu bihutirwa. Niba ufite ikibazo gikomeye, hamagara SAMU 912 cyangwa RBC 114.
          </p>
        </div>
      </div>

      {convs.length > 0 && (
        <>
          <h3 style={{ marginBottom: 10, fontSize: 15 }}>Ikiganiro gikomeje ({convs.length})</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
            {convs.map((c) => {
              const pro = pros.find((p) => p.id === c.professional_id)
              return (
                <button
                  key={c.id}
                  className="card interactive"
                  onClick={() => openConversation(c)}
                  style={{
                    padding: 14,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    textAlign: 'left',
                    marginBottom: 0,
                  }}
                >
                  <img
                    src={pro?.photo_url || '/logo.png'}
                    alt=""
                    style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <b style={{ fontSize: 14, display: 'block' }}>{pro?.name || 'Umuganga'}</b>
                    <p className="mu" style={{ fontSize: 12 }}>{pro?.occupation}</p>
                  </div>
                  <Ico name="arrow-right" size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                </button>
              )
            })}
          </div>
        </>
      )}

      {pendingReqs.length > 0 && (
        <>
          <h3 style={{ marginBottom: 10, fontSize: 15 }}>Bitegereje kwemezwa ({pendingReqs.length})</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
            {pendingReqs.map((r) => {
              const pro = pros.find((p) => p.id === r.professional_id)
              return (
                <div
                  key={r.id}
                  className="card"
                  style={{ padding: 14, marginBottom: 0, borderLeft: '4px solid #F59E0B' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <img
                      src={pro?.photo_url || '/logo.png'}
                      alt=""
                      style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <b style={{ fontSize: 14, display: 'block' }}>{pro?.name || 'Umuganga'}</b>
                      <p className="mu" style={{ fontSize: 12 }}>Bitegereje kwemezwa</p>
                    </div>
                    <span
                      style={{
                        background: '#FEF3C7',
                        color: '#92400E',
                        padding: '4px 10px',
                        borderRadius: 999,
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      Pending
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}

      {rejectedReqs.length > 0 && (
        <>
          <h3 style={{ marginBottom: 10, fontSize: 15 }}>Byanzwe ({rejectedReqs.length})</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
            {rejectedReqs.map((r) => {
              const pro = pros.find((p) => p.id === r.professional_id)
              return (
                <div
                  key={r.id}
                  className="card"
                  style={{ padding: 14, marginBottom: 0, opacity: 0.75 }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <img
                      src={pro?.photo_url || '/logo.png'}
                      alt=""
                      style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <b style={{ fontSize: 14, display: 'block' }}>{pro?.name || 'Umuganga'}</b>
                      <p className="mu" style={{ fontSize: 12 }}>Byanzwe — gerageza undi muganga</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}

      <h3 style={{ marginBottom: 10, fontSize: 15 }}>Abaganga ({pros.length})</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {pros.map((p) => (
          <button
            key={p.id}
            className="card interactive"
            onClick={() => {
              setActivePro(p)
              setView('pro')
            }}
            style={{
              padding: 14,
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              textAlign: 'left',
              marginBottom: 0,
            }}
          >
            <img
              src={p.photo_url || '/logo.png'}
              alt=""
              style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover' }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <b style={{ fontSize: 14, display: 'block' }}>{p.name}</b>
              <p className="mu" style={{ fontSize: 12 }}>
                {p.occupation} · {p.years_experience || 0} yrs
              </p>
            </div>
            <Ico name="chat" size={18} style={{ color: 'var(--brand-purple)', flexShrink: 0 }} />
          </button>
        ))}
        {pros.length === 0 && (
          <div className="card" style={{ textAlign: 'center', padding: 32 }}>
            <p className="mu">Nta baganga bemejwe baraza.</p>
          </div>
        )}
      </div>
    </>
  )
}