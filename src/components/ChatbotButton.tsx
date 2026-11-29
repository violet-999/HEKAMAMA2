import { useState } from 'react'
import type { Tab } from './Home'
// Placeholder: the real chatbot will be built later.
export default function ChatbotButton({ go }: { go: (t: Tab) => void }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      {open && (
        <div className="cbp" role="dialog" aria-label="Chatbot">
          <b>HekaMama chatbot</b>
          <p className="mu">Coming soon. For now you can use the health assistant. In an emergency call SAMU 912 or 114 (verify locally).</p>
          <button className="btn sm" onClick={() => { setOpen(false); go('ai') }}>Open assistant</button>
        </div>
      )}
      <button className="cb" aria-label="Open chatbot" onClick={() => setOpen(!open)}>
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 3H4v6a5 5 0 0010 0V3h-2" /><path d="M9 14v1.5a4.5 4.5 0 009 0V13" /><circle cx="18" cy="11" r="2" /></svg>
      </button>
    </>
  )
}
