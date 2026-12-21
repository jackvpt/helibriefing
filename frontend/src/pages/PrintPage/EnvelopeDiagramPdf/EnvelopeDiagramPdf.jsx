import { Svg, Path, Circle, Line, Rect, G, Text, Defs, ClipPath } from "@react-pdf/renderer"
import { getEnvelopeGeometry } from "../EnvelopeDiagram/getEnvelopeGeometry" // adapte le chemin

const COLORS = {
  frame: "#333",
  frameOut: "#c00",
  envelopeFill: "#e3f1e3",
  envelopeStroke: "#2a7a2a",
  extraStroke: "#e08a00",
  grid: "#ddd",
  text: "#333",
  within: "#2a7a2a",
  out: "#c00",
  point: "#1a4fa0",
}
const TAKEOFF_POINT_SIZE = 10
const START_POINT_SIZE = 6
const LANDING_POINT_SIZE = 5

const TAKEOFF_QUADRANTS = [
  (r) => `M0,0 L${r},0 A${r},${r} 0 0,0 0,${-r} Z`,
  (r) => `M0,0 L${-r},0 A${r},${r} 0 0,0 0,${r} Z`,
]

const EnvelopeDiagramPdf = ({
  aircraftType,
  envelope,
  extraEnvelope = null,
  direction = "longitudinal",
  points = [],
  startTripsPoints = [],
  endTripsPoints = [],
  style,
}) => {
  const geo = getEnvelopeGeometry({
    aircraftType,
    envelope,
    extraEnvelope,
    direction,
    points,
    startTripsPoints,
    endTripsPoints,
  })

  if (!geo) return <Text>No {direction} diagram for this envelope.</Text>

  const { width, height, margin, plotWidth, plotHeight } = geo
  const clipId = `clip-${direction}`

  return (
    <Svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", ...style }}>
      <Defs>
        <ClipPath id={clipId}>
          <Rect x={margin.left} y={margin.top} width={plotWidth} height={plotHeight} />
        </ClipPath>
      </Defs>

      {/* Frame */}
      <Rect
        x={margin.left}
        y={margin.top}
        width={plotWidth}
        height={plotHeight}
        fill="none"
        stroke={geo.isOutOfLimits ? COLORS.frameOut : COLORS.frame}
        strokeWidth={geo.isOutOfLimits ? 2 : 1}
      />

      {/* Grid + ticks */}
      {geo.xTicks.map(({ value, pos }) => (
        <G key={`x${value}`}>
          <Line x1={pos} x2={pos} y1={margin.top} y2={margin.top + plotHeight} stroke={COLORS.grid} strokeWidth={0.5} />
          <Text x={pos} y={margin.top + plotHeight + 18} textAnchor="middle" style={{ fontSize: 11 }} fill={COLORS.text}>
            {String(value)}
          </Text>
        </G>
      ))}
      {geo.yTicks.map(({ value, pos }) => (
        <G key={`y${value}`}>
          <Line x1={margin.left} x2={margin.left + plotWidth} y1={pos} y2={pos} stroke={COLORS.grid} strokeWidth={0.5} />
          <Text x={margin.left - 8} y={pos + 4} textAnchor="end" style={{ fontSize: 11 }} fill={COLORS.text}>
            {String(value)}
          </Text>
        </G>
      ))}

      {/* Envelopes */}
      <G clipPath={`url(#${clipId})`}>
        <Path d={geo.path} fill={COLORS.envelopeFill} stroke={COLORS.envelopeStroke} strokeWidth={2} />
        {geo.extraPath && (
          <Path d={geo.extraPath} fill="none" stroke={COLORS.extraStroke} strokeWidth={1.5} strokeDasharray="6 4" />
        )}
      </G>

      {/* Segments */}
      {geo.segments.map((s, i) => (
        <Path
          key={`segment${i}`}
          d={s.d}
          fill="none"
          stroke={s.isWithin ? COLORS.within : COLORS.out}
          strokeWidth={2}
        />
      ))}

      {/* End points */}
      {geo.endPoints.map((p, i) => (
        <Circle key={`end${i}`} cx={p.cx} cy={p.cy} r={LANDING_POINT_SIZE} fill={COLORS.point} />
      ))}

      {/* Start points (first = takeoff) */}
      {geo.startPoints.map((p, i) =>
        i === 0 ? (
          <G key={`start${i}`} transform={`translate(${p.cx} ${p.cy})`}>
            <Circle r={TAKEOFF_POINT_SIZE} fill="#fff" />
            {TAKEOFF_QUADRANTS.map((quadrant, q) => (
              <Path key={q} d={quadrant(TAKEOFF_POINT_SIZE)} fill="#000" />
            ))}
            <Circle r={TAKEOFF_POINT_SIZE} fill="none" stroke="#000" strokeWidth={1.5} />
          </G>
        ) : (
          <Circle key={`start${i}`} cx={p.cx} cy={p.cy} r={START_POINT_SIZE} fill={COLORS.point} />
        ),
      )}

      {/* Axis labels */}
      <Text x={margin.left + plotWidth / 2} y={height - 12} textAnchor="middle" style={{ fontSize: 12 }} fill={COLORS.text}>
        {geo.xLabel}
      </Text>
      <G transform={`translate(18 ${margin.top + plotHeight / 2}) rotate(-90)`}>
        <Text x={0} y={0} textAnchor="middle" style={{ fontSize: 12 }} fill={COLORS.text}>
          {geo.yLabel}
        </Text>
      </G>
    </Svg>
  )
}

export default EnvelopeDiagramPdf