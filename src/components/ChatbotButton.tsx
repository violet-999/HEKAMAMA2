import type { Tab } from './Home'

export default function ChatbotButton({ go }: { go: (t: Tab) => void }) {
  return (
    <button className="cb" aria-label="Fungura Umufasha w'ubuzima" onClick={() => go('ai')}>
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 3H4v6a5 5 0 0010 0V3h-2" /><path d="M9 14v1.5a4.5 4.5 0 009 0V13" /><circle cx="18" cy="11" r="2" />
      </svg>
    </button>
  )
}