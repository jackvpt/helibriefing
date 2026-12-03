// Styles
import "./EnvelopeDiagram.scss"

import { useId } from "react"
import { isPointInPolygon } from "../../../models/AircraftTypeModel"

const WIDTH = 640
const HEIGHT = 420
const MARGIN = { top: 20, right: 24, bottom: 56, left: 72 }
const CROSS_SIZE = 6

const UNIT_LABELS = { millimeters: "mm", centimeters: "cm", meters: "m" }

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

/**
 * Draws one diagram (longitudinal or lateral) of an envelope.
 *
 * @param {Object} props
 * @param {import("../models/AircraftTypeModel").default} props.aircraftType
 * @param {Object} props.envelope - An envelope of the aircraft type (see getEnvelope).
 * @param {"longitudinal"|"lateral"} props.direction
 * @param {{weight:number, arm:number}} [props.cog] - CG to plot, same units as the envelope.
 */
const EnvelopeDiagram = ({
  aircraftType,
  envelope,
  direction = "longitudinal",
  cog,
}) => {
  const clipId = useId().replace(/:/g, "")
  const diagram = envelope?.[direction]
  if (!diagram) return <p>No {direction} diagram for this envelope.</p>

  const { xMinimum, xMaximum, yMinimum, yMaximum } =
    aircraftType.getDiagramLimits(envelope, direction)

  const plotWidth = WIDTH - MARGIN.left - MARGIN.right
  const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom

  const x = (arm) =>
    MARGIN.left + ((arm - xMinimum) / (xMaximum - xMinimum)) * plotWidth
  const y = (weight) =>
    MARGIN.top +
    plotHeight -
    ((weight - yMinimum) / (yMaximum - yMinimum)) * plotHeight

  const path =
    diagram.points
      .map((p, i) => `${i === 0 ? "M" : "L"}${x(p.arm)},${y(p.weight)}`)
      .join(" ") + " Z"

  const isWithinEnvelope = cog ? isPointInPolygon(cog, diagram.points) : null

  return (
    <svg
      className="container__envelopeDiagram"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label={`${envelope.name} ${direction} envelope`}
    >
      <defs>
        <clipPath id={clipId}>
          <rect
            x={MARGIN.left}
            y={MARGIN.top}
            width={plotWidth}
            height={plotHeight}
          />
        </clipPath>
      </defs>

      {/* Frame */}
      <rect
        className="container__envelopeDiagram--frame"
        x={MARGIN.left}
        y={MARGIN.top}
        width={plotWidth}
        height={plotHeight}
      />

      {/* Grid + ticks */}
      {getTicks(xMinimum, xMaximum).map((v) => (
        <g key={`x${v}`}>
          <line
            className="container__envelopeDiagram--grid"
            x1={x(v)}
            x2={x(v)}
            y1={MARGIN.top}
            y2={MARGIN.top + plotHeight}
          />
          <text
            className="container__envelopeDiagram--tick"
            x={x(v)}
            y={MARGIN.top + plotHeight + 18}
            textAnchor="middle"
          >
            {v}
          </text>
        </g>
      ))}
      {getTicks(yMinimum, yMaximum).map((v) => (
        <g key={`y${v}`}>
          <line
            className="container__envelopeDiagram--grid"
            x1={MARGIN.left}
            x2={MARGIN.left + plotWidth}
            y1={y(v)}
            y2={y(v)}
          />
          <text
            className="container__envelopeDiagram--tick"
            x={MARGIN.left - 8}
            y={y(v) + 4}
            textAnchor="end"
          >
            {v}
          </text>
        </g>
      ))}

      {/* Envelope (clipped to the plot area) */}
      <g clipPath={`url(#${clipId})`}>
        <path className="container__envelopeDiagram--envelope" d={path} />
      </g>

      {/* CG (not clipped, so an out-of-limits CG stays visible) */}
      {cog && (
        <g
          className={`container__envelopeDiagram--cog ${isWithinEnvelope ? "container__envelopeDiagram--cog--ok" : "container__envelopeDiagram--cog--out"}`}
        >
          <line
            x1={x(cog.arm) - CROSS_SIZE}
            x2={x(cog.arm) + CROSS_SIZE}
            y1={y(cog.weight) - CROSS_SIZE}
            y2={y(cog.weight) + CROSS_SIZE}
          />
          <line
            x1={x(cog.arm) - CROSS_SIZE}
            x2={x(cog.arm) + CROSS_SIZE}
            y1={y(cog.weight) + CROSS_SIZE}
            y2={y(cog.weight) - CROSS_SIZE}
          />
        </g>
      )}

      {/* Axis labels */}
      <text
        className="container__envelopeDiagram--axisLabel"
        x={MARGIN.left + plotWidth / 2}
        y={HEIGHT - 12}
        textAnchor="middle"
      >
        Arm ({UNIT_LABELS[envelope.distanceUnit]})
      </text>
      <text
        className="container__envelopeDiagram--axisLabel"
        transform={`translate(18 ${MARGIN.top + plotHeight / 2}) rotate(-90)`}
        textAnchor="middle"
      >
        Weight ({aircraftType.weightUnit})
      </text>
    </svg>
  )
}

export default EnvelopeDiagram
