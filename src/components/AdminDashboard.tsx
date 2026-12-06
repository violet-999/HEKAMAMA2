import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Ico } from './Icons'

type Pro = { id: string, name: string, occupation: string, phone: string, photo_url: string, status?: string }

export default function AdminDashboard({ goBack }: { goBack: () => void }) {
  const [pros, setPros] = useState<Pro[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  
  // 🛡️ STRICT ADMIN CHECK
  const [isAdmin, setIsAdmin] = useState(false)
  
  const [showAddForm, setShowAddForm] = useState(false)
  const [newName, setNewName] = useState('')
  const [newRole, setNewRole] = useState('nurse')
  const [newPhone, setNewPhone] = useState('')
  const [newFile, setNewFile] = useState<File | null>(null)
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    // 1. Verify Admin Access FIRST
    supabase.auth.getUser().then(({ data }) => {
      if (data.user?.email === 'imheritier9@gmail.com') {
        setIsAdmin(true)
        load()
      } else {
        setIsAdmin(false)
        setLoading(false)
      }
    })
  }, [])

  const load = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase.from('professionals').select('*').order('created_at', { ascending: false })
      if (error) throw error
      if (data) setPros(data)
    } catch (err: any) {
      setErrorMsg(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (id: string) => {
    try {
      const { error } = await supabase.from('professionals').update({ status: 'approved' }).eq('id', id)
      if (error) throw error
      load()
    } catch (err: any) {
      alert('Error: ' + err.message)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Urifuza gusiba uyu muganga?')) return
    try {
      const { error } = await supabase.from('professionals').delete().eq('id', id)
      if (error) throw error
      load()
    } catch (err: any) {
      alert('Error: ' + err.message)
    }
  }

  const handleManualAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setAdding(true)
    try {
      let photo_url = 'https://via.placeholder.com/80'

      if (newFile) {
        const fileExt = newFile.name.split('.').pop()
        const fileName = `${Date.now()}.${fileExt}`
        const { error: uploadError } = await supabase.storage.from('avatars').upload(fileName, newFile)
        if (uploadError) throw new Error(uploadError.message)
        
        const { data } = supabase.storage.from('avatars').getPublicUrl(fileName)
        photo_url = data.publicUrl
      }

      const { error } = await supabase.from('professionals').insert({
        name: newName,
        occupation: newRole,
        phone: newPhone,
        status: 'approved',
        photo_url: photo_url
      })
      
      if (error) throw error
      
      setNewName(''); setNewPhone(''); setNewFile(null); setShowAddForm(false)
      load()
    } catch (err: any) {
      alert('Error: ' + err.message)
    } finally {
      setAdding(false)
    }
  }

  // 🛑 IF NOT ADMIN, BLOCK THE SCREEN ENTIRELY
  if (!isAdmin) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: 40, marginTop: 40 }}>
        <h2 style={{ color: 'red' }}>Access Denied (Ntibyemewe)</h2>
        <p className="mu" style={{ marginTop: 12 }}>Iyi paji ni iy'ubuyobozi gusa. Ntabwo ufite uburenganzira bwo kuyireba.</p>
        <button onClick={goBack} className="btn" style={{ marginTop: 24 }}>Subira Ahabanza</button>
      </div>
    )
  }

  const pendingPros = pros.filter(p => !p.status || p.status === 'pending')
  const approvedPros = pros.filter(p => p.status === 'approved')

  return (
    <div className="card">
      <div className="row" style={{ marginBottom: 16 }}>
        <button onClick={goBack} style={{ background: 'transparent', border: 0, color: 'var(--accent)', cursor: 'pointer', fontWeight: 'bold' }}>
          ← Subira Ahabanza
        </button>
        <button onClick={() => supabase.auth.signOut()} style={{ background: 'var(--surface2)', color: 'red', border: 0, padding: '6px 12px', borderRadius: 8, fontWeight: 'bold', fontSize: 12 }}>
          Sohoka
        </button>
      </div>

      <div className="row" style={{ marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>Admin Dashboard</h2>
        <button onClick={() => setShowAddForm(!showAddForm)} style={{ background: 'var(--accent)', color: 'white', border: 0, padding: '8px 12px', borderRadius: 8, fontWeight: 'bold' }}>
          {showAddForm ? 'Funga' : '+ Ongeraho'}
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleManualAdd} style={{ background: 'var(--surface2)', padding: 16, borderRadius: 12, marginBottom: 20 }}>
          <h4 style={{ margin: '0 0 12px 0' }}>Ongeraho Umuganga</h4>
          <input required placeholder="Izina" value={newName} onChange={e => setNewName(e.target.value)} style={{ marginBottom: 8 }} />
          <select value={newRole} onChange={e => setNewRole(e.target.value)} style={{ marginBottom: 8 }}>
            <option value="nurse">Nurse (Infermiye)</option>
            <option value="midwife">Midwife (Umuforomo w'inda)</option>
            <option value="doctor">Doctor (Muganga)</option>
          </select>
          <input required placeholder="Telefoni (078...)" value={newPhone} onChange={e => setNewPhone(e.target.value)} style={{ marginBottom: 8 }} />
          <label style={{ display: 'block', marginBottom: 8, fontSize: 13 }}>Ifoto (Profile Picture)</label>
          <input type="file" accept="image/*" onChange={e => setNewFile(e.target.files?.[0] || null)} style={{ border: 'none', background: 'transparent', padding: 0, marginBottom: 12 }} />
          <button type="submit" className="btn" disabled={adding} style={{ padding: 10 }}>
            {adding ? 'Turashyiraho...' : 'Ongeraho mu bakozi'}
          </button>
        </form>
      )}

      {errorMsg && <div style={{ background: '#fee2e2', color: '#991b1b', padding: 12, borderRadius: 8, marginBottom: 16, fontSize: 13 }}>{errorMsg}</div>}

      {pendingPros.length > 0 && (
        <>
          <h3 style={{ color: 'orange' }}>Abategereje kwemezwa ({pendingPros.length})</h3>
          {pendingPros.map(p => (
            <div key={p.id} style={{ background: 'var(--surface2)', padding: 12, borderRadius: 8, marginBottom: 12, border: '1px solid var(--border)' }}>
              <div className="row">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <img src={p.photo_url || 'https://via.placeholder.com/40'} alt="" style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover' }} />
                  <div>
                    <b>{p.name}</b> <span style={{ fontSize: 12, color: 'var(--muted)' }}>({p.occupation})</span><br />
                    <small>{p.phone}</small>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => handleApprove(p.id)} style={{ background: '#10b981', color: 'white', border: 0, padding: '6px 12px', borderRadius: 6, fontWeight: 'bold' }}>Emeza</button>
                  <button onClick={() => handleDelete(p.id)} style={{ background: '#ef4444', color: 'white', border: 0, padding: '6px 12px', borderRadius: 6 }}><Ico name="trash" size={16} /></button>
                </div>
              </div>
            </div>
          ))}
          <hr style={{ margin: '24px 0', borderColor: 'var(--border)' }} />
        </>
      )}

      <h3>Abaganga bemejwe ({approvedPros.length})</h3>
      {!loading && approvedPros.length === 0 && <p className="mu">Nta baganga bemejwe baraza.</p>}
      
      {approvedPros.map(p => (
        <div className="row" key={p.id} style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <img src={p.photo_url || 'https://via.placeholder.com/40'} alt="" style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} />
            <div>
              <b>{p.name}</b><br /><small className="mu">{p.occupation} · {p.phone}</small>
            </div>
          </div>
          <button onClick={() => handleDelete(p.id)} style={{ background: 'transparent', border: 0, color: 'red', cursor: 'pointer' }}>
            <Ico name="trash" size={20} />
          </button>
        </div>
      ))}
    </div>
  )
}