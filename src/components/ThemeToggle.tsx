import { useTheme } from '../lib/theme'
export default function ThemeToggle() {
  const { theme, toggle } = useTheme()
  return (
    <button type="button" className="theme-toggle" onClick={toggle} aria-label="Hindura ibara">
      {theme === 'dark' ? '☀️' : '🌙'}
    </button>
  )
}
