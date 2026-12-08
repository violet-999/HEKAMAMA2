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
    <nav className="bottom-nav" aria-label="Mobile Navigation">
      {ITEMS.map(([t, ico, label]) => (
        <button
          key={t}
          className={`bottom-nav-item ${tab === t ? 'on' : ''}`}
          onClick={() => go(t)}
        >
          <Ico name={ico} size={22} strokeWidth={tab === t ? 2.5 : 1.5} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  )
}