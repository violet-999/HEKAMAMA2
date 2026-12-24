import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Ico } from './Icons'

type Category = {
  id: string
  name_rw: string
  name_en: string | null
  icon: string
  color: string
  sort_order: number
}

type Article = {
  id: string
  category_id: string | null
  title_rw: string
  title_en: string | null
  body_rw: string | null
  body_en: string | null
  media_url: string | null
  media_type: 'image' | 'video' | 'none' | null
  audience: string[]
  stage: string | null
  status: string
  clinical_review: boolean
  published_at: string | null
  created_at: string
}

export default function Learn() {
  const [loading, setLoading] = useState(true)
  const [categories, setCategories] = useState<Category[]>([])
  const [articles, setArticles] = useState<Article[]>([])
  const [activeCat, setActiveCat] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Article | null>(null)

  useEffect(() => {
    (async () => {
      const [catsRes, artsRes] = await Promise.all([
        supabase
          .from('content_categories')
          .select('id,name_rw,name_en,icon,color,sort_order')
          .eq('is_active', true)
          .order('sort_order'),
        supabase
          .from('educational_content')
          .select('*')
          .eq('status', 'published')
          .order('published_at', { ascending: false })
          .limit(200),
      ])

      if (catsRes.data) setCategories(catsRes.data as Category[])
      if (artsRes.data) setArticles(artsRes.data as Article[])
      setLoading(false)
    })()
  }, [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return articles.filter(a => {
      if (activeCat !== 'all' && a.category_id !== activeCat) return false
      if (q) {
        const hay = (a.title_rw + ' ' + (a.title_en || '') + ' ' + (a.body_rw || '')).toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [articles, activeCat, search])

  const getCategory = (id: string | null) => categories.find(c => c.id === id)

  // ─── DETAIL VIEW ───
  if (selected) {
    const cat = getCategory(selected.category_id)
    const hasMedia = selected.media_url && selected.media_type && selected.media_type !== 'none'

    return (
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        <button onClick={() => setSelected(null)} style={backBtnStyle}>
          <Ico name="arrow-left" size={16} /> Subira
        </button>

        <article className="card" style={{ padding: 0, overflow: 'hidden' }}>
          {hasMedia && selected.media_type === 'image' && (
            <img
              src={selected.media_url!}
              alt={selected.title_rw}
              style={{ width: '100%', maxHeight: 400, objectFit: 'cover', display: 'block' }}
            />
          )}
          {hasMedia && selected.media_type === 'video' && (
            <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, background: '#000' }}>
              {selected.media_url!.includes('youtube') || selected.media_url!.includes('youtu.be') ? (
                <iframe
                  src={selected.media_url!
                    .replace('watch?v=', 'embed/')
                    .replace('youtu.be/', 'youtube.com/embed/')}
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
                  allowFullScreen
                />
              ) : (
                <video
                  src={selected.media_url!}
                  controls
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
                />
              )}
            </div>
          )}

          <div style={{ padding: 24 }}>
            {cat && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 12,
                  fontWeight: 700,
                  padding: '4px 10px',
                  borderRadius: 999,
                  background: `${cat.color}20`,
                  color: cat.color,
                  marginBottom: 12,
                }}
              >
                <Ico name={cat.icon} size={12} /> {cat.name_rw}
              </span>
            )}

            <h1 style={{ fontSize: 24, fontWeight: 800, lineHeight: 1.25, marginBottom: 12 }}>
              {selected.title_rw}
            </h1>

            <div
              className="mu"
              style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 20, fontSize: 12 }}
            >
              {selected.published_at && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Ico name="calendar" size={12} />
                  {new Date(selected.published_at).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              )}
              {selected.clinical_review && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    color: 'var(--success)',
                    fontWeight: 700,
                  }}
                >
                  <Ico name="shield-check" size={12} /> Byemejwe n'umuganga
                </span>
              )}
            </div>

            {selected.body_rw && (
              <div
                style={{
                  fontSize: 15,
                  lineHeight: 1.7,
                  color: 'var(--text-dark)',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {selected.body_rw}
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
      {/* Hero */}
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
            <Ico name="book" size={20} />
          </div>
          <div>
            <h1 style={{ color: 'white', fontSize: 22, fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>
              Kwiga
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, margin: 0 }}>
              Inyigisho z'ubuzima bw'umubyeyi n'umwana
            </p>
          </div>
        </div>
      </div>

      {/* Search */}
      <label className="srch" style={{ marginBottom: 12 }}>
        <Ico name="search" size={18} color="var(--text-muted)" />
        <input
          placeholder="Shakisha inyigisho..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ border: 0, background: 'transparent', margin: 0, paddingLeft: 10, fontSize: 14 }}
        />
      </label>

      {/* Category chips */}
      <div className="chips" style={{ marginBottom: 16 }}>
        <button
          className={`chip ${activeCat === 'all' ? 'on' : ''}`}
          onClick={() => setActiveCat('all')}
        >
          <Ico name="list" size={14} /> Byose ({articles.length})
        </button>
        {categories.map(c => {
          const count = articles.filter(a => a.category_id === c.id).length
          return (
            <button
              key={c.id}
              className={`chip ${activeCat === c.id ? 'on' : ''}`}
              onClick={() => setActiveCat(c.id)}
            >
              <Ico name={c.icon} size={14} /> {c.name_rw}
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

      {/* Empty state */}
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
            <Ico name="book" size={28} style={{ color: 'var(--text-muted)' }} />
          </div>
          <h3 style={{ marginBottom: 6, fontSize: 16 }}>Nta nyigisho zirahari</h3>
          <p className="mu" style={{ fontSize: 13, maxWidth: 320, margin: '0 auto' }}>
            {search
              ? "Nta nyigisho zihuye n'ibyo washatse. Gerageza andi majwi."
              : 'Umuyobozi ari kwandika inyigisho nshya. Ongera uze vuba.'}
          </p>
        </div>
      )}

      {/* Article grid */}
      {!loading && filtered.length > 0 && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: 14,
          }}
        >
          {filtered.map(a => {
            const cat = getCategory(a.category_id)
            const color = cat?.color || '#6366F1'
            return (
              <button
                key={a.id}
                className="card interactive"
                onClick={() => setSelected(a)}
                style={{
                  padding: 0,
                  overflow: 'hidden',
                  textAlign: 'left',
                  marginBottom: 0,
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div style={{ height: 4, background: color }} />
                <div style={{ padding: 18, flex: 1, display: 'flex', flexDirection: 'column' }}>
                  {cat && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: 11,
                        fontWeight: 700,
                        padding: '3px 8px',
                        borderRadius: 999,
                        background: `${cat.color}20`,
                        color: cat.color,
                        marginBottom: 10,
                        alignSelf: 'flex-start',
                      }}
                    >
                      <Ico name={cat.icon} size={11} /> {cat.name_rw}
                    </span>
                  )}
                  <h3
                    style={{
                      fontSize: 15,
                      fontWeight: 800,
                      lineHeight: 1.35,
                      marginBottom: 8,
                      color: 'var(--text-dark)',
                    }}
                  >
                    {a.title_rw}
                  </h3>
                  {a.body_rw && (
                    <p
                      className="mu"
                      style={{
                        fontSize: 13,
                        lineHeight: 1.5,
                        marginBottom: 12,
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {a.body_rw}
                    </p>
                  )}
                  <div
                    style={{
                      marginTop: 'auto',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: 12,
                      fontWeight: 700,
                      color: 'var(--brand-purple)',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      Soma <Ico name="arrow-right" size={12} />
                    </span>
                    {a.clinical_review && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          color: 'var(--success)',
                        }}
                        title="Byemejwe n'umuganga"
                      >
                        <Ico name="shield-check" size={13} />
                      </span>
                    )}
                  </div>
                </div>
              </button>
            )
          })}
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