import { useTheme } from '../lib/theme'
import { Ico } from './Icons'

export default function ThemeToggle() {
  const { theme, toggle } = useTheme()
  return (
    <button type="button" className="theme-toggle" onClick={toggle} aria-label="Hindura ibara">
      <div className="theme-toggle-icon">
        <Ico name={theme === 'dark' ? 'sun' : 'moon'} size={12} strokeWidth={2.5} />
      </div>
    </button>
  )
}