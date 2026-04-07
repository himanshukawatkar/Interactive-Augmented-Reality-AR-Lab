import { Outlet, useLocation, useNavigate } from 'react-router-dom'

export function AppShell() {
  const nav = useNavigate()
  const loc = useLocation()
  const canGoBack = loc.pathname !== '/'

  return (
    <>
      <header className="topbar">
        <div className="container topbar-inner">
          <div className="brand">
            <span>AR Electronics Lab</span>
            <span className="badge">Web • Virtual • AR</span>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {canGoBack ? (
              <button className="btn" onClick={() => nav(-1)}>
                Back
              </button>
            ) : null}
            <a className="btn" href="/" aria-label="Home">
              Home
            </a>
          </div>
        </div>
      </header>
      <main className="layout">
        <div className="container">
          <Outlet />
        </div>
      </main>
    </>
  )
}

