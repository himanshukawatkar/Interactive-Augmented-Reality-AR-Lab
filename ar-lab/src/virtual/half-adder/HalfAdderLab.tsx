import { useMemo, useState } from 'react'
import type { Practical } from '../../data/practicals'
import { ComponentViewer3D } from '../../components/ComponentViewer3D'
import { Modal3D } from '../../components/Modal3D'
import { VirtualKitBoard, type BoardNode, type BoardWire } from '../shared/KitBoard'
import { halfAdder, halfSubtractor, type Bit } from '../shared/digitalLogic'

type NodeId =
  | 'POWER' | 'A_SRC' | 'B_SRC'
  | 'A_IN' | 'B_IN'
  | 'HA_SUM' | 'HA_CARRY'
  | 'HS_DIFF' | 'HS_BORROW'
  | 'GND' | 'METER'

const NODES: BoardNode<NodeId>[] = [
  { id: 'POWER',     kind: 'power',  label: 'POWER',    x: 0.915, y: 0.20 },
  { id: 'A_SRC',     kind: 'source', label: 'A SRC',    x: 0.08,  y: 0.35 },
  { id: 'B_SRC',     kind: 'source', label: 'B SRC',    x: 0.08,  y: 0.55 },
  { id: 'A_IN',      kind: 'socket', label: 'A IN',     x: 0.40,  y: 0.35 },
  { id: 'B_IN',      kind: 'socket', label: 'B IN',     x: 0.40,  y: 0.55 },
  { id: 'HA_SUM',    kind: 'output', label: 'HA SUM',   x: 0.76,  y: 0.28 },
  { id: 'HA_CARRY',  kind: 'output', label: 'HA CARRY', x: 0.76,  y: 0.42 },
  { id: 'HS_DIFF',   kind: 'output', label: 'HS DIFF',  x: 0.76,  y: 0.58 },
  { id: 'HS_BORROW', kind: 'output', label: 'HS BORROW',x: 0.76,  y: 0.72 },
  { id: 'GND',       kind: 'ground', label: 'GND',      x: 0.88,  y: 0.72 },
  { id: 'METER',     kind: 'meter',  label: 'METER',    x: 0.88,  y: 0.84 },
]

const STEPS = [
  { id: 'power',    title: 'Power ON',                description: 'Turn the trainer power ON.',                                  requiredWires: [] as { a: NodeId; b: NodeId }[] },
  { id: 'patch-a',  title: 'Patch A source to A input', description: 'Connect A SRC to A IN.',                                  requiredWires: [{ a: 'A_SRC', b: 'A_IN' }] as { a: NodeId; b: NodeId }[] },
  { id: 'patch-b',  title: 'Patch B source to B input', description: 'Connect B SRC to B IN.',                                  requiredWires: [{ a: 'B_SRC', b: 'B_IN' }] as { a: NodeId; b: NodeId }[] },
  { id: 'meter-gnd',title: 'Connect METER to GND',    description: 'Connect METER to GND as the reference.',                     requiredWires: [{ a: 'METER', b: 'GND' }] as { a: NodeId; b: NodeId }[] },
  { id: 'observe',  title: 'Toggle inputs, verify outputs', description: 'Toggle A and B through all 4 combinations. Verify SUM, CARRY, DIFF, BORROW.', requiredWires: [] as { a: NodeId; b: NodeId }[] },
] as const

function norm(a: NodeId, b: NodeId) { return a < b ? `${a}__${b}` : `${b}__${a}` }
function hasW(wires: { a: NodeId; b: NodeId }[], a: NodeId, b: NodeId) {
  return wires.some((w) => norm(w.a, w.b) === norm(a, b))
}

