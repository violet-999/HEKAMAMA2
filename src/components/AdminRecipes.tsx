import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Ico } from './Icons'

type Recipe = {
  id: string
  title: string
  description: string | null
  image_url: string | null
  time: string | null
  servings: string | null
  audience: string | null
  category: string
  ingredients: string[]
  steps: string[]
  benefits: string[]
  safety: string | null
  is_published: boolean
  sort_order: number
}

const CATS = [
  { id: 'pregnancy', label: 'Inda' },
  { id: 'breastfeeding', label: 'Konsa' },
  { id: 'baby_6_8', label: 'Amezi 6-8' },
  { id: 'baby_9_11', label: 'Amezi 9-11' },
  { id: 'child_12_24', label: 'Amezi 12-24' },
]

const EMPTY_FORM = {
  title: '',
  description: '',
  image_url: '',
  time: '',
  servings: '',
  audience: '',
  category: 'pregnancy',
  ingredients: '',
  steps: '',
  benefits: '',
  safety: '',
  is_published: true,
  sort_order: 0,
}

export default function AdminRecipes() {
  const [loading, setLoading] = useState(true)
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [editing, setEditing] = useState<Recipe | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')

  const load = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('recipes')
      .select('*')
      .order('sort_order')
      .order('created_at', { ascending: false })
    if (data) setRecipes(data as Recipe[])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  const openNew = () => {
    setEditing(null)
    setForm({ ...EMPTY_FORM })
    setShowForm(true)
  }

  const openEdit = (r: Recipe) => {
    setEditing(r)
    setForm({
      title: r.title,
      description: r.description || '',
      image_url: r.image_url || '',
      time: r.time || '',
      servings: r.servings || '',
      audience: r.audience || '',
      category: r.category,
      ingredients: r.ingredients.join('\n'),
      steps: r.steps.join('\n'),
      benefits: r.benefits.join('\n'),
      safety: r.safety || '',
      is_published: r.is_published,
      sort_order: r.sort_order || 0,
    })
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditing(null)
    setForm({ ...EMPTY_FORM })
  }

  const save = async () => {
    if (!form.title.trim()) {
      alert('Izina rirakenewe.')
      return
    }
    setSaving(true)

    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      image_url: form.image_url.trim() || null,
      time: form.time.trim() || null,
      servings: form.servings.trim() || null,
      audience: form.audience.trim() || null,
      category: form.category,
      ingredients: form.ingredients.split('\n').map(s => s.trim()).filter(Boolean),
      steps: form.steps.split('\n').map(s => s.trim()).filter(Boolean),
      benefits: form.benefits.split('\n').map(s => s.trim()).filter(Boolean),
      safety: form.safety.trim() || null,
      is_published: form.is_published,
      sort_order: Number(form.sort_order) || 0,
      updated_at: new Date().toISOString(),
    }

    let error
    if (editing) {
      ;({ error } = await supabase.from('recipes').update(payload).eq('id', editing.id))
    } else {
      ;({ error } = await supabase.from('recipes').insert(payload))
    }

    setSaving(false)
    if (error) {
      alert(error.message)
      return
    }
    closeForm()
    load()
  }

  const togglePublish = async (r: Recipe) => {
    const { error } = await supabase
      .from('recipes')
      .update({ is_published: !r.is_published, updated_at: new Date().toISOString() })
      .eq('id', r.id)
    if (error) {
      alert(error.message)
      return
    }
    load()
  }

  const del = async (r: Recipe) => {
    if (!confirm(`Gusiba "${r.title}" burundu?`)) return
    const { error } = await supabase.from('recipes').delete().eq('id', r.id)
    if (error) {
      alert(error.message)
      return
    }
    load()
  }

  const filtered = recipes.filter(
    r => !search.trim() || r.title.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      {showForm ? (
        <div className="card" style={{ padding: 24, maxWidth: 720 }}>
          <div className="row" style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 16 }}>
              {editing ? 'Hindura ibiryo' : 'Ongeraho ibiryo bishya'}
            </h3>
            <button
              onClick={closeForm}
              style={{ background: 'transparent', border: 0, cursor: 'pointer', color: 'var(--text-muted)' }}
            >
              <Ico name="x" size={20} />
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
            <div>
              <label>Icyiciro</label>
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
                style={{ margin: 0 }}
              >
                {CATS.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label>Igihe (nka "30 min")</label>
              <input
                value={form.time}
                onChange={e => setForm({ ...form, time: e.target.value })}
                placeholder="30 min"
                style={{ margin: 0 }}
              />
            </div>
          </div>

          <label>Izina</label>
          <input
            value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })}
            placeholder="Ibishyimbo n'imboga"
          />

          <label>Ibisobanuro</label>
          <textarea
            value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
            rows={2}
            style={{ resize: 'vertical', minHeight: 60 }}
          />

          <label>URL y'ifoto (si itegeko)</label>
          <input
            value={form.image_url}
            onChange={e => setForm({ ...form, image_url: e.target.value })}
            placeholder="https://..."
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 12 }}>
            <div>
              <label>Ibiro (servings)</label>
              <input
                value={form.servings}
                onChange={e => setForm({ ...form, servings: e.target.value })}
                placeholder="2"
                style={{ margin: 0 }}
              />
            </div>
            <div>
              <label>Abagenewe</label>
              <input
                value={form.audience}
                onChange={e => setForm({ ...form, audience: e.target.value })}
                placeholder="Abatwite"
                style={{ margin: 0 }}
              />
            </div>
            <div>
              <label>Gutondeka (sort)</label>
              <input
                type="number"
                value={form.sort_order}
                onChange={e => setForm({ ...form, sort_order: Number(e.target.value) })}
                style={{ margin: 0 }}
              />
            </div>
          </div>

          <label>Ibikoresho (umurongo umwe kuri kimwe)</label>
          <textarea
            value={form.ingredients}
            onChange={e => setForm({ ...form, ingredients: e.target.value })}
            rows={4}
            placeholder={'Amasupu 2 y\'ibishyimbo\nImboga z\'icyatsi\nIgitunguru'}
            style={{ resize: 'vertical', minHeight: 100 }}
          />

          <label>Uko uteka (umurongo umwe kuri kimwe)</label>
          <textarea
            value={form.steps}
            onChange={e => setForm({ ...form, steps: e.target.value })}
            rows={4}
            placeholder={'Teza ibishyimbo\nKora isosi y\'imboga\nVanga byose'}
            style={{ resize: 'vertical', minHeight: 100 }}
          />

          <label>Inyungu (umurongo umwe kuri kimwe)</label>
          <textarea
            value={form.benefits}
            onChange={e => setForm({ ...form, benefits: e.target.value })}
            rows={3}
            placeholder={'Poroteyine yubaka umubiri\nUbutare burinda kubura amaraso'}
            style={{ resize: 'vertical', minHeight: 80 }}
          />

          <label>Icyitonderwa (safety)</label>
          <textarea
            value={form.safety}
            onChange={e => setForm({ ...form, safety: e.target.value })}
            rows={2}
            style={{ resize: 'vertical', minHeight: 60 }}
          />

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={e => setForm({ ...form, is_published: e.target.checked })}
              style={{ width: 16, height: 16, margin: 0 }}
            />
            Tangaza (publish)
          </label>

          <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
            <button className="btn" onClick={save} disabled={saving} style={{ flex: 1 }}>
              <Ico name="check-circle" size={16} />{' '}
              {saving ? 'Turabika...' : editing ? 'Hindura' : 'Bika'}
            </button>
            <button className="btn secondary" onClick={closeForm} style={{ width: 'auto' }}>
              Reka
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="row" style={{ marginBottom: 16 }}>
            <label className="srch" style={{ flex: 1, maxWidth: 340 }}>
              <Ico name="search" size={16} color="var(--text-muted)" />
              <input
                placeholder="Shakisha ibiryo..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ border: 0, background: 'transparent', margin: 0, paddingLeft: 8, fontSize: 13 }}
              />
            </label>
            <button className="btn" onClick={openNew} style={{ width: 'auto' }}>
              <Ico name="plus" size={16} /> Ongeraho
            </button>
          </div>

          {loading && <p className="mu">Turashakisha...</p>}

          {!loading && filtered.length === 0 && (
            <div className="card" style={{ textAlign: 'center', padding: 40 }}>
              <Ico name="salad" size={40} style={{ color: 'var(--text-muted)', margin: '0 auto 12px' }} />
              <p className="mu">
                {search ? 'Nta biryo bihuye.' : 'Nta biryo birandikwa. Kanda "Ongeraho".'}
              </p>
            </div>
          )}

          {!loading && filtered.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {filtered.map(r => (
                <div
                  key={r.id}
                  className="card"
                  style={{ padding: 16, marginBottom: 0, opacity: r.is_published ? 1 : 0.65 }}
                >
                  <div className="row" style={{ marginBottom: 8 }}>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center', flex: 1, minWidth: 0 }}>
                      {r.image_url && (
                        <img
                          src={r.image_url}
                          alt=""
                          style={{
                            width: 50,
                            height: 50,
                            borderRadius: 10,
                            objectFit: 'cover',
                            flexShrink: 0,
                          }}
                        />
                      )}
                      <div style={{ minWidth: 0 }}>
                        <b style={{ fontSize: 14, display: 'block' }}>{r.title}</b>
                        <span className="mu" style={{ fontSize: 12 }}>
                          {CATS.find(c => c.id === r.category)?.label || r.category} ·{' '}
                          {r.time || '-'} · {r.servings || '-'}
                        </span>
                      </div>
                    </div>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        padding: '3px 9px',
                        borderRadius: 999,
                        background: r.is_published ? '#DCFCE7' : '#F1F5F9',
                        color: r.is_published ? '#166534' : '#475569',
                      }}
                    >
                      {r.is_published ? 'Published' : 'Draft'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn sm" onClick={() => openEdit(r)} style={{ boxShadow: 'none' }}>
                      <Ico name="edit" size={14} /> Hindura
                    </button>
                    <button className="btn sm secondary" onClick={() => togglePublish(r)}>
                      {r.is_published ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      className="btn sm secondary"
                      onClick={() => del(r)}
                      style={{ color: 'var(--danger)' }}
                    >
                      <Ico name="trash" size={14} /> Siba
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}