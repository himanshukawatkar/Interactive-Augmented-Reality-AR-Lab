export type Wire = { a: string; b: string }

export function normWire(w: Wire) {
  return w.a < w.b ? `${w.a}__${w.b}` : `${w.b}__${w.a}`
}

export function hasWire(wires: Wire[], a: string, b: string) {
  const key = a < b ? `${a}__${b}` : `${b}__${a}`
  return wires.some((w) => normWire(w) === key)
}

export function normalizePair(a: string, b: string) {
  return a < b ? [a, b] : [b, a]
}
