// Styles
import "./WeightsReport.scss"

// React
import { useSelector } from "react-redux"

// Components
import WeightsReportRow from "../SubComponents/WeightsReportRow/WeightsReportRow"

const WeightsReport = () => {
  // Store
  const weightBalance = useSelector((state) => state.weightBalance)
  const selectedTrip = weightBalance.selectedTrip

  const aircraftEmptyWeight = weightBalance.aircraft.weight
  const configurationWeight = weightBalance.configuration?.weight || 0
  const emptyEquippedWeight = weightBalance.emptyEquipped.weight
  const configurationElementsWeight = weightBalance.trips[selectedTrip].configurationElements.weight
  const zeroFuelWeight = weightBalance.trips[selectedTrip].zeroFuel.weight

  const startWeight = weightBalance.trips[selectedTrip].start.weight
  const endWeight = weightBalance.trips[selectedTrip].end.weight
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
