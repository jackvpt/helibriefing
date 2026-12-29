// Styles
import "./WeightBalancePage.scss"


// Hooks
import useEnvelopeData from "../../hooks/useEnvelopeData"

// Components
import EnvelopeDiagram from "./EnvelopeDiagram/EnvelopeDiagram"
import TripsTabs from "./TripsTabs/TripsTabs"


const WeightBalancePage = () => {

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
        />

        {/** Lateral Envelope */}
        <EnvelopeDiagram
          {...diagramProps}
          direction="lateral"
          points={cogLateralPoints}
        />
      </div>
    </section>
  )
}

export default WeightBalancePage