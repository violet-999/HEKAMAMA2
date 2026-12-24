import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Ico } from './Icons'

type Article = {
  id: string
  category_id: string | null
  title_rw: string
  body_rw: string | null
  media_url: string | null
  media_type: 'image' | 'video' | 'none' | null
  clinical_review: boolean
  published_at: string | null
}

const TOPICS = [
  { id: 'menstruation', label: 'Kumva imihango', icon: 'droplet' },
  { id: 'cycle', label: 'Uruzinduko', icon: 'refresh' },
  { id: 'puberty', label: 'Gukura', icon: 'sparkles' },
  { id: 'hygiene', label: 'Isuku', icon: 'water' },
  { id: 'reproductive', label: 'Imyororokere', icon: 'heart' },
  { id: 'abnormal', label: 'Bidasanzwe', icon: 'alert-triangle' },
  { id: 'nutrition', label: 'Imirire', icon: 'salad' },
  { id: 'ovulation', label: 'Gusama', icon: 'star' },
  { id: 'when_to_seek', label: 'Kwa muganga', icon: 'health' },
]

export default function CycleEducation() {
  const [loading, setLoading] = useState(true)
  const [articles, setArticles] = useState<Article[]>([])
  const [selected, setSelected] = useState<Article | null>(null)

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('educational_content')
        .select('id, category_id, title_rw, body_rw, media_url, media_type, clinical_review, published_at')
        .eq('status', 'published')
        .in('category_id', ['adolescent', 'general'])
        .order('published_at', { ascending: false })
        .limit(100)
      if (data) setArticles(data as Article[])
      setLoading(false)
    })()
  }, [])

  if (selected) {
    return (
      <div>
        <button
          onClick={() => setSelected(null)}
          style={{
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
          }}
        >
          <Ico name="arrow-left" size={16} /> Subira
        </button>

        <article className="card" style={{ padding: 0, overflow: 'hidden' }}>
          {selected.media_url && selected.media_type === 'image' && (
            <img
              src={selected.media_url}
              alt={selected.title_rw}
              style={{ width: '100%', maxHeight: 340, objectFit: 'cover', display: 'block' }}
            />
          )}
          {selected.media_url && selected.media_type === 'video' && (
            <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, background: '#000' }}>
              <iframe
                src={selected.media_url
                  .replace('watch?v=', 'embed/')
                  .replace('youtu.be/', 'youtube.com/embed/')}
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
                allowFullScreen
              />
            </div>
          )}
          <div style={{ padding: 22 }}>
            <h1 style={{ fontSize: 21, fontWeight: 800, marginBottom: 10, lineHeight: 1.25 }}>
              {selected.title_rw}
            </h1>
            {selected.clinical_review && (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  fontSize: 11,
                  fontWeight: 700,
                  color: 'var(--success)',
                  marginBottom: 14,
                }}
              >
                <Ico name="shield-check" size={12} /> Byemejwe n'umuganga
              </div>
            )}
            {selected.body_rw && (
              <div style={{ fontSize: 15, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
                {selected.body_rw}
              </div>
            )}
          </div>
        </article>
      </div>
    )
  }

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
              borderRadius: 14,
              background: 'rgba(255,255,255,0.2)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Ico name="book" size={22} />
          </div>
          <div>
            <h2 style={{ color: 'white', fontSize: 17, margin: 0, fontWeight: 800 }}>
              Wiga ku buzima bwawe
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12.5, margin: 0 }}>
              Inyigisho z’ubuzima bw’imyororokere
            </p>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
        {TOPICS.map(t => (
          <div
            key={t.id}
            className="chip"
            style={{ cursor: 'default', fontSize: 11, padding: '5px 10px' }}
          >
            <Ico name={t.icon} size={12} /> {t.label}
          </div>
        ))}
      </div>

      {loading && (
        <p className="mu" style={{ textAlign: 'center', padding: 32 }}>
          Turashakisha...
        </p>
      )}

      {!loading && articles.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <Ico name="book" size={40} style={{ color: 'var(--text-muted)', margin: '0 auto 12px' }} />
          <h3 style={{ fontSize: 15, marginBottom: 6 }}>Nta nyigisho zirahari</h3>
          <p className="mu" style={{ fontSize: 13, maxWidth: 300, margin: '0 auto' }}>
            Umuyobozi ari kwandika inyigisho ku buzima bw’abakobwa.
          </p>
        </div>
      )}

      {!loading && articles.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {articles.map(a => (
            <button
              key={a.id}
              className="card interactive"
              onClick={() => setSelected(a)}
              style={{ padding: 16, textAlign: 'left', marginBottom: 0 }}
            >
              <div className="row" style={{ marginBottom: 6 }}>
                <b style={{ fontSize: 14, flex: 1 }}>{a.title_rw}</b>
                <Ico name="arrow-right" size={16} style={{ color: 'var(--text-muted)' }} />
              </div>
              {a.body_rw && (
                <p
                  className="mu"
                  style={{
                    fontSize: 12.5,
                    lineHeight: 1.5,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {a.body_rw}
                </p>
              )}
            </button>
          ))}
        </div>
      )}
    </>
  )
}