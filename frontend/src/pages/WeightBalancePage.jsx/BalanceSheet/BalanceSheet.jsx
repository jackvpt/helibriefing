// Styles
import "./BalanceSheet.scss"

// React
import { useSelector } from "react-redux"

// Components
import BalanceSheetRow from "../../../components/SubComponents/BalanceSheetRow/BalanceSheetRow"

// Utils
import { getFuelMoments } from "../../../utils/calculations"

const BalanceSheet = () => {
  // Store

  const weightBalance = useSelector((state) => state.weightBalance)
  const selectedTrip = weightBalance.selectedTrip
  const nbTrips = weightBalance.trips.length
  const elements =
    weightBalance.trips[selectedTrip].configurationElements.elements
  const fuelMomentsTable = weightBalance.aircraft.fuelMoments
  const startFuelGroups = weightBalance.trips[selectedTrip].fuel.startGroups
  const endFuelGroups = weightBalance.trips[selectedTrip].fuel.endGroups

  // Local data
  const sumFuelMoments = (groups) =>
    groups.reduce(
      (acc, { abbreviatedName, value }) => {
        const moments = getFuelMoments(fuelMomentsTable, abbreviatedName, value)
        return {
          longitudinal: acc.longitudinal + (moments?.longitudinal || 0),
          lateral: acc.lateral + (moments?.lateral || 0),
        }
      },
      { longitudinal: 0, lateral: 0 },
    )

  const startFuelMoments = sumFuelMoments(startFuelGroups)
  const endFuelMoments = sumFuelMoments(endFuelGroups)

  const startTripMomentLongitudinal =
    weightBalance.trips[selectedTrip].zeroFuel.moments.longitudinal +
    startFuelMoments.longitudinal

  const startTripMomentLateral =
    weightBalance.trips[selectedTrip].zeroFuel.moments.lateral +
    startFuelMoments.lateral

  const endTripMomentLongitudinal =
    weightBalance.trips[selectedTrip].zeroFuel.moments.longitudinal +
    endFuelMoments.longitudinal
  const endTripMomentLateral =
    weightBalance.trips[selectedTrip].zeroFuel.moments.lateral +
    endFuelMoments.lateral

  const startTripWeight =
    weightBalance.trips[selectedTrip].start.weight 
  const endTripWeight =
    weightBalance.trips[selectedTrip].end.weight 

  const startTripCogLongitudinal =Math.floor(startTripMomentLongitudinal / startTripWeight)
  const startTripCogLateral = Math.floor(startTripMomentLateral / startTripWeight)

  const endTripCogLongitudinal = Math.floor(endTripMomentLongitudinal / endTripWeight)
  const endTripCogLateral = Math.floor(endTripMomentLateral / endTripWeight)

  return (
    <div className="container__balanceSheet">
      {/* Header */}
      <BalanceSheetRow
        category="header"
        item="Item"
        weight="Weight"
        armLongitudinal="Arm Long."
        momentLongitudinal="Moment Long."
        armLateral="Arm Lat."
        momentLateral="Moment Lat."
      />

      {/* Aircraft */}
      <BalanceSheetRow
        category="row"
        item="Aircraft"
        weight={weightBalance.aircraft.weight}
        momentLongitudinal={weightBalance.aircraft.moments.longitudinal}
        momentLateral={weightBalance.aircraft.moments.lateral}
      />

      {/* Configuration */}
      <BalanceSheetRow
        category="row"
        item="Configuration"
        weight={weightBalance.configuration.weight.value}
        momentLongitudinal={weightBalance.configuration.moments.longitudinal}
        momentLateral={weightBalance.configuration.moments.lateral}
      />

      {/* Configuration Elements */}
      {elements.map((element, index) => {
        const { weight, arm, moments } = element
        return (
          <BalanceSheetRow
            key={index}
            category="row"
            item={element.name}
            weight={weight}
            armLongitudinal={arm?.longitudinal ?? ""}
            momentLongitudinal={moments?.longitudinal}
            armLateral={arm?.lateral ?? ""}
            momentLateral={moments?.lateral}
          />
        )
      })}

      {/* Zero fuel */}
      <BalanceSheetRow
        category="total"
        item="Zero fuel"
        weight={weightBalance.trips[selectedTrip].zeroFuel.weight}
        armLongitudinal={
          weightBalance.trips[selectedTrip].zeroFuel.arm.longitudinal
        }
        momentLongitudinal={
          weightBalance.trips[selectedTrip].zeroFuel.moments.longitudinal
        }
        armLateral={weightBalance.trips[selectedTrip].zeroFuel.arm.lateral}
        momentLateral={
          weightBalance.trips[selectedTrip].zeroFuel.moments.lateral
        }
      />

      {/* Trip start */}
      <BalanceSheetRow
        category="total"
        item={selectedTrip === 0 ? "Take-off" : `Trip start`}
        weight={startTripWeight}
        momentLongitudinal={startTripMomentLongitudinal}
        armLongitudinal={startTripCogLongitudinal}
        armLateral={startTripCogLateral}
        momentLateral={startTripMomentLateral}
      />

      {/* Trip end */}
      <BalanceSheetRow
        category="total"
        item={selectedTrip === nbTrips - 1 ? "Landing" : `Trip end`}
        weight={endTripWeight}
        armLongitudinal={endTripCogLongitudinal}
        momentLongitudinal={endTripMomentLongitudinal}
        armLateral={endTripCogLateral}
        momentLateral={endTripMomentLateral}
      />
    </div>
  )
}

export default BalanceSheet
