import { Ico } from './Icons'
import type { Tab } from './Home'

const ITEMS: [Tab, string, string][] = [
  ['home', 'home', 'Ahabanza'],
  ['trk', 'barbie', 'Abakobwa'],
  ['ai', 'chat', 'Umufasha'],
  ['svc', 'moto', 'Serivisi'],
  ['learn', 'book', 'Kwiga'],
]

export default function BottomNav({ tab, go }: { tab: Tab; go: (t: Tab) => void }) {
  return (
    <nav className="bnav" aria-label="Navigation">
      {ITEMS.map(([t, ico, label]) => (
        <button
          key={t}
          className={`bnav-item ${tab === t ? 'on' : ''}`}
          onClick={() => go(t)}
        >
          {/* If the tab is Umufasha (ai), show the custom logo image */}
          {t === 'ai' ? (
            <img 
              src="/logo.png" 
              alt="Umufasha" 
              style={{ 
                width: 24, 
                height: 24, 
                objectFit: 'contain',
                opacity: tab === t ? 1 : 0.6, // Dim the logo if it's not active
                filter: tab === t ? 'none' : 'grayscale(100%)' // Optional: make it grey when inactive
              }} 
            />
          ) : (
            <Ico name={ico} size={22} strokeWidth={tab === t ? 2.5 : 1.5} />
          )}
          <span>{label}</span>
        </button>
      ))}
    </nav>
  )
}