import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Ico } from './Icons'

export default function Profile({ go }: { go: (t: any) => void }) {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  
  // Professional Profile State
  const [proData, setProData] = useState<any>(null)
  const [uploading, setUploading] = useState(false)

  const ADMIN_EMAIL = 'imheritier9@gmail.com' 

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user)
      
      // If user is a professional, fetch their row from the professionals table
      const role = data.user?.user_metadata?.role
      if (['nurse', 'midwife', 'doctor'].includes(role)) {
        supabase.from('professionals').select('*').eq('user_id', data.user?.id).single()
          .then(({ data: pro }) => setProData(pro))
      }
      
      setLoading(false)
    })
  }, [])

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !user) return

    setUploading(true)
    try {
      // 1. Upload new image to storage
      const fileExt = file.name.split('.').pop()
      const fileName = `${user.id}-${Date.now()}.${fileExt}`
      
      const { error: uploadError } = await supabase.storage.from('avatars').upload(fileName, file)
      if (uploadError) throw uploadError
      
      const { data } = supabase.storage.from('avatars').getPublicUrl(fileName)
      
      // 2. Update the professionals table with the new URL
      const { error: updateError } = await supabase.from('professionals')
        .update({ photo_url: data.publicUrl })
        .eq('user_id', user.id)
      
      if (updateError) throw updateError

      // 3. Update local state to show the new image immediately
      setProData({ ...proData, photo_url: data.publicUrl })
      alert('Ifoto yawe yahinduwe neza! (Profile picture updated!)')
      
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

  // Role-based configurations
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
      {/* Profile Header */}
      <div className="card" style={{ textAlign: 'center', padding: '32px 16px' }}>
        <div style={{ position: 'relative', width: 100, height: 100, margin: '0 auto 16px' }}>
          <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: myRole.color, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {isPro && proData?.photo_url ? (
               <img src={proData.photo_url} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
               <Ico name={myRole.icon} size={40} color="white" />
            )}
          </div>
          
          {/* If Professional, show upload button overlay */}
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
        
        {isPro && proData && (
          <p style={{ marginTop: 12, fontSize: 13, color: proData.status === 'approved' ? 'green' : 'orange', fontWeight: 'bold' }}>
            {proData.status === 'approved' ? '✅ Kwemezwa (Approved)' : '⏳ Utegereje kwemezwa (Pending Approval)'}
          </p>
        )}

        <p className="mu" style={{ marginTop: 12 }}>{myRole.desc}</p>
        <p className="mu" style={{ fontSize: 12, opacity: 0.7 }}>{user.email} · {district}</p>
      </div>

      {/* Admin Panel Access */}
      {user.email === ADMIN_EMAIL && (
        <div className="card" style={{ border: '2px solid var(--accent)', background: 'var(--surface2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <Ico name="user" size={24} style={{ color: 'var(--accent)' }} />
            <h3 style={{ margin: 0, color: 'var(--accent)' }}>Admin Access</h3>
          </div>
          <p className="mu" style={{ fontSize: 13 }}>Gucunga abaganga, abaforomo n'abajyanama b'ubuzima.</p>
          <button className="btn" onClick={() => go('admin')} style={{ marginTop: 8 }}>
            Fungura Admin Dashboard
          </button>
        </div>
      )}

      {/* Sign Out */}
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