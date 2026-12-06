import { useState } from 'react'
import { supabase } from '../lib/supabase'

const ROLES = [
  { value: 'mother', label: 'Umubyeyi (Mother)' },
  { value: 'girl', label: 'Umukobwa (Girl)' },
  { value: 'husband', label: 'Umugabo (Husband)' },
  { value: 'nurse', label: 'Umuganga / Infermiye (Nurse)' },
  { value: 'midwife', label: 'Umuforomo w\'inda (Midwife)' },
  { value: 'doctor', label: 'Muganga (Doctor)' },
  { value: 'moto', label: 'Umushoferi wa Moto (Moto Driver)' },
]

const DISTRICTS = [
  'Gasabo', 'Kicukiro', 'Nyarugenge', 
  'Burera', 'Gakenke', 'Gicumbi', 'Musanze', 'Rulindo', 
  'Gisagara', 'Huye', 'Kamonyi', 'Muhanga', 'Nyamagabe', 'Nyanza', 'Nyaruguru', 'Ruhango', 
  'Bugesera', 'Gatsibo', 'Kayonza', 'Kirehe', 'Ngoma', 'Nyagatare', 'Rwamagana', 
  'Karongi', 'Ngororero', 'Nyabihu', 'Nyamasheke', 'Rubavu', 'Rusizi', 'Rutsiro' 
]

const ERR_MAP: [RegExp, string][] = [
  [/invalid login credentials/i, 'Imeyili cyangwa ijambobanga ntibyemewe.'],
  [/email not confirmed/i, 'Wemeze imeyili yawe mbere yo kwinjira.'],
  [/user already registered/i, 'Iyi imeyili isanzwe ifite konti.'],
  [/password should be at least/i, 'Ijambobanga rigomba kuba nibura inyuguti 8.'],
]

function friendly(message: string) {
  for (const [re, rw] of ERR_MAP) if (re.test(message)) return rw
  return message
}

export default function Auth() {
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [role, setRole] = useState('mother')
  const [district, setDistrict] = useState('Gasabo')
  const [up, setUp] = useState(false)
  const [msg, setMsg] = useState('')
  const [ok, setOk] = useState('')
  const [busy, setBusy] = useState(false)
  
  // Photo Upload State
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)

  // Check if the selected role is a medical professional
  const isPro = ['nurse', 'midwife', 'doctor'].includes(role)

  // Handle the image selection and show a preview
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null
    setFile(selected)
    if (selected) {
      setPreview(URL.createObjectURL(selected))
    } else {
      setPreview(null)
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setMsg('')
    setOk('')
    setBusy(true)

    try {
      let avatar_url = ''

      // 1. IF PROFESSIONAL: Upload the image FIRST before creating the account
      if (up && isPro && file) {
        const fileExt = file.name.split('.').pop()
        const fileName = `${Date.now()}-${Math.random()}.${fileExt}`
        
        const { error: uploadError } = await supabase.storage.from('avatars').upload(fileName, file)
        if (uploadError) throw new Error(`Ifoto ntiyashyizweho: ${uploadError.message}`)
        
        const { data } = supabase.storage.from('avatars').getPublicUrl(fileName)
        avatar_url = data.publicUrl
      }

      // 2. Sign Up OR Login
      const r = up
        ? await supabase.auth.signUp({
            email,
            password: pw,
            options: {
              data: { 
                display_name: name, 
                role: role, 
                district: district, 
                phone: phone, 
                avatar_url: avatar_url // The SQL Trigger will grab this and save it to the professionals table
              },
            },
          })
        : await supabase.auth.signInWithPassword({ email, password: pw })

      if (r.error) throw r.error

      // 3. Handle Success
      if (up && !r.data.session) {
        setOk('Konti yawe yafunguwe! Twakohereje imeyili. Jemeza imeyili yawe kugira ngo winjire.')
        setUp(false) // Switch back to login screen
      } else if (up) {
        setOk('Konti yawe yafunguwe. Urakiyinjira…')
      }
    } catch (err: any) {
      setMsg(friendly(err.message))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="card" onSubmit={submit} style={{ maxWidth: 400, margin: '40px auto' }}>
      <h2 style={{ textAlign: 'center' }}>{up ? 'Fungura konti nshya' : 'Injira mu konti yawe'}</h2>
      
      {up && (
        <>
          <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Izina ryawe</label>
          <input placeholder="Izina" value={name} onChange={e => setName(e.target.value)} required />

          <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Uri nde? (Hitamo uruhare rwawe)</label>
          <select 
            value={role} 
            onChange={e => setRole(e.target.value)} 
            style={{ width: '100%', padding: 12, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface2)', color: 'var(--fg)', marginBottom: 12 }}
          >
            {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>

          {/* Show these fields ONLY if the user selects Nurse, Midwife, or Doctor */}
          {isPro && (
            <>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Nimero ya telefoni (Kwa muganga)</label>
              <input type="tel" placeholder="078..." value={phone} onChange={e => setPhone(e.target.value)} required />

              <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Ifoto yawe (Profile Picture)</label>
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleFileChange} 
                style={{ border: 'none', background: 'transparent', padding: 0, marginBottom: 8 }} 
                required={!preview} 
              />
              
              {/* Image Preview */}
              {preview && (
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
                  <img 
                    src={preview} 
                    alt="Preview" 
                    style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--accent)' }} 
                  />
                </div>
              )}
            </>
          )}

          <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Akarere utuyemo</label>
          <select 
            value={district} 
            onChange={e => setDistrict(e.target.value)} 
            style={{ width: '100%', padding: 12, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface2)', color: 'var(--fg)', marginBottom: 12 }}
          >
            {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </>
      )}

      <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Imeyili</label>
      <input type="email" required placeholder="Imeyili" value={email} onChange={e => setEmail(e.target.value)} />

      <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>Ijambobanga</label>
      <input type="password" required minLength={8} placeholder="Ijambobanga (nibura inyuguti 8)" value={pw} onChange={e => setPw(e.target.value)} />

      <button className="btn" disabled={busy} style={{ marginTop: 8 }}>
        {busy ? 'Turacyakora…' : up ? 'Iyandikishe' : 'Injira'}
      </button>

      <button 
        type="button" 
        className="btn" 
        style={{ background: 'transparent', color: 'var(--accent)', marginTop: 8, width: '100%' }} 
        onClick={() => { setUp(!up); setMsg(''); setOk('') }}
      >
        {up ? 'Mfite konti! Injira' : 'Nta konti mfite. Fungura konti'}
      </button>

      {msg && <p style={{ color: 'red', fontSize: 14, marginTop: 12, textAlign: 'center' }}>{msg}</p>}
      {ok && <p style={{ color: 'green', fontSize: 14, marginTop: 12, textAlign: 'center', lineHeight: 1.4 }}>{ok}</p>}
    </form>
  )
}