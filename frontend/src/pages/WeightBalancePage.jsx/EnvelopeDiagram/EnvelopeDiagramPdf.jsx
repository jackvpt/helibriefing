// PDF primitives (DOM SVG elements and SCSS are not supported by react-pdf)
import {
  Svg,
  G,
  Path,
  Rect,
  Circle,
  Line,
  Text,
  Font,
} from "@react-pdf/renderer"

import robotoUrl from "../../../assets/fonts/Roboto-Regular.ttf"
Font.register({ family: "Roboto", src: robotoUrl })

// Models
import { isPointInPolygon } from "../../../models/AircraftTypeModel"

// Utils: geometry shared with the web diagram
import {
  WIDTH,
  HEIGHT,
  MARGIN,
  UNIT_LABELS,
  TAKEOFF_QUADRANTS,
  getTicks,
  TAKEOFF_POINT_SIZE,
  START_POINT_SIZE,
  LANDING_POINT_SIZE,
  HOIST_MOVE_POINT_SIZE,
} from "../../../utils/envelopeDiagramsUtils"

// Common style for tick and axis labels (in viewBox units)
const TEXT = { fontSize: 16, fontFamily: "Roboto", fill: "#333" }

/**
 * Draws one CG envelope diagram (longitudinal or lateral) in a PDF document.
 *
 * @param {Object} props
 * @param {Object} props.aircraftType - Provides diagram limits and weight unit.
 * @param {Object} props.envelope - Active envelope of the aircraft type.
 * @param {Object} [props.extraEnvelope] - Reference envelope drawn as a dashed line.
 * @param {"longitudinal"|"lateral"} [props.direction]
 * @param {Array} [props.startTripsPoints] - Trip start points; the first one is takeoff.
 * @param {Array} [props.points] - CG path, as { arm, weight } for this direction.
 * @param {Array} [props.endTripsPoints] - Trip end points.
 * @param {Array} [props.hoistMovesPoints] - Points of the hoist moves.
 */
