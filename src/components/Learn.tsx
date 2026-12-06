import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Ico } from './Icons'

const AUDIENCES = [
  { id: 'girl', label: 'Umukobwa', icon: 'barbie' },
  { id: 'preg', label: 'Utwite', icon: 'health' },
  { id: 'partner', label: 'Umugabo', icon: 'couple' },
  { id: 'post', label: 'Wabyaye', icon: 'user' },
  { id: 'family', label: 'Umuryango', icon: 'home' },
]

type Article = {
  id: string
  title: string
  body: string
  image_url?: string
  quiz_question?: string
  quiz_options?: string[]
  quiz_answer?: string
  danger_signs?: string
}

export default function Learn() {
  const [aud, setAud] = useState('girl')
  const [rows, setRows] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')

  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({})
  const [submittedQuizzes, setSubmittedQuizzes] = useState<Record<string, boolean>>({})

  useEffect(() => {
    let cancelled = false
    setLoading(true); setErr('')

    supabase
      .from('learn_articles')
      .select('*')
      .eq('audience', aud)
      .eq('lang', 'rw')
      .order('sort', { ascending: true })
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) {
          setErr(error.message)
        } else {
          setRows(data as Article[] ?? [])
        }
        setLoading(false)
      })

    return () => { cancelled = true }
  }, [aud])

  const handleOptionSelect = (articleId: string, option: string) => {
    if (submittedQuizzes[articleId]) return
    setSelectedAnswers(prev => ({ ...prev, [articleId]: option }))
  }

  const handleQuizSubmit = (articleId: string) => {
    if (!selectedAnswers[articleId]) return
    setSubmittedQuizzes(prev => ({ ...prev, [articleId]: true }))
  }

  return (
    <div style={{ paddingBottom: 40 }}>
      <div className="card" style={{ background: 'var(--surface)', textAlign: 'center', padding: '24px 16px', marginBottom: 20 }}>
        <h2 style={{ color: 'var(--accent)', marginBottom: 8 }}>KWIGA</h2>
        <p style={{ fontSize: 14, fontStyle: 'italic', color: 'var(--muted)' }}>
          "Menya, Wiyiteho, Uburenganzira bwawe." <br/>
          Learn today. Protect tomorrow.
        </p>
      </div>

      {/* 👇 The horizontal scrolling buttons */}
      <div className="chips">
        {AUDIENCES.map(a => (
          <button
            key={a.id}
            onClick={() => setAud(a.id)}
            className={`chip ${aud === a.id ? 'on' : ''}`}
          >
            <Ico name={a.icon} size={16} />
            {a.label}
          </button>
        ))}
      </div>

      {loading && <p className="mu" style={{ textAlign: 'center', marginTop: 40 }}>Turashakisha inyigisho...</p>}
      {err && <p className="mu" style={{ textAlign: 'center', color: 'red' }}>{err}</p>}
      {!loading && !err && rows.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: 32 }}>
          <p className="mu">Nta nyigisho ziraboneka muri iki cyiciro. (No lessons found in this category yet).</p>
        </div>
      )}

      {rows.map(article => (
        <div key={article.id} className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: 24 }}>
          
          {article.image_url ? (
            <img src={article.image_url} alt={article.title} style={{ width: '100%', height: 200, objectFit: 'cover' }} />
          ) : (
            <div style={{ width: '100%', height: 160, background: 'var(--surface2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)' }}>
              <Ico name="book" size={40} />
            </div>
          )}

          <div style={{ padding: 20 }}>
            <h3 style={{ fontSize: 20, marginBottom: 12, color: 'var(--text-dark)' }}>{article.title}</h3>
            <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--text-dark)', marginBottom: 20 }}>
              {article.body}
            </p>

            {article.danger_signs && (
              <div style={{ background: '#fee2e2', border: '1px solid #f87171', padding: 16, borderRadius: 12, marginBottom: 20 }}>
                <h4 style={{ color: '#991b1b', margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: 6 }}>
                  ⚠️ Igihe cyo kujya kwa muganga
                </h4>
                <p style={{ color: '#7f1d1d', fontSize: 14, margin: 0, lineHeight: 1.5 }}>
                  {article.danger_signs}
                </p>
              </div>
            )}

            {article.quiz_question && article.quiz_options && (
              <div style={{ background: 'var(--surface2)', padding: 16, borderRadius: 16 }}>
                <h4 style={{ margin: '0 0 12px 0', fontSize: 16, color: 'var(--text-dark)' }}>
                  ❓ Ikibazo: {article.quiz_question}
                </h4>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {article.quiz_options.map((option, idx) => {
                    const isSelected = selectedAnswers[article.id] === option
                    const isSubmitted = submittedQuizzes[article.id]
                    const isCorrect = option === article.quiz_answer
                    
                    let bg = 'var(--surface)'
                    let border = '1px solid var(--border)'
                    let color = 'var(--text-dark)'

                    if (isSelected && !isSubmitted) {
                      bg = 'var(--primary-light)'
                      border = '1px solid var(--accent)'
                    } else if (isSubmitted) {
                      if (isCorrect) {
                        bg = '#dcfce7'
                        border = '1px solid #10b981'
                        color = '#166534'
                      } else if (isSelected && !isCorrect) {
                        bg = '#fee2e2'
                        border = '1px solid #ef4444'
                        color = '#991b1b'
                      }
                    }

                    return (
                      <div
                        key={idx}
                        onClick={() => handleOptionSelect(article.id, option)}
                        style={{
                          padding: 12, borderRadius: 8, background: bg, border: border, color: color,
                          cursor: isSubmitted ? 'default' : 'pointer', fontSize: 14, fontWeight: 500,
                          transition: 'all 0.2s', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                        }}
                      >
                        {option}
                        {isSubmitted && isCorrect && <Ico name="check" size={16} />}
                        {isSubmitted && isSelected && !isCorrect && <span>❌</span>}
                      </div>
                    )
                  })}
                </div>

                {!submittedQuizzes[article.id] ? (
                  <button 
                    className="btn" 
                    style={{ marginTop: 16, padding: 10, opacity: selectedAnswers[article.id] ? 1 : 0.5 }}
                    disabled={!selectedAnswers[article.id]}
                    onClick={() => handleQuizSubmit(article.id)}
                  >
                    Emeza Igisubizo (Submit)
                  </button>
                ) : (
                  <p style={{ marginTop: 16, fontWeight: 'bold', color: selectedAnswers[article.id] === article.quiz_answer ? '#10b981' : '#ef4444', textAlign: 'center' }}>
                    {selectedAnswers[article.id] === article.quiz_answer ? '✅ Ni ukuri! (Correct!)' : '❌ Si ukuri. Ongera ugerageze mu yindi nyigisho.'}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}