function haUnderlay(opts: {
  powerOn: boolean; A: Bit; B: Bit; connected: boolean
  haSum: Bit; haCarry: Bit; hsDiff: Bit; hsBorrow: Bit
}) {
  const { powerOn, A, B, connected, haSum, haCarry, hsDiff, hsBorrow } = opts
  const bit = (v: Bit) => v ? '1' : '0'
  const col = (v: Bit) => v ? 'rgba(34,211,238,0.95)' : 'rgba(239,68,68,0.85)'
  return (
    <>
      <rect x="12" y="12" width="976" height="626" rx="22" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.14)" />
      <text x="500" y="52" textAnchor="middle" fontSize="20" fill="rgba(255,255,255,0.85)" fontWeight="800">HALF ADDER & HALF SUBTRACTOR</text>
      {/* power */}
      <g>
        <rect x="872" y="82" width="86" height="106" rx="12" fill="rgba(0,0,0,0.35)" stroke="rgba(255,255,255,0.16)" />
        <text x="915" y="108" textAnchor="middle" fontSize="14" fill="rgba(255,255,255,0.75)" fontWeight="700">POWER</text>
        <rect x="895" y="116" width="40" height="56" rx="8" fill={powerOn ? 'rgba(34,211,238,0.30)' : 'rgba(239,68,68,0.22)'} stroke="rgba(255,255,255,0.18)" />
        <circle cx="915" cy={powerOn ? 135 : 156} r="10" fill="rgba(255,255,255,0.55)" />
        <text x="915" y="196" textAnchor="middle" fontSize="13" fill="rgba(255,255,255,0.7)">{powerOn ? 'ON' : 'OFF'}</text>
      </g>
      {/* Input display */}
      <g>
        <rect x="60" y="120" width="200" height="110" rx="12" fill="rgba(0,0,0,0.35)" stroke="rgba(255,255,255,0.14)" />
        <text x="160" y="146" textAnchor="middle" fontSize="14" fill="rgba(255,255,255,0.7)" fontWeight="700">INPUTS</text>
        {[A, B].map((v, i) => (
          <g key={i}>
            <circle cx={100 + i * 120} cy="185" r="24" fill={connected && v ? 'rgba(34,211,238,0.35)' : 'rgba(0,0,0,0.3)'} stroke={connected && v ? 'rgba(34,211,238,0.8)' : 'rgba(255,255,255,0.2)'} strokeWidth="2" />
            <text x={100 + i * 120} y="191" textAnchor="middle" fontSize="18" fill="rgba(255,255,255,0.9)" fontWeight="800">{connected ? bit(v) : '?'}</text>
            <text x={100 + i * 120} y="216" textAnchor="middle" fontSize="13" fill="rgba(255,255,255,0.6)">{i === 0 ? 'A' : 'B'}</text>
          </g>
        ))}
      </g>
      {/* Half Adder block */}
      <g>
        <rect x="300" y="120" width="260" height="160" rx="12" fill="rgba(124,58,237,0.10)" stroke="rgba(124,58,237,0.4)" strokeWidth="2" />
        <text x="430" y="150" textAnchor="middle" fontSize="15" fill="rgba(124,58,237,0.9)" fontWeight="700">HALF ADDER</text>
        <text x="430" y="172" textAnchor="middle" fontSize="11" fill="rgba(255,255,255,0.45)">SUM = A⊕B   CARRY = A·B</text>
        <g>
          <text x="340" y="210" fontSize="13" fill="rgba(255,255,255,0.65)">SUM</text>
          <circle cx="420" cy="204" r="20" fill={connected && haSum ? 'rgba(34,211,238,0.3)' : 'rgba(0,0,0,0.3)'} stroke={connected && haSum ? 'rgba(34,211,238,0.8)' : 'rgba(255,255,255,0.2)'} strokeWidth="2" />
          <text x="420" y="210" textAnchor="middle" fontSize="16" fill={col(haSum)} fontWeight="800">{connected ? bit(haSum) : '?'}</text>
          <text x="470" y="210" fontSize="13" fill="rgba(255,255,255,0.65)">CARRY</text>
          <circle cx="548" cy="204" r="20" fill={connected && haCarry ? 'rgba(34,211,238,0.3)' : 'rgba(0,0,0,0.3)'} stroke={connected && haCarry ? 'rgba(34,211,238,0.8)' : 'rgba(255,255,255,0.2)'} strokeWidth="2" />
          <text x="548" y="210" textAnchor="middle" fontSize="16" fill={col(haCarry)} fontWeight="800">{connected ? bit(haCarry) : '?'}</text>
        </g>
      </g>
      {/* Half Subtractor block */}
      <g>
        <rect x="300" y="310" width="260" height="160" rx="12" fill="rgba(34,211,238,0.08)" stroke="rgba(34,211,238,0.35)" strokeWidth="2" />
        <text x="430" y="340" textAnchor="middle" fontSize="15" fill="rgba(34,211,238,0.9)" fontWeight="700">HALF SUBTRACTOR</text>
        <text x="430" y="362" textAnchor="middle" fontSize="11" fill="rgba(255,255,255,0.45)">DIFF = A⊕B   BORROW = A'·B</text>
        <g>
          <text x="340" y="400" fontSize="13" fill="rgba(255,255,255,0.65)">DIFF</text>
          <circle cx="418" cy="394" r="20" fill={connected && hsDiff ? 'rgba(34,211,238,0.3)' : 'rgba(0,0,0,0.3)'} stroke={connected && hsDiff ? 'rgba(34,211,238,0.8)' : 'rgba(255,255,255,0.2)'} strokeWidth="2" />
          <text x="418" y="400" textAnchor="middle" fontSize="16" fill={col(hsDiff)} fontWeight="800">{connected ? bit(hsDiff) : '?'}</text>
          <text x="468" y="400" fontSize="13" fill="rgba(255,255,255,0.65)">BORROW</text>
          <circle cx="556" cy="394" r="20" fill={connected && hsBorrow ? 'rgba(34,211,238,0.3)' : 'rgba(0,0,0,0.3)'} stroke={connected && hsBorrow ? 'rgba(34,211,238,0.8)' : 'rgba(255,255,255,0.2)'} strokeWidth="2" />
          <text x="556" y="400" textAnchor="middle" fontSize="16" fill={col(hsBorrow)} fontWeight="800">{connected ? bit(hsBorrow) : '?'}</text>
        </g>
      </g>
    </>
  )
}