const EnvelopeDiagramPDF = ({
  aircraftType,
  envelope,
  extraEnvelope = null,
  direction = "longitudinal",
  startTripsPoints = [],
  points = [],
  endTripsPoints = [],
  hoistMovesPoints = [],
}) => {
  const diagram = envelope?.[direction]
  if (!diagram) return null

  // Axis ranges
  const { xMinimum, xMaximum, yMinimum, yMaximum } =
    aircraftType.getDiagramLimits(envelope, direction)

  // Drawing area inside the margins
  const plotWidth = WIDTH - MARGIN.left - MARGIN.right
  const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom

  // Scales: arm/weight values to viewBox coordinates (y axis is inverted)
  const x = (arm) =>
    MARGIN.left + ((arm - xMinimum) / (xMaximum - xMinimum)) * plotWidth
  const y = (weight) =>
    MARGIN.top +
    plotHeight -
    ((weight - yMinimum) / (yMaximum - yMinimum)) * plotHeight

  // Closed SVG path from a list of { arm, weight } points
  const toPath = (list) =>
    list.map((p, i) => `${i ? "L" : "M"}${x(p.arm)},${y(p.weight)}`).join(" ") +
    " Z"

  const extraPoints = extraEnvelope?.[direction]?.points

  // Flag each CG point as inside or outside the active envelope
  const checked = points.map((p) => ({
    ...p,
    isWithin: isPointInPolygon(p, diagram.points),
  }))
  const isOut = checked.some((p) => !p.isWithin)

  // Circle center for a point holding both arms
  const position = (p) => ({ cx: x(p.arm[direction]), cy: y(p.weight) })

  return (
    <Svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      style={{ width: "100%", aspectRatio: WIDTH / HEIGHT }}
    >
      {/* Frame: red and thicker when a point is out of limits */}
      <Rect
        x={MARGIN.left}
        y={MARGIN.top}
        width={plotWidth}
        height={plotHeight}
        fill="none"
        stroke={isOut ? "red" : "#333"}
        strokeWidth={isOut ? 4 : 2}
      />

      {/* BackgroundEnvelope */}
      <Path d={toPath(diagram.points)} fill="#daebff" />

      {/* Vertical grid lines and X ticks */}
      {getTicks(xMinimum, xMaximum).map((v) => (
        <G key={`x${v}`}>
          <Line
            x1={x(v)}
            x2={x(v)}
            y1={MARGIN.top}
            y2={MARGIN.top + plotHeight}
            stroke="#ccc"
            strokeWidth={0.5}
          />
          <Text
            x={x(v)}
            y={MARGIN.top + plotHeight + 18}
            textAnchor="middle"
            style={TEXT}
          >
            {v}
          </Text>
        </G>
      ))}

      {/* Horizontal grid lines and Y ticks */}
      {getTicks(yMinimum, yMaximum).map((v) => (
        <G key={`y${v}`}>
          <Line
            x1={MARGIN.left}
            x2={MARGIN.left + plotWidth}
            y1={y(v)}
            y2={y(v)}
            stroke="#777"
            strokeWidth={0.5}
          />
          <Text x={MARGIN.left - 8} y={y(v) + 5} textAnchor="end" style={TEXT}>
            {v}
          </Text>
        </G>
      ))}

      {/* CG path: a segment is green only if both ends are within limits */}
      {checked.slice(1).map((to, i) => {
        const from = checked[i]
        return (
          <Line
            key={`s${i}`}
            x1={x(from.arm)}
            y1={y(from.weight)}
            x2={x(to.arm)}
            y2={y(to.weight)}
            stroke={from.isWithin && to.isWithin ? "green" : "red"}
            strokeWidth={4}
          />
        )
      })}

      {/* Hoist move points */}
      {hoistMovesPoints.map((p, i) => (
        <Circle
          key={`h${i}`}
          {...position(p)}
          r={HOIST_MOVE_POINT_SIZE}
          fill="#e08a00"
        />
      ))}

      {/* Trip end points */}
      {endTripsPoints.map((p, i) => (
        <Circle
          key={`e${i}`}
          {...position(p)}
          r={LANDING_POINT_SIZE}
          fill="#fff"
          stroke="#000"
          strokeWidth={1.5}
        />
      ))}

      {/* Trip start points */}
      {startTripsPoints.map((p, i) => {
        if (i > 0) {
          return (
            <Circle
              key={`t${i}`}
              {...position(p)}
              r={START_POINT_SIZE}
              fill="black"
            />
          )
        }

        // Takeoff point: black and white target symbol
        const { cx, cy } = position(p)
        return (
          <G key="takeoff" transform={`translate(${cx}, ${cy})`}>
            <Circle cx={0} cy={0} r={TAKEOFF_POINT_SIZE} fill="yellow" />
            {TAKEOFF_QUADRANTS.map((quadrant, q) => (
              <Path key={q} d={quadrant(TAKEOFF_POINT_SIZE)} fill="#000" />
            ))}
            <Circle
              cx={0}
              cy={0}
              r={TAKEOFF_POINT_SIZE}
              fill="none"
              stroke="#000"
            />
          </G>
        )
      })}

      {/* Extra envelope */}
      {extraPoints && (
        <Path
          d={toPath(extraPoints)}
          fill="none"
          stroke="#e08a00"
          strokeWidth={2}
          strokeDasharray="6 4"
        />
      )}

      {/* Envelope */}
      <Path d={toPath(diagram.points)} stroke="#11487e" strokeWidth={2} />

      {/* X axis label */}
      <Text
        x={MARGIN.left + plotWidth / 2}
        y={HEIGHT - 35}
        textAnchor="middle"
        style={TEXT}
      >
        {`Arm ${direction} (${UNIT_LABELS[envelope.distanceUnit]})`}
      </Text>

      {/* Y axis label (rotated) */}
      <G
        transform={`translate(18, ${MARGIN.top + plotHeight / 2}) rotate(-90)`}
      >
        <Text x={0} y={0} textAnchor="middle" style={TEXT}>
          {`Weight (${aircraftType.weightUnit})`}
        </Text>
      </G>
    </Svg>
  )
}

export default EnvelopeDiagramPDF
