import { Link, useParams } from 'react-router-dom'
import { getPractical } from '../data/practicals'

export function ModeSelectPage() {
  const { id } = useParams()
  const practical = getPractical(id)

  if (!practical) {
    return (
      <div className="panel">
        <h2 className="h1" style={{ fontSize: 26 }}>
          Practical not found
        </h2>
        <p className="p">Go back to the home page and pick 1–10.</p>
        <div style={{ marginTop: 12 }}>
          <Link className="btn primary" to="/">
            Back to list
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="two-col">
      <div className="panel">
        <h2 className="h1" style={{ fontSize: 30, marginBottom: 8 }}>
          {practical.srNo}. {practical.title}
        </h2>
        <p className="p">{practical.short}</p>

        <div style={{ marginTop: 14, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link className="btn primary" to={`/practical/${practical.id}/virtual`}>
            Virtual only (at home)
          </Link>
          <Link className="btn" to={`/practical/${practical.id}/ar`}>
            Physical + AR (scan kit)
          </Link>
        </div>

        <div style={{ marginTop: 14 }}>
          <p className="p">
            In <b>Virtual</b> mode, the kit appears directly and you connect
            wires on-screen to get outputs. In <b>Physical + AR</b>, you scan the
            real kit and see component labels + guidance overlaid.
          </p>
        </div>
      </div>

      <div className="panel">
        <p className="card-title">Kit preview</p>
        <p className="card-sub" style={{ marginBottom: 10 }}>
          (Based on the photos you provided)
        </p>
        {practical.kitImage ? (
          <img
            src={practical.kitImage}
            alt=""
            style={{
              width: '100%',
              borderRadius: 14,
              border: '1px solid var(--border)',
              display: 'block',
            }}
          />
        ) : (
          <div
            style={{
              height: 180,
              borderRadius: 14,
              border: '1px solid var(--border)',
              background: 'rgba(255,255,255,0.06)',
            }}
          />
        )}
      </div>
    </div>
  )
}

