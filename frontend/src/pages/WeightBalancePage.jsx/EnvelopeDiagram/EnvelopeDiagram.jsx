// Styles
import "./EnvelopeDiagram.scss"

// React
import { useId } from "react"

// Models
import { isPointInPolygon } from "../../../models/AircraftTypeModel"

// Utils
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

/**
 * Draws one diagram (longitudinal or lateral) of an envelope.
 *
 * @param {Object} props
 * @param {import("../models/AircraftTypeModel").default} props.aircraftType
 * @param {Object} props.envelope - An envelope of the aircraft type (see getEnvelope).
 * @param {"longitudinal"|"lateral"} props.direction
 */
const EnvelopeDiagram = ({
  aircraftType,
  envelope,
  extraEnvelope = null,
  direction = "longitudinal",
  startTripsPoints = [],
  points = [],
  endTripsPoints = [],
  hoistMovesPoints = [],
  onHoverMove,
}) => {
  const clipId = useId().replace(/:/g, "")
  const diagram = envelope?.[direction]
  const extraDiagram = extraEnvelope?.[direction]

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
      .map(
        (point, i) =>
          `${i === 0 ? "M" : "L"}${x(point.arm)},${y(point.weight)}`,
      )
      .join(" ") + " Z"

  const extraPath =
    extraDiagram?.points
      .map(
        (point, i) =>
          `${i === 0 ? "M" : "L"}${x(point.arm)},${y(point.weight)}`,
      )
      .join(" ") + " Z"

  const checkedPoints = points.map((point) => ({
    ...point,
    isWithin: isPointInPolygon(point, diagram.points),
  }))

  const segments = checkedPoints.slice(1).map((point, index) => ({
    from: checkedPoints[index],
    to: point,
    isWithin: checkedPoints[index].isWithin && point.isWithin,
  }))

  const isOutOfLimits = () => {
    if (segments.some((segment) => !segment.isWithin)) {
      return true
    }
    return false
  }

  const statusClass = (isWithin) => (isWithin ? "pointIsIn" : "pointIsOut")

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
        className={`container__envelopeDiagram--frame ${isOutOfLimits() ? "frame--outOfLimits" : ""}`}
        x={MARGIN.left}
        y={MARGIN.top}
        width={plotWidth}
        height={plotHeight}
      />

      {/* Background Envelope (clipped to the plot area) */}
      <g clipPath={`url(#${clipId})`}>
        <path
          className="container__envelopeDiagram--backgroundEnvelope"
          d={path}
        />
      </g>

      {/* Envelope (clipped to the plot area) */}
      <g clipPath={`url(#${clipId})`}>
        <path className="container__envelopeDiagram--envelope" d={path} />
      </g>


      {/* Extra Envelope (clipped to the plot area) */}
{extraEnvelope && (
      <g clipPath={`url(#${clipId})`}>
        <path
          className="container__envelopeDiagram--extraEnvelope"
          d={extraPath}
        />
      </g>
      )}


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

      {/* Points (not clipped, so an out-of-limits point stays visible) */}
      {checkedPoints.length > 0 && (
        <g className="container__envelopeDiagram--points">
          {segments.map((segment, index) => (
            <path
              key={`segment${index}`}
              className={`container__envelopeDiagram--segment ${statusClass(segment.isWithin)}`}
              style={{
                d: `path("M ${x(segment.from.arm)} ${y(segment.from.weight)} L ${x(segment.to.arm)} ${y(segment.to.weight)}")`,
              }}
            />
          ))}

          {/* End point */}
          {endTripsPoints.map((endStripPoint, index) => {
            const arm =
              direction === "longitudinal"
                ? endStripPoint.arm.longitudinal
                : endStripPoint.arm.lateral
            return (
              <g
                className="container__envelopeDiagram--endPoint"
                key={index}
                style={{
                  "--x": `${x(arm)}px`,
                  "--y": `${y(endStripPoint.weight)}px`,
                }}
              >
                <circle r={LANDING_POINT_SIZE} />
              </g>
            )
          })}

          {startTripsPoints.map((startTripPoint, index) => {
            const arm =
              direction === "longitudinal"
                ? startTripPoint.arm.longitudinal
                : startTripPoint.arm.lateral

            const style = {
              "--x": `${x(arm)}px`,
              "--y": `${y(startTripPoint.weight)}px`,
            }

            if (index === 0) {
              return (
                <g
                  className="container__envelopeDiagram--takeoffPoint"
                  key={index}
                  style={style}
                >
                  <circle
                    className="container__envelopeDiagram--takeoffPoint--targetBase"
                    r={TAKEOFF_POINT_SIZE}
                  />
                  {TAKEOFF_QUADRANTS.map((path, i) => (
                    <path
                      key={i}
                      className="container__envelopeDiagram--takeoffPoint--targetQuadrant"
                      d={path(TAKEOFF_POINT_SIZE)}
                    />
                  ))}
                  <circle
                    className="container__envelopeDiagram--takeoffPoint--targetOutline"
                    r={TAKEOFF_POINT_SIZE}
                  />
                </g>
              )
            }

            return (
              <g
                className="container__envelopeDiagram--startPoint"
                key={index}
                style={style}
              >
                <circle r={START_POINT_SIZE} />
              </g>
            )
          })}

          {/* Hoist moves points */}
          {hoistMovesPoints.map((hoistMovePoint, index) => {
            const arm =
              direction === "longitudinal"
                ? hoistMovePoint.arm.longitudinal
                : hoistMovePoint.arm.lateral
            return (
              <g
                className="container__envelopeDiagram--hoistMovePoint"
                key={index}
                style={{
                  "--x": `${x(arm)}px`,
                  "--y": `${y(hoistMovePoint.weight)}px`,
                }}
                onMouseEnter={() => onHoverMove(hoistMovePoint)}
                onMouseLeave={() => onHoverMove(null)}
              >
                <circle r={HOIST_MOVE_POINT_SIZE * 2.5} fill="transparent" />
                <circle r={HOIST_MOVE_POINT_SIZE} />{" "}
              </g>
            )
          })}
        </g>
      )}

      {/* Axis labels */}
      <text
        className="container__envelopeDiagram--axisLabel"
        x={MARGIN.left + plotWidth / 2}
        y={HEIGHT - 12}
        textAnchor="middle"
      >
        Arm {direction} ({UNIT_LABELS[envelope.distanceUnit]})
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
