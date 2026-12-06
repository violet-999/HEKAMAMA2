import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { requireUserId } from '../lib/auth'
import { Cycle, fdRw } from '../lib/cycle'
import { Ico } from './Icons'

export default function Profile({ go }: { go: (t: any) => void }) {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)
  const [proStatus, setProStatus] = useState<string | null>(null)

  // --- CYCLE TRACKING STATE ---
  const [cycles, setCycles] = useState<Cycle[]>([])
  const [s, setS] = useState('')
  const [e, setE] = useState('')
  const [err, setErr] = useState('')
  
  // State to manage editing vs adding new
  const [editingId, setEditingId] = useState<string | null>(null)

  const ADMIN_EMAIL = 'imheritier9@gmail.com' 

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user)
      
      if (data.user) {
        const role = data.user?.user_metadata?.role
        const isPro = ['nurse', 'midwife', 'doctor'].includes(role)
        const isGirl = role === 'girl' || role === 'mother'

        if (isPro) {
          supabase.from('professionals').select('photo_url, status').eq('user_id', data.user.id).single()
            .then(({ data: pro }) => {
              if (pro) {
                setPhotoUrl(pro.photo_url)
                setProStatus(pro.status)
              }
            })
        }

        if (isGirl) {
          loadCycles(data.user.id)
        }
      }
      
      setLoading(false)
    })
  }, [])

  const loadCycles = async (userId: string) => {
    const { data } = await supabase
      .from('cycle_logs')
      .select('id,start_date,end_date')
      .eq('user_id', userId)
      .order('start_date', { ascending: false })
    if (data) setCycles(data as Cycle[])
  }

  // Handle BOTH Insert (New) and Update (Edit)
  const handleAddCycle = async (ev: React.FormEvent) => {
    ev.preventDefault()
    setErr('')
    if (e && e < s) { setErr('Umunsi wa nyuma ntushobora kuba mbere y’uwa mbere.'); return }
    
    const userId = await requireUserId()
    if (!userId) { setErr('Injira mbere yo kubika.'); return }

    if (editingId) {
      // Update existing record
      const { error } = await supabase
        .from('cycle_logs')
        .update({ start_date: s, end_date: e || null })
        .eq('id', editingId)
        .eq('user_id', userId)
        
      if (error) setErr(error.message)
      else { 
        setS(''); setE(''); setEditingId(null); loadCycles(userId) 
        alert('Amakuru yahinduwe neza!')
      }
    } else {
      // Insert new record
      const { error } = await supabase
        .from('cycle_logs')
        .insert({ user_id: userId, start_date: s, end_date: e || null })
        
      if (error) setErr(error.message)
      else { 
        setS(''); setE(''); loadCycles(userId) 
        alert('Imihango mishya yabitswe!')
      }
    }
  }

  const handleEditClick = (cycle: Cycle) => {
    setEditingId(cycle.id)
    setS(cycle.start_date)
    setE(cycle.end_date || '')
    window.scrollTo({ top: 400, behavior: 'smooth' }) // Scroll to form
  }

  const handleDeleteCycle = async (id: string) => {
    if (!confirm('Urifuza gusiba aya makuru?')) return
    const userId = await requireUserId()
    if (!userId) return

    const { error } = await supabase.from('cycle_logs').delete().eq('id', id).eq('user_id', userId)
    if (!error) loadCycles(userId)
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !user) return

    setUploading(true)
    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${user.id}-${Date.now()}.${fileExt}`
      
      const { error: uploadError } = await supabase.storage.from('avatars').upload(fileName, file)
      if (uploadError) throw new Error(`Storage Error: ${uploadError.message}`)
      
      const { data } = await supabase.storage.from('avatars').getPublicUrl(fileName)
      const newUrl = data.publicUrl
      
      const { error: updateError } = await supabase.from('professionals').update({ photo_url: newUrl }).eq('user_id', user.id)
      if (updateError) throw new Error(`Database Error: ${updateError.message}`)

      setPhotoUrl(newUrl)
      alert('Ifoto yawe yahinduwe neza!')
      
    } catch (err: any) {
      alert('Habaye ikibazo: ' + err.message)
    } finally {
      setUploading(false)
    }
  }

  if (loading) return <p className="mu" style={{ textAlign: 'center', marginTop: 40 }}>Turashakisha...</p>
  if (!user) return <p className="mu" style={{ textAlign: 'center', marginTop: 40 }}>Ntabwo winjiye.</p>

  const name = user.user_metadata?.display_name || 'Umukoresha'
  const role = user.user_metadata?.role || 'mother'
  const district = user.user_metadata?.district || 'Rwanda'
  const isPro = ['nurse', 'midwife', 'doctor'].includes(role)
  const isGirl = role === 'girl' || role === 'mother'

  const roleData: Record<string, { title: string, desc: string, icon: string, color: string }> = {
    mother: { title: 'Umubyeyi', desc: 'Kurikirana inda, umuvuduko w\'amaraso n\'imihango.', icon: 'health', color: '#d946a0' },
    girl: { title: 'Umukobwa', desc: 'Kwiga ku buzima bw\'umubiri wawe n\'imihango.', icon: 'barbie', color: '#d946a0' },
    husband: { title: 'Umugabo', desc: 'Kwiga uko wafasha umugore wawe mu gihe atwite.', icon: 'couple', color: '#3b82f6' },
    nurse: { title: 'Umuganga / Infermiye', desc: 'Gukurikirana abarwayi n\'ibipimo byabo.', icon: 'health', color: '#10b981' },
    midwife: { title: 'Umuforomo w\'inda', desc: 'Gufasha ababyeyi bari mu nda n\'inyuma yo kubyara.', icon: 'health', color: '#8b5cf6' },
    doctor: { title: 'Muganga', desc: 'Gutanga ubuvuzi n\'inama ku barwayi.', icon: 'health', color: '#ef4444' },
    moto: { title: 'Umushoferi wa Moto', desc: 'Gutwara imiti n\'abaganga mu buryo bwihuse.', icon: 'moto', color: '#f59e0b' },
  }

  const myRole = roleData[role] || roleData.mother

  return (
    <>
      <div className="card" style={{ textAlign: 'center', padding: '32px 16px' }}>
        
        <div style={{ position: 'relative', width: 100, height: 100, margin: '0 auto 16px' }}>
          <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: myRole.color, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {photoUrl ? (
               <img src={photoUrl} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
               <Ico name={myRole.icon} size={40} color="white" />
            )}
          </div>
          
          {isPro && (
            <label style={{ position: 'absolute', bottom: 0, right: 0, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.2)' }}>
              <Ico name="plus" size={16} />
              <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} disabled={uploading} />
            </label>
          )}
        </div>

        <h2 style={{ marginBottom: 4 }}>{name}</h2>
        <span className="pill" style={{ background: myRole.color, color: 'white', display: 'inline-block', padding: '4px 12px', borderRadius: 16, fontSize: 12, fontWeight: 'bold' }}>
          {myRole.title}
        </span>
        
        {isPro && proStatus && (
          <p style={{ marginTop: 12, fontSize: 13, color: proStatus === 'approved' ? 'green' : 'orange', fontWeight: 'bold' }}>
            {proStatus === 'approved' ? '✅ Kwemezwa (Approved)' : '⏳ Utegereje kwemezwa (Pending Approval)'}
          </p>
        )}

        <p className="mu" style={{ marginTop: 12 }}>{myRole.desc}</p>
        <p className="mu" style={{ fontSize: 12, opacity: 0.7 }}>{user.email} · {district}</p>
      </div>

      {/* --- MENSTRUAL CYCLE TRACKING (Only for girls/mothers) --- */}
      {isGirl && (
        <div className="card">
          <div className="row" style={{ marginBottom: 16 }}>
            <h3 style={{ margin: 0 }}>Imihango yawe</h3>
            {/* Clear Button to Add New */}
            <button 
              onClick={() => { setEditingId(null); setS(''); setE(''); }}
              style={{ background: 'var(--accent)', color: 'white', border: 0, padding: '6px 12px', borderRadius: 8, fontSize: 12, fontWeight: 'bold' }}
            >
              + Ongeraho
            </button>
          </div>
          
          <form onSubmit={handleAddCycle} style={{ background: editingId ? 'var(--surface2)' : 'transparent', padding: editingId ? 12 : 0, borderRadius: 8 }}>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 13 }}>
              {editingId ? 'Hindura umunsi wa mbere' : 'Umunsi wa mbere'}
            </label>
            <input type="date" required value={s} onChange={x => setS(x.target.value)} />
            
            <label style={{ display: 'block', marginBottom: 8, fontSize: 13 }}>
              {editingId ? 'Hindura umunsi wa nyuma' : 'Umunsi wa nyuma (si itegeko)'}
            </label>
            <input type="date" value={e} onChange={x => setE(x.target.value)} />
            
            <button className="btn" style={{ marginTop: 8 }}>
              {editingId ? 'Hindura amakuru' : 'Bika imihango'}
            </button>
            {err && <p style={{ color: 'red', fontSize: 13, marginTop: 8 }}>{err}</p>}
          </form>

          {/* HISTORY WITH EDIT BUTTONS */}
          {cycles.length > 0 && (
            <>
              <h4 style={{ marginTop: 24, marginBottom: 12 }}>Amateka</h4>
              {cycles.map(r => (
                <div className="row" key={r.id} style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <b style={{ fontSize: 14 }}>{fdRw(r.start_date)}</b>
                    <p className="mu" style={{ margin: 0, fontSize: 12 }}>
                      Kugeza {r.end_date ? fdRw(r.end_date) : 'ikomeje'}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {/* EDIT BUTTON */}
                    <button 
                      onClick={() => handleEditClick(r)} 
                      style={{ background: 'transparent', border: '1px solid var(--border)', borderRadius: 6, padding: '4px 8px', cursor: 'pointer' }}
                    >
                      ✏️
                    </button>
                    {/* DELETE BUTTON */}
                    <button 
                      className="btn sm" 
                      style={{ width: 'auto', background: 'transparent', color: 'red', padding: 6, border: '1px solid var(--border)', borderRadius: 6 }} 
                      onClick={() => handleDeleteCycle(r.id)}
                    >
                      <Ico name="trash" size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      )}

      {user.email === ADMIN_EMAIL && (
        <div className="card" style={{ border: '2px solid var(--accent)', background: 'var(--surface2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <Ico name="user" size={24} style={{ color: 'var(--accent)' }} />
            <h3 style={{ margin: 0, color: 'var(--accent)' }}>Admin Access</h3>
          </div>
          <button className="btn" onClick={() => go('admin')} style={{ marginTop: 8 }}>
            Fungura Admin Dashboard
          </button>
        </div>
      )}

      <button 
        className="btn" 
        style={{ background: 'var(--surface2)', color: 'red', border: '1px solid var(--border)', marginTop: 16 }} 
        onClick={() => supabase.auth.signOut()}
      >
        Sohoka (Sign Out)
      </button>
    </>
  )
}