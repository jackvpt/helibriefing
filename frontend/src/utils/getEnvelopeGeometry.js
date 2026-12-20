// geometry/getEnvelopeGeometry.js
import { isPointInPolygon } from "../../src/models/AircraftTypeModel"

export const WIDTH = 800
export const HEIGHT = 450
export const MARGIN = { top: 20, right: 24, bottom: 56, left: 72 }
export const UNIT_LABELS = { millimeters: "mm", centimeters: "cm", meters: "m" }

/** Round tick values (1, 2, 5 x 10^n) between min and max */
export const getTicks = (min, max, count = 6) => {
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

const toPath = (diagramPoints, x, y) =>
  diagramPoints
    .map((p, i) => `${i === 0 ? "M" : "L"}${x(p.arm)},${y(p.weight)}`)
    .join(" ") + " Z"

/**
 * Pure geometry of one envelope diagram (no React, no DOM).
 * Shared by the on-screen SVG and the PDF renderer.
 * Returns null if the envelope has no diagram for this direction.
 */
export const getEnvelopeGeometry = ({
  aircraftType,
  envelope,
  extraEnvelope = null,
  direction = "longitudinal",
  points = [],
  startTripsPoints = [],
  endTripsPoints = [],
  hoistMovesPoints = [],
}) => {
  const diagram = envelope?.[direction]
  if (!diagram) return null
  const extraDiagram = extraEnvelope?.[direction]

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

  const checkedPoints = points.map((point) => ({
    ...point,
    isWithin: isPointInPolygon(point, diagram.points),
  }))

  const segments = checkedPoints.slice(1).map((point, index) => {
    const from = checkedPoints[index]
    return {
      from,
      to: point,
      isWithin: from.isWithin && point.isWithin,
      x1: x(from.arm),
      y1: y(from.weight),
      x2: x(point.arm),
      y2: y(point.weight),
      d: `M ${x(from.arm)} ${y(from.weight)} L ${x(point.arm)} ${y(point.weight)}`,
    }
  })

  // Trip points carry arm.longitudinal / arm.lateral
  const project = (list) =>
    list.map((point) => ({
      ...point,
      cx: x(point.arm[direction]),
      cy: y(point.weight),
    }))

  return {
    width: WIDTH,
    height: HEIGHT,
    margin: MARGIN,
    plotWidth,
    plotHeight,
    x,
    y,
    path: toPath(diagram.points, x, y),
    extraPath: extraDiagram ? toPath(extraDiagram.points, x, y) : null,
    xTicks: getTicks(xMinimum, xMaximum).map((value) => ({
      value,
      pos: x(value),
    })),
    yTicks: getTicks(yMinimum, yMaximum).map((value) => ({
      value,
      pos: y(value),
    })),
    checkedPoints,
    segments,
    isOutOfLimits: segments.some((segment) => !segment.isWithin),
    startPoints: project(startTripsPoints),
    endPoints: project(endTripsPoints),
    hoistPoints: project(hoistMovesPoints),
    xLabel: `Arm ${direction} (${UNIT_LABELS[envelope.distanceUnit]})`,
    yLabel: `Weight (${aircraftType.weightUnit})`,
  }
}