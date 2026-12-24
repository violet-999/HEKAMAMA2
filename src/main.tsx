import { Component, type ErrorInfo, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './theme.css'
import './styles.css'

class ErrorBoundary extends Component<
  { children: ReactNode },
  { error: Error | null; info: ErrorInfo | null }
> {
  state: { error: Error | null; info: ErrorInfo | null } = {
    error: null,
    info: null,
  }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('APP_CRASH:', error, info)
    this.setState({ error, info })
  }

  render() {
    if (this.state.error) {
      return (
        <div
          style={{
            padding: 24,
            fontFamily: 'monospace',
            whiteSpace: 'pre-wrap',
            color: '#7f1d1d',
            background: '#fff',
            minHeight: '100vh',
          }}
        >
          <h2 style={{ color: '#b91c1c' }}>Runtime error — copy this text</h2>
          <div style={{ fontWeight: 800, marginBottom: 12 }}>
            {this.state.error.message}
          </div>
          <h3>Stack</h3>
          <pre style={{ fontSize: 11, overflow: 'auto', maxHeight: 300 }}>
            {this.state.error.stack}
          </pre>
          <h3>Component stack</h3>
          <pre style={{ fontSize: 11, overflow: 'auto', maxHeight: 300 }}>
            {this.state.info?.componentStack}
          </pre>
          <button
            onClick={() => {
              localStorage.clear()
              sessionStorage.clear()
              location.reload()
            }}
            style={{ marginTop: 16, padding: '10px 16px', fontSize: 14 }}
          >
            Clear storage & reload
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
)