const COMBOS: [Bit, Bit][] = [[0, 0], [0, 1], [1, 0], [1, 1]]

export function VirtualHalfAdderLab({ practical }: { practical: Practical }) {
  const [powerOn, setPowerOn] = useState(false)
  const [wires, setWires] = useState<{ a: NodeId; b: NodeId }[]>([])
  const [wireStart, setWireStart] = useState<NodeId | null>(null)
  const [stepIdx, setStepIdx] = useState(0)
  const [A, setA] = useState<Bit>(0)
  const [B, setB] = useState<Bit>(0)
  const [hotspotOpen, setHotspotOpen] = useState<null | { label: string; description: string }>(null)
  const [samples, setSamples] = useState<{ A: Bit; B: Bit; sum: Bit; carry: Bit; diff: Bit; borrow: Bit }[]>([])

  const normW = (w: { a: NodeId; b: NodeId }) => norm(w.a, w.b)
  const step = STEPS[stepIdx]

  const connected = useMemo(() => {
    return powerOn && hasW(wires, 'A_SRC', 'A_IN') && hasW(wires, 'B_SRC', 'B_IN')
  }, [powerOn, wires])

  const ha = useMemo(() => connected ? halfAdder(A, B) : { sum: 0 as Bit, carry: 0 as Bit }, [A, B, connected])
  const hs = useMemo(() => connected ? halfSubtractor(A, B) : { diff: 0 as Bit, borrow: 0 as Bit }, [A, B, connected])

  const stepDone = useMemo(() => {
    if (step.id === 'power') return powerOn
    return step.requiredWires.every((w) => hasW(wires, w.a, w.b))
  }, [powerOn, step, wires])

  const highlighted = useMemo(() => {
    const req = step.requiredWires[0]
    if (!req) return { nodes: ['POWER' as NodeId] }
    return { from: req.a, to: req.b, nodes: [req.a, req.b] as NodeId[] }
  }, [step])

  const boardWires: BoardWire<NodeId>[] = useMemo(() =>
    wires.map((w) => ({ a: w.a, b: w.b, status: 'ok' as const })), [wires])

  const onNodeClick = (id: NodeId) => {
    if (id === 'POWER') { setPowerOn((v) => !v); return }
    if (wireStart === null) { setWireStart(id); return }
    if (wireStart === id) { setWireStart(null); return }
    const w = { a: wireStart, b: id }
    const k = normW(w)
    setWires((prev) => (prev.some((x) => normW(x) === k) ? prev : [...prev, w]))
    setWireStart(null)
  }

  const bit = (v: Bit) => v ? '1' : '0'

  return (
    <div className="two-col">
      <VirtualKitBoard<NodeId>
        title={`Virtual Digital Lab — ${practical.title}`}
        nodes={NODES} wires={boardWires} selectedStart={wireStart}
        highlighted={highlighted} onNodeClick={onNodeClick}
        onWireRemove={(w) => setWires((prev) => prev.filter((x) => normW(x) !== normW({ a: w.a, b: w.b })))}
        underlay={haUnderlay({ powerOn, A, B, connected, haSum: ha.sum, haCarry: ha.carry, hsDiff: hs.diff, hsBorrow: hs.borrow })}
      />
      <div className="panel">
        <h2 className="h1" style={{ fontSize: 24, margin: 0 }}>Practical #{practical.srNo} — Half Adder & Half Subtractor</h2>
        <p className="p" style={{ marginTop: 8 }}>Toggle A and B. Verify SUM/CARRY (adder) and DIFF/BORROW (subtractor) for all input combinations.</p>

        <div style={{ marginTop: 12 }} className="panel">
          <div className="row"><p className="card-title">Guide</p><span className="pill">Step {stepIdx + 1}/{STEPS.length}</span></div>
          <p className="p" style={{ marginTop: 8 }}><b>{step.title}</b>: {step.description}</p>
          <div style={{ marginTop: 10, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn" disabled={stepIdx === 0} onClick={() => setStepIdx((v) => Math.max(0, v - 1))}>Previous</button>
            <button className="btn" disabled={!step.requiredWires[0] || stepDone} onClick={() => step.requiredWires[0] && setWireStart(step.requiredWires[0].a)}>Show connection</button>
            <button className="btn primary" disabled={!stepDone} onClick={() => setStepIdx((v) => Math.min(STEPS.length - 1, v + 1))}>Next</button>
          </div>
        </div>

        <div style={{ marginTop: 12 }} className="panel">
          <p className="card-title">Input toggles</p>
          <div style={{ display: 'flex', gap: 12, marginTop: 10 }}>
            <button className="btn primary" disabled={!powerOn} onClick={() => setA((v) => (v ? 0 : 1) as Bit)} style={{ minWidth: 80, fontFamily: 'ui-monospace,monospace', fontSize: 20 }}>A = {bit(A)}</button>
            <button className="btn primary" disabled={!powerOn} onClick={() => setB((v) => (v ? 0 : 1) as Bit)} style={{ minWidth: 80, fontFamily: 'ui-monospace,monospace', fontSize: 20 }}>B = {bit(B)}</button>
          </div>
        </div>

        <div style={{ marginTop: 12 }} className="panel">
          <p className="card-title">Live outputs</p>
          <div style={{ display: 'grid', gap: 6, marginTop: 10 }}>
            <p className="card-title" style={{ fontSize: 12, opacity: 0.7 }}>Half Adder (A + B)</p>
            <div className="row"><span className="pill">SUM = A⊕B</span><span className="pill" style={{ fontFamily: 'ui-monospace,monospace', fontSize: 18, fontWeight: 800, color: ha.sum ? 'rgba(34,211,238,0.95)' : 'rgba(239,68,68,0.85)' }}>{connected ? bit(ha.sum) : '—'}</span></div>
            <div className="row"><span className="pill">CARRY = A·B</span><span className="pill" style={{ fontFamily: 'ui-monospace,monospace', fontSize: 18, fontWeight: 800, color: ha.carry ? 'rgba(34,211,238,0.95)' : 'rgba(239,68,68,0.85)' }}>{connected ? bit(ha.carry) : '—'}</span></div>
            <p className="card-title" style={{ fontSize: 12, opacity: 0.7, marginTop: 8 }}>Half Subtractor (A − B)</p>
            <div className="row"><span className="pill">DIFF = A⊕B</span><span className="pill" style={{ fontFamily: 'ui-monospace,monospace', fontSize: 18, fontWeight: 800, color: hs.diff ? 'rgba(34,211,238,0.95)' : 'rgba(239,68,68,0.85)' }}>{connected ? bit(hs.diff) : '—'}</span></div>
            <div className="row"><span className="pill">BORROW = A'·B</span><span className="pill" style={{ fontFamily: 'ui-monospace,monospace', fontSize: 18, fontWeight: 800, color: hs.borrow ? 'rgba(34,211,238,0.95)' : 'rgba(239,68,68,0.85)' }}>{connected ? bit(hs.borrow) : '—'}</span></div>
          </div>
        </div>

        <div style={{ marginTop: 12 }} className="panel">
          <p className="card-title">Full truth table</p>
          <div style={{ marginTop: 10, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, fontFamily: 'ui-monospace,monospace' }}>
              <thead>
                <tr>{['A','B','SUM','CARRY','DIFF','BORROW'].map((h) => (
                  <th key={h} style={{ padding: '4px 8px', borderBottom: '1px solid var(--border)', color: 'var(--muted)', fontWeight: 700 }}>{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {COMBOS.map(([a, b]) => {
                  const rha = halfAdder(a, b); const rhs = halfSubtractor(a, b)
                  const isCurrent = connected && A === a && B === b
                  return (
                    <tr key={`${a}${b}`} style={{ background: isCurrent ? 'rgba(34,211,238,0.08)' : undefined }}>
                      {[a, b, rha.sum, rha.carry, rhs.diff, rhs.borrow].map((v, i) => (
                        <td key={i} style={{ padding: '4px 8px', textAlign: 'center', color: v ? 'rgba(34,211,238,0.9)' : 'rgba(239,68,68,0.8)', fontWeight: 700 }}>{bit(v as Bit)}</td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div style={{ marginTop: 12 }} className="panel">
          <div className="row">
            <p className="card-title">Observation table</p>
            <button className="btn primary" disabled={!connected} onClick={() => setSamples((prev) => [...prev, { A, B, sum: ha.sum, carry: ha.carry, diff: hs.diff, borrow: hs.borrow }])}>Add reading</button>
            <button className="btn" disabled={samples.length === 0} onClick={() => setSamples([])}>Clear</button>
          </div>
          {samples.length > 0 && (
            <div style={{ marginTop: 8, display: 'grid', gap: 4 }}>
              {samples.slice(-6).map((s, i) => (
                <div key={i} className="row" style={{ fontSize: 12 }}>
                  <span className="pill">A={bit(s.A)} B={bit(s.B)}</span>
                  <span className="pill">S={bit(s.sum)} C={bit(s.carry)}</span>
                  <span className="pill">D={bit(s.diff)} Bo={bit(s.borrow)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ marginTop: 12 }}>
          <p className="card-title">3D components</p>
          <div style={{ marginTop: 10, display: 'flex', gap: 10 }}>
            <button className="btn" onClick={() => setHotspotOpen({ label: 'XOR Gate', description: 'Half adder and subtractor both use XOR gates to compute SUM/DIFF.' })}>XOR Gate</button>
            <button className="btn" onClick={() => setHotspotOpen({ label: 'AND / NOT Gates', description: 'CARRY = A·B uses AND. BORROW = A\'·B uses NOT and AND.' })}>AND/NOT</button>
          </div>
        </div>
      </div>
      {hotspotOpen && (
        <Modal3D title={hotspotOpen.label} onClose={() => setHotspotOpen(null)}>
          <p className="p" style={{ marginBottom: 10 }}>{hotspotOpen.description}</p>
          <ComponentViewer3D kind="xor" />
        </Modal3D>
      )}
    </div>
  )
}
