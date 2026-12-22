// Styles
import "./WeightBalancePage.scss"

// React
import { useState } from "react"

// Hooks
import useEnvelopeData from "../../hooks/useEnvelopeData"

// Components
import EnvelopeDiagram from "./EnvelopeDiagram/EnvelopeDiagram"
import TripsTabs from "./TripsTabs/TripsTabs"

const formatHoistMove = (hoistMove) =>
  `${hoistMove.from} -> ${hoistMove.to} | ${hoistMove.elementWeight ?? 0} kg`

const WeightBalancePage = () => {
  // Local state
  const [hoveredHoistMove, setHoveredHoistMove] = useState(null)

  // Envelope data
  const envelopeData = useEnvelopeData()

  if (!envelopeData) return null

  const { cogLongitudinalPoints, cogLateralPoints, ...diagramProps } =
    envelopeData

  return (
    <section className="container__weightBalancePage">
      <div className="container__weightBalancePage--configuration">
        <TripsTabs />
      </div>

      <div className="container__weightBalancePage--envelopes">
        {/** Longitudinal Envelope */}
        <EnvelopeDiagram
          {...diagramProps}
          direction="longitudinal"
          points={cogLongitudinalPoints}
          onHoverMove={setHoveredHoistMove}
        />

        {/** Lateral Envelope */}
        <EnvelopeDiagram
          {...diagramProps}
          direction="lateral"
          points={cogLateralPoints}
          onHoverMove={setHoveredHoistMove}
        />

        <div className="container__weightBalancePage--hoveredHoistMove">
          {hoveredHoistMove &&
            `Hoist move: ${formatHoistMove(hoveredHoistMove)}`}
        </div>
      </div>

      <div className="container__weightBalancePage--sequence">
        {/* <BalanceSequence /> */}
      </div>
    </section>
  )
}

export default WeightBalancePage