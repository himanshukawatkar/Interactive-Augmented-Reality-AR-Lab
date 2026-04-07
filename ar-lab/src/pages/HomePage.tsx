import { Link } from 'react-router-dom'
import { PRACTICALS } from '../data/practicals'

export function HomePage() {
  return (
    <>
      <section className="hero">
        <div>
          <h1 className="h1">Choose a practical (1–10)</h1>
          <p className="p">
            Pick an experiment, then choose <span className="kbd">Virtual</span>{' '}
            or <span className="kbd">Physical + AR</span>.
          </p>
        </div>
        <div className="panel">
          <div className="row">
            <span className="pill">Mobile friendly</span>
            <span className="pill">Guided steps</span>
            <span className="pill">3D component popups</span>
          </div>
          <p className="p" style={{ marginTop: 10 }}>
            For AR scanning, the app uses image-tracking targets (MindAR). A
            target file can be generated from your kit photo.
          </p>
        </div>
      </section>

      <section className="grid">
        {PRACTICALS.map((p) => (
          <div className="card" key={p.id}>
            {p.kitImage ? (
              <img className="thumb" src={p.kitImage} alt="" />
            ) : (
              <div
                className="thumb"
                style={{
                  background:
                    'linear-gradient(135deg, rgba(124,58,237,0.22), rgba(34,211,238,0.14))',
                }}
              />
            )}
            <div className="card-body">
              <p className="card-title">
                {p.srNo}. {p.title}
              </p>
              <p className="card-sub">{p.short}</p>
              <div className="card-actions">
                <Link className="btn primary" to={`/practical/${p.id}/mode`}>
                  Open
                </Link>
                <span className="pill">
                  {p.status === 'ready'
                    ? 'ready'
                    : p.status === 'template'
                      ? 'template'
                      : 'coming soon'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </section>
    </>
  )
}

