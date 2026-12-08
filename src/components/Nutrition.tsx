import { useState } from 'react'
import { Ico } from './Icons'
import { RECIPES, CATEGORIES, ARTICLES, Recipe } from '../lib/nutritionData'

export default function Nutrition() {
  const [activeCat, setActiveCat] = useState('all')
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null)

  const filteredRecipes = activeCat === 'all' ? RECIPES : RECIPES.filter(r => r.category === activeCat)

  return (
    <div style={{ paddingBottom: 40 }}>
      {/* HERO SECTION */}
      <div className="card" style={{ background: 'var(--pastel-green)', border: 'none', padding: '32px 20px', textAlign: 'center', marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, color: '#065f46', marginBottom: 8 }}>Imirire y’Umubyeyi n’Umwana</h1>
        <p style={{ fontSize: 14, color: '#047857', lineHeight: 1.5, maxWidth: 600, margin: '0 auto' }}>
          Menya uko wakurya neza mu gihe utwite, uko wonsa neza, n'uko wategurira umwana wawe ibiryo bikungahaye ku ntungamubiri.
        </p>
      </div>

      {/* SECTION 1: CATEGORIES */}
      <div className="chips" style={{ marginBottom: 20 }}>
        {CATEGORIES.map(c => (
          <button 
            key={c.id} 
            className={`chip ${activeCat === c.id ? 'on' : ''}`}
            onClick={() => setActiveCat(c.id)}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* SECTION 2: RECIPE CAROUSEL */}
      <div className="row" style={{ marginBottom: 12 }}>
        <h3 style={{ fontSize: 18 }}>Inzira z'ibiryo (Recipes)</h3>
        <span className="mu" style={{ fontSize: 12 }}>Swinga →</span>
      </div>
      
      <div className="hide-scrollbar" style={{ display: 'flex', gap: 16, overflowX: 'auto', paddingBottom: 16, scrollSnapType: 'x mandatory', marginBottom: 32 }}>
        {filteredRecipes.map(recipe => (
          <div 
            key={recipe.id} 
            onClick={() => setSelectedRecipe(recipe)}
            style={{ 
              minWidth: 240, background: 'var(--surface)', border: '1px solid var(--border)', 
              borderRadius: 20, overflow: 'hidden', cursor: 'pointer', scrollSnapAlign: 'start',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <img src={recipe.image} alt={recipe.title} style={{ width: '100%', height: 140, objectFit: 'cover' }} />
            <div style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 'bold', color: 'var(--primary)', textTransform: 'uppercase' }}>{recipe.audience}</span>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>⏱ {recipe.time}</span>
              </div>
              <h4 style={{ margin: '0 0 4px 0', fontSize: 16 }}>{recipe.title}</h4>
              <p className="mu" style={{ margin: 0, fontSize: 12, lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{recipe.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* SECTION 3: HEALTH EDUCATION */}
      <div className="row" style={{ marginBottom: 12 }}>
        <h3 style={{ fontSize: 18 }}>Menya byinshi ku mirire myiza</h3>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, marginBottom: 32 }}>
        {ARTICLES.map(a => (
          <div key={a.id} className="card" style={{ padding: 16, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ background: 'var(--primary-light)', color: 'var(--primary)', padding: 10, borderRadius: '50%', width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Ico name={a.icon} size={20} />
            </div>
            <b style={{ fontSize: 13, lineHeight: 1.3 }}>{a.title}</b>
            <p className="mu" style={{ margin: 0, fontSize: 11, lineHeight: 1.4 }}>{a.content}</p>
          </div>
        ))}
      </div>

      {/* SECTION 4: BREASTFEEDING EDUCATION */}
      <div className="row" style={{ marginBottom: 12 }}>
        <h3 style={{ fontSize: 18 }}>Konsa neza no kwita ku mwana</h3>
      </div>
      
      <div className="card" style={{ background: 'var(--pastel-lavender)', border: 'none', marginBottom: 16 }}>
        <h3 style={{ fontSize: 16, color: '#6b21a8', marginBottom: 12 }}>Ibimenyetso byerekana ko umwana ashaka konka</h3>
        <ul style={{ paddingLeft: 20, margin: 0, fontSize: 13, color: '#581c87', lineHeight: 1.6 }}>
          <li>Gufungura umunwa no kuwufunga</li>
          <li>Guhindukiza umutwe ashaka ibere</li>
          <li>Gushyira intoki mu kanwa</li>
          <li>Kwinyeganyeza no kugaragaza ko ashaka konka</li>
          <li className="font-bold">Kurira ni ikimenyetso cyanyuma cyo kunanirwa (ntutegereze ko aririra)</li>
        </ul>
      </div>

      <div className="card" style={{ background: 'var(--surface)', border: '1px solid var(--border)', marginBottom: 16 }}>
        <h3 style={{ fontSize: 16, marginBottom: 12 }}>Uko umubyeyi akwiye konsa umwana</h3>
        <ol style={{ paddingLeft: 20, margin: 0, fontSize: 13, color: 'var(--text-dark)', lineHeight: 1.6 }}>
          <li>Karaba intoki mbere yo konsa.</li>
          <li>Icara cyangwa unyereke neza.</li>
          <li>Shyira umwana ku ruhu rwawe, umutwe we n'umubiri we bigahuzwa na we.</li>
          <li>Fasha umwana afungure umunwa cyane.</li>
          <li>Reba ko afata ibere ryose, atari akanywa gusa.</li>
          <li>Reba ko umwana anywa buhoro kandi agakora ndeba (swallowing).</li>
        </ol>
      </div>

      <div className="card" style={{ background: 'var(--pastel-cream)', border: 'none', marginBottom: 16 }}>
        <h3 style={{ fontSize: 16, color: '#92400e', marginBottom: 12 }}>Ibibazo bikunze kubaho</h3>
        <p style={{ fontSize: 13, color: '#78350f', lineHeight: 1.6, margin: 0 }}>
          <b>Amabere kubyimba:</b> Konsa kenshi kandi ukoreshe ibitambaro bishyushye.<br/>
          <b>Ububabare:</b> Reba niba umwana afata ibere neza. Ntukareke konsa.<br/>
          <b>Mastitis:</b> Iyo ibere ritukura kandi rifite umuriro, jya kwa muganga vuba.
        </p>
      </div>

      {/* RECIPE MODAL */}
      {selectedRecipe && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.6)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'flex-end', padding: '10px' }}>
          <div style={{ background: 'var(--surface)', width: '100%', maxWidth: 600, borderRadius: 24, maxHeight: '90vh', overflowY: 'auto', position: 'relative', animation: 'slideUp 0.3s ease' }}>
            
            <button 
              onClick={() => setSelectedRecipe(null)}
              style={{ position: 'sticky', top: 16, left: '100%', transform: 'translateX(-100%)', background: 'rgba(0,0,0,0.5)', color: 'white', border: 0, width: 36, height: 36, borderRadius: '50%', cursor: 'pointer', zIndex: 10, marginRight: 16 }}
            >
              ✕
            </button>

            <img src={selectedRecipe.image} alt={selectedRecipe.title} style={{ width: '100%', height: 250, objectFit: 'cover', borderTopLeftRadius: 24, borderTopRightRadius: 24, marginTop: -52 }} />

            <div style={{ padding: 24 }}>
              <h2 style={{ fontSize: 22, marginBottom: 8 }}>{selectedRecipe.title}</h2>
              <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
                <span style={{ background: 'var(--primary-light)', color: 'var(--primary)', padding: '4px 12px', borderRadius: 12, fontSize: 12, fontWeight: 'bold' }}>{selectedRecipe.audience}</span>
                <span style={{ background: 'var(--surface2)', padding: '4px 12px', borderRadius: 12, fontSize: 12 }}>⏱ {selectedRecipe.time}</span>
                <span style={{ background: 'var(--surface2)', padding: '4px 12px', borderRadius: 12, fontSize: 12 }}>🍽 {selectedRecipe.servings}</span>
              </div>

              <h3 style={{ fontSize: 16, marginBottom: 8 }}>Ibyo ukeneye</h3>
              <ul style={{ paddingLeft: 20, fontSize: 14, lineHeight: 1.6, marginBottom: 20 }}>
                {selectedRecipe.ingredients.map((ing, i) => <li key={i}>{ing}</li>)}
              </ul>

              <h3 style={{ fontSize: 16, marginBottom: 8 }}>Uko bitegurwa</h3>
              <ol style={{ paddingLeft: 20, fontSize: 14, lineHeight: 1.6, marginBottom: 20 }}>
                {selectedRecipe.steps.map((step, i) => <li key={i} style={{ marginBottom: 8 }}>{step}</li>)}
              </ol>

              <h3 style={{ fontSize: 16, marginBottom: 8 }}>Ibyo bifasha umubiri</h3>
              <ul style={{ paddingLeft: 20, fontSize: 14, lineHeight: 1.6, marginBottom: 20 }}>
                {selectedRecipe.benefits.map((ben, i) => <li key={i}>{ben}</li>)}
              </ul>

              <div style={{ background: 'var(--danger-bg)', border: '1px solid var(--danger-border)', padding: 16, borderRadius: 12 }}>
                <h3 style={{ color: 'var(--danger-text)', fontSize: 15, margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Ico name="alert" size={18} /> Ibyitonderwa
                </h3>
                <p style={{ color: 'var(--danger-text)', fontSize: 13, margin: 0 }}>{selectedRecipe.safety}</p>
              </div>

              <button className="btn" style={{ marginTop: 24 }} onClick={() => setSelectedRecipe(null)}>Funga</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}