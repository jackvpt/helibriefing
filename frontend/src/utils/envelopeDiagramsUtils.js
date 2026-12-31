const WIDTH = 1200
const HEIGHT = 600
const MARGIN = { top: 20, right: 24, bottom: 80, left: 100 }
const TAKEOFF_POINT_SIZE = 10
const START_POINT_SIZE = 6
const LANDING_POINT_SIZE = 5
const HOIST_MOVE_POINT_SIZE = 2
const UNIT_LABELS = { millimeters: "mm", centimeters: "cm", meters: "m" }
const TAKEOFF_QUADRANTS = [
  // Quadrants top-right and bottom-left, in black
  (r) => `M0,0 L${r},0 A${r},${r} 0 0,0 0,${-r} Z`,
  (r) => `M0,0 L${-r},0 A${r},${r} 0 0,0 0,${r} Z`,
]

/** Round tick values (1, 2, 5 x 10^n) between min and max */
const getTicks = (min, max, count = 6) => {
  if (!(max > min)) return []
  const raw = (max - min) / count
  const magnitude = 10 ** Math.floor(Math.log10(raw))
  const n = raw / magnitude
  const step = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * magnitude
  const decimals = Math.max(0, -Math.floor(Math.log10(step)))
  const ticks = []
  for (
    let value = Math.ceil(min / step) * step;
    value <= max + 1e-9;
    value += step
  ) {
    ticks.push(Number(value.toFixed(decimals)))
  }
  return ticks
}

export {
  WIDTH,
  HEIGHT,
  MARGIN,
  TAKEOFF_POINT_SIZE,
  START_POINT_SIZE,
  LANDING_POINT_SIZE,
  HOIST_MOVE_POINT_SIZE,
  UNIT_LABELS,
  TAKEOFF_QUADRANTS,
  getTicks,
}