import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Ico } from './Icons'

const CATS = [
  { id: 'all', label: 'Byose', icon: 'list' },
  { id: 'pregnancy', label: 'Inda', icon: 'heart' },
  { id: 'breastfeeding', label: 'Konsa', icon: 'droplet' },
  { id: 'baby_6_8', label: 'Amezi 6-8', icon: 'baby' },
  { id: 'baby_9_11', label: 'Amezi 9-11', icon: 'baby' },
  { id: 'child_12_24', label: 'Amezi 12-24', icon: 'baby' },
]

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
}

export default function Nutrition() {
  const [loading, setLoading] = useState(true)
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [activeCat, setActiveCat] = useState('all')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Recipe | null>(null)

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('recipes')
        .select('*')
        .eq('is_published', true)
        .order('sort_order')
        .order('created_at', { ascending: false })
        .limit(200)
      if (data) setRecipes(data as Recipe[])
      setLoading(false)
    })()
  }, [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return recipes.filter(r => {
      if (activeCat !== 'all' && r.category !== activeCat) return false
      if (q) {
        const hay = (r.title + ' ' + (r.description || '')).toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [recipes, activeCat, search])

  // ─── DETAIL VIEW ───
  if (selected) {
    return (
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        <button onClick={() => setSelected(null)} style={backBtnStyle}>
          <Ico name="arrow-left" size={16} /> Subira
        </button>

        <article className="card" style={{ padding: 0, overflow: 'hidden' }}>
          {selected.image_url ? (
            <img
              src={selected.image_url}
              alt={selected.title}
              style={{ width: '100%', maxHeight: 360, objectFit: 'cover', display: 'block' }}
            />
          ) : (
            <div
              style={{
                height: 140,
                background: 'var(--brand-gradient)',
                display: 'grid',
                placeItems: 'center',
                color: '#fff',
              }}
            >
              <Ico name="salad" size={48} />
            </div>
          )}

          <div style={{ padding: 24 }}>
            <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>{selected.title}</h1>
            {selected.description && (
              <p className="mu" style={{ fontSize: 14, lineHeight: 1.6, marginBottom: 16 }}>
                {selected.description}
              </p>
            )}

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
              {selected.time && (
                <span style={metaPill}>
                  <Ico name="clock" size={13} style={{ color: 'var(--brand-purple)' }} /> {selected.time}
                </span>
              )}
              {selected.servings && (
                <span style={metaPill}>
                  <Ico name="users" size={13} style={{ color: 'var(--brand-purple)' }} /> {selected.servings}
                </span>
              )}
              {selected.audience && (
                <span style={{ ...metaPill, background: 'var(--primary-light)', color: 'var(--brand-purple)' }}>
                  <Ico name="user" size={13} /> {selected.audience}
                </span>
              )}
            </div>

            {selected.ingredients?.length > 0 && (
              <section style={{ marginBottom: 20 }}>
                <h3 style={sectionTitle}>
                  <Ico name="list" size={16} style={{ color: 'var(--brand-purple)' }} /> Ibikoresho
                </h3>
                <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {selected.ingredients.map((ing, i) => (
                    <li
                      key={i}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        fontSize: 14,
                        padding: 10,
                        background: 'var(--surface-2)',
                        borderRadius: 10,
                      }}
                    >
                      <Ico name="check-circle" size={14} style={{ color: 'var(--brand-purple)', flexShrink: 0 }} />
                      {ing}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {selected.steps?.length > 0 && (
              <section style={{ marginBottom: 20 }}>
                <h3 style={sectionTitle}>
                  <Ico name="edit" size={16} style={{ color: 'var(--brand-purple)' }} /> Uko uteka
                </h3>
                <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {selected.steps.map((step, i) => (
                    <li key={i} style={{ display: 'flex', gap: 12, fontSize: 14, lineHeight: 1.55 }}>
                      <span
                        style={{
                          width: 26,
                          height: 26,
                          borderRadius: '50%',
                          background: 'var(--brand-gradient)',
                          color: '#fff',
                          display: 'grid',
                          placeItems: 'center',
                          fontSize: 12,
                          fontWeight: 800,
                          flexShrink: 0,
                        }}
                      >
                        {i + 1}
                      </span>
                      <span style={{ paddingTop: 3 }}>{step}</span>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {selected.benefits?.length > 0 && (
              <section style={{ marginBottom: 20 }}>
                <h3 style={sectionTitle}>
                  <Ico name="heart" size={16} style={{ color: 'var(--brand-pink)' }} /> Inyungu
                </h3>
                <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {selected.benefits.map((b, i) => (
                    <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
                      <Ico name="check-circle" size={14} style={{ color: 'var(--success)', flexShrink: 0 }} />
                      {b}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {selected.safety && (
              <div
                style={{
                  background: 'var(--warning-bg)',
                  border: '1px solid var(--warning)',
                  borderRadius: 12,
                  padding: 14,
                  display: 'flex',
                  gap: 10,
                }}
              >
                <Ico
                  name="alert-triangle"
                  size={18}
                  style={{ color: 'var(--warning-text)', flexShrink: 0, marginTop: 2 }}
                />
                <div>
                  <b
                    style={{
                      fontSize: 13,
                      color: 'var(--warning-text)',
                      display: 'block',
                      marginBottom: 4,
                    }}
                  >
                    Icyitonderwa
                  </b>
                  <p style={{ fontSize: 13, color: 'var(--warning-text)', margin: 0, lineHeight: 1.5 }}>
                    {selected.safety}
                  </p>
                </div>
              </div>
            )}
          </div>
        </article>
      </div>
    )
  }

  // ─── LIST VIEW ───
  return (
    <>
      <div
        style={{
          background: 'var(--brand-gradient)',
          borderRadius: 20,
          padding: 24,
          color: 'white',
          marginBottom: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              background: 'rgba(255,255,255,0.2)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Ico name="salad" size={20} />
          </div>
          <div>
            <h1 style={{ color: 'white', fontSize: 22, fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>
              Imirire
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, margin: 0 }}>
              Indyo nziza ku babyeyi n'abana
            </p>
          </div>
        </div>
      </div>

      <label className="srch" style={{ marginBottom: 12 }}>
        <Ico name="search" size={18} color="var(--text-muted)" />
        <input
          placeholder="Shakisha ibiryo..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ border: 0, background: 'transparent', margin: 0, paddingLeft: 10, fontSize: 14 }}
        />
      </label>

      <div className="chips" style={{ marginBottom: 16 }}>
        {CATS.map(c => {
          const count = c.id === 'all' ? recipes.length : recipes.filter(r => r.category === c.id).length
          return (
            <button
              key={c.id}
              className={`chip ${activeCat === c.id ? 'on' : ''}`}
              onClick={() => setActiveCat(c.id)}
            >
              <Ico name={c.icon} size={14} /> {c.label}
              {count > 0 ? ` (${count})` : ''}
            </button>
          )
        })}
      </div>

      {loading && (
        <p className="mu" style={{ textAlign: 'center', padding: 32 }}>
          Turashakisha...
        </p>
      )}

      {!loading && filtered.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: 'var(--surface-2)',
              display: 'grid',
              placeItems: 'center',
              margin: '0 auto 16px',
            }}
          >
            <Ico name="salad" size={28} style={{ color: 'var(--text-muted)' }} />
          </div>
          <h3 style={{ marginBottom: 6, fontSize: 16 }}>Nta byo kurya birandikwa</h3>
          <p className="mu" style={{ fontSize: 13, maxWidth: 320, margin: '0 auto' }}>
            {search
              ? "Nta biryo bihuye n'ibyo washatse."
              : 'Umuyobozi ari kwandika ibiryo bishya. Ongera uze vuba.'}
          </p>
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: 14,
          }}
        >
          {filtered.map(r => (
            <button
              key={r.id}
              className="card interactive"
              onClick={() => setSelected(r)}
              style={{
                padding: 0,
                overflow: 'hidden',
                textAlign: 'left',
                marginBottom: 0,
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {r.image_url ? (
                <img
                  src={r.image_url}
                  alt={r.title}
                  style={{ width: '100%', height: 140, objectFit: 'cover', display: 'block' }}
                />
              ) : (
                <div
                  style={{
                    height: 140,
                    background: 'var(--brand-gradient)',
                    display: 'grid',
                    placeItems: 'center',
                    color: '#fff',
                  }}
                >
                  <Ico name="salad" size={40} />
                </div>
              )}
              <div style={{ padding: 16, flex: 1, display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ fontSize: 15, fontWeight: 800, lineHeight: 1.3, marginBottom: 6 }}>
                  {r.title}
                </h3>
                {r.description && (
                  <p
                    className="mu"
                    style={{
                      fontSize: 13,
                      lineHeight: 1.5,
                      marginBottom: 10,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {r.description}
                  </p>
                )}
                <div style={{ marginTop: 'auto', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {r.time && (
                    <span style={smallPill}>
                      <Ico name="clock" size={11} /> {r.time}
                    </span>
                  )}
                  {r.servings && (
                    <span style={smallPill}>
                      <Ico name="users" size={11} /> {r.servings}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </>
  )
}

const backBtnStyle: React.CSSProperties = {
  background: 'transparent',
  border: 0,
  color: 'var(--brand-purple)',
  fontWeight: 700,
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  marginBottom: 16,
  cursor: 'pointer',
  fontSize: 13,
  padding: 4,
}

const metaPill: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 5,
  padding: '6px 12px',
  borderRadius: 999,
  background: 'var(--surface-2)',
  fontSize: 12,
  fontWeight: 700,
}

const smallPill: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 4,
  padding: '4px 10px',
  borderRadius: 999,
  background: 'var(--surface-2)',
  fontSize: 11,
  fontWeight: 700,
}

const sectionTitle: React.CSSProperties = {
  fontSize: 15,
  fontWeight: 800,
  marginBottom: 10,
  display: 'flex',
  alignItems: 'center',
  gap: 8,
}