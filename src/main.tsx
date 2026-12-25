import { createRoot } from 'react-dom/client'

// Global error handlers — display to page instead of crashing silently
window.addEventListener('error', (event) => {
  const root = document.getElementById('root')
  if (root && root.innerHTML.trim() === '') {
    root.innerHTML = `<div style="padding:24px;font-family:monospace;color:#b91c1c;background:#fff;min-height:100vh;white-space:pre-wrap;font-size:13px;">
      <h2>Global error</h2>
      <div>${event.error?.stack || event.message}</div>
      <div style="margin-top:12px;color:#666;">${event.filename}:${event.lineno}:${event.colno}</div>
    </div>`
  }
})

window.addEventListener('unhandledrejection', (event) => {
  const root = document.getElementById('root')
  if (root && root.innerHTML.trim() === '') {
    root.innerHTML = `<div style="padding:24px;font-family:monospace;color:#b91c1c;background:#fff;min-height:100vh;white-space:pre-wrap;font-size:13px;">
      <h2>Unhandled promise rejection</h2>
      <div>${event.reason?.stack || event.reason}</div>
    </div>`
  }
})

async function boot() {
  const root = document.getElementById('root')
  if (!root) {
    document.body.innerHTML = '<div style="padding:24px;color:red;font-family:monospace;">ERROR: #root not found in index.html</div>'
    return
  }

  try {
    // Load CSS first (dynamic import so we can catch missing files)
    await import('./theme.css')
    await import('./styles.css')

    // Load App dynamically so we catch import-chain errors
    const AppModule = await import('./App')
    const App = AppModule.default

    createRoot(root).render(<App />)
  } catch (err: any) {
    root.innerHTML = `<div style="padding:24px;font-family:monospace;color:#b91c1c;background:#fff;min-height:100vh;white-space:pre-wrap;font-size:13px;">
      <h2>BOOT ERROR</h2>
      <div style="font-weight:800;margin-bottom:12px;">${err?.message || String(err)}</div>
      <pre style="font-size:11px;overflow:auto;max-height:400px;">${err?.stack || ''}</pre>
      <p style="margin-top:16px;color:#666;">Check the terminal for Vite errors too.</p>
    </div>`
    console.error('BOOT ERROR:', err)
  }
}

boot()