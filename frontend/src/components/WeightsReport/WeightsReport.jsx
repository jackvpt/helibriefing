// Styles
import "./WeightsReport.scss"

// React
import { useSelector } from "react-redux"

// Components
import WeightsReportRow from "../SubComponents/WeightsReportRow/WeightsReportRow"

const WeightsReport = () => {
  // Store
  const selectedTrip = useSelector((state) => state.weightBalance.selectedTrip)

  const aircraftEmptyWeight = useSelector(
    (state) => state.weightBalance.aircraft.weight,
  )
  const configurationWeight = useSelector(
    (state) => state.weightBalance.configuration?.weight || 0,
  )
  const emptyEquippedWeight = useSelector(
    (state) => state.weightBalance.emptyEquipped.weight,
  )
  const configurationElementsWeight = useSelector(
    (state) => state.weightBalance.trips[selectedTrip].configurationElements.weight,
  )
  const zeroFuelWeight = useSelector(
    (state) => state.weightBalance.zeroFuel.weight,
  )

  const startWeight = useSelector(
    (state) => state.weightBalance.trips[selectedTrip].startWeight,
  )
  const endWeight = useSelector(
    (state) => state.weightBalance.trips[selectedTrip].endWeight,
  )
  return (
    <div className="container__weightsReport">
      {/** Aircraft empty weight */}
      <WeightsReportRow
        label="Empty weight:"
        value={`${aircraftEmptyWeight} kg`}
      />

      {/** Configuration weight */}
      <WeightsReportRow
        label="Configuration weight:"
        value={`${configurationWeight.value} ${configurationWeight.unit}`}
      />

      {/** Empty equipped weight */}
      <WeightsReportRow
        label="Empty equipped weight:"
        value={`${emptyEquippedWeight} kg`}
      />

      {/** Payload */}
      <WeightsReportRow
        label="Payload:"
        value={`${configurationElementsWeight} kg`}
      />

      {/** Zero fuel weight */}
      <WeightsReportRow
        label="Zero fuel weight:"
        value={`${zeroFuelWeight} kg`}
      />

      {/** Takeoff weight */}
      <WeightsReportRow label="Takeoff weight:" value={`${startWeight} kg`} />

      {/** Landing weight */}
      <WeightsReportRow label="Landing weight:" value={`${endWeight} kg`} />
    </div>
  )
}

export default WeightsReport
