import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Ico } from './Icons'

type Pro = { id: string, name: string, occupation: string, phone: string, photo_url: string }

export default function AdminDashboard() {
  const [pros, setPros] = useState<Pro[]>([])
  const [name, setName] = useState('')
  const [role, setRole] = useState('Nurse')
  const [phone, setPhone] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const load = async () => {
    const { data } = await supabase.from('professionals').select('*').order('created_at', { ascending: false })
    if (data) setPros(data)
  }

  useEffect(() => { load() }, [])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg('')
    setSuccessMsg('')
    
    try {
      let photo_url = ''

      // 1. Upload Photo if selected
      if (file) {
        const fileExt = file.name.split('.').pop()
        const fileName = `${Date.now()}.${fileExt}`
        
        const { error: uploadError } = await supabase.storage.from('avatars').upload(fileName, file)
        if (uploadError) throw new Error(`Photo Upload Failed: ${uploadError.message}`)
        
        const { data } = supabase.storage.from('avatars').getPublicUrl(fileName)
        photo_url = data.publicUrl
      }

      // 2. Insert Data
      const { error } = await supabase.from('professionals').insert({ 
        name, 
        occupation: role, 
        phone, 
        photo_url 
      })
      
      if (error) throw new Error(`Database Save Failed: ${error.message}`)

      setName(''); setPhone(''); setFile(null)
      load()
      setSuccessMsg('Professional added successfully!')
    } catch (err: any) {
      console.error(err)
      setErrorMsg(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to remove this professional?')) return
    await supabase.from('professionals').delete().eq('id', id)
    load()
  }

  return (
    <div className="card">
      <div className="row" style={{ marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>Admin Dashboard</h2>
        <button 
          onClick={() => window.location.reload()} 
          style={{ background: 'transparent', border: 0, color: 'var(--accent)', cursor: 'pointer', fontWeight: 'bold' }}
        >
          ← Subira ahabanza
        </button>
      </div>
      <p className="mu">Manage the medical professionals shown to patients.</p>

      <form onSubmit={handleAdd} style={{ background: 'var(--surface2)', padding: 16, borderRadius: 8, marginTop: 16 }}>
        <h3 style={{ marginTop: 0 }}>Add New Professional</h3>
        <input required placeholder="Full Name (e.g. Dr. Aline)" value={name} onChange={e => setName(e.target.value)} />
        <select value={role} onChange={e => setRole(e.target.value)}>
          <option value="Doctor">Doctor</option>
          <option value="Nurse">Nurse</option>
          <option value="Midwife">Midwife</option>
        </select>
        <input required placeholder="Phone Number (e.g. 078...)" value={phone} onChange={e => setPhone(e.target.value)} />
        
        <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Profile Photo</label>
        <input type="file" accept="image/*" onChange={e => setFile(e.target.files?.[0] || null)} style={{ border: 'none', background: 'transparent', padding: 0 }} />
        
        <button className="btn" disabled={loading} style={{ marginTop: 16 }}>
          {loading ? 'Saving...' : 'Add Professional'}
        </button>

        {/* Display Errors Right on the Screen */}
        {errorMsg && (
          <div style={{ marginTop: 16, padding: 12, background: '#fee2e2', color: '#991b1b', borderRadius: 8, fontSize: 14 }}>
            <b>Error:</b> {errorMsg}
          </div>
        )}
        {successMsg && (
          <div style={{ marginTop: 16, padding: 12, background: '#dcfce7', color: '#166534', borderRadius: 8, fontSize: 14 }}>
            ✅ {successMsg}
          </div>
        )}
      </form>

      <h3 style={{ marginTop: 24 }}>Current Team ({pros.length})</h3>
      {pros.map(p => (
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