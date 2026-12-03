import { Ico } from './Icons'
import type { Tab } from './Home'

const ITEMS: [Tab, string, string][] = [
  ['home',  'home',   'Ahabanza'],
  ['trk',   'barbie', 'Abakobwa'],
  ['bp',    'health', 'Inda'],
  ['ai',    'couple', 'Umufasha'],
  ['svc',   'moto',   'Serivisi'],
  ['learn', 'book',   'Kwiga'],
  ['me',    'user',   'Umwirondoro'],
]

export default function BottomNav({ tab, go }: { tab: Tab; go: (t: Tab) => void }) {
  return (
    <nav className="bnav" aria-label="Ibice by'iyi porogaramu">
      {ITEMS.map(([t, ico, label]) => (
        <button
          key={t}
          className={tab === t ? 'on' : ''}
          onClick={() => go(t)}
          aria-label={label}
          aria-current={tab === t ? 'page' : undefined}
        >
          <Ico name={ico} size={20} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  )
}