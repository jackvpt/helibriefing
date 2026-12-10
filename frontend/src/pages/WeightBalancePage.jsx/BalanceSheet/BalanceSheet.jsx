// Styles
import "./BalanceSheet.scss"

// React
import { useSelector } from "react-redux"

// Components
import BalanceSheetRow from "../../../components/SubComponents/BalanceSheetRow/BalanceSheetRow"

const BalanceSheet = () => {
  // Store
  const selectedTrip = useSelector((state) => state.weightBalance.selectedTrip)
  const weightBalance = useSelector((state) => state.weightBalance)
  const elements = weightBalance.trips[selectedTrip].configurationElements.elements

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
        weight={weightBalance.zeroFuel.weight}
        armLongitudinal={weightBalance.zeroFuel.arm.longitudinal}
        momentLongitudinal={weightBalance.zeroFuel.moments.longitudinal}
        armLateral={weightBalance.zeroFuel.arm.lateral}
        momentLateral={weightBalance.zeroFuel.moments.lateral}
      />

      {/* Take-off */}
      <BalanceSheetRow
        category="total"
        item="Take-off"
        weight={weightBalance.takeoff.weight}
        armLongitudinal={weightBalance.takeoff.arm.longitudinal}
        momentLongitudinal={weightBalance.takeoff.moments.longitudinal}
        armLateral={weightBalance.takeoff.arm.lateral}
        momentLateral={weightBalance.takeoff.moments.lateral}
      />
      
      {/* Landing */}
      <BalanceSheetRow
        category="total"
        item="Landing"
        weight={weightBalance.landing.weight}
        armLongitudinal={weightBalance.landing.arm.longitudinal}
        momentLongitudinal={weightBalance.landing.moments.longitudinal}
        armLateral={weightBalance.landing.arm.lateral}
        momentLateral={weightBalance.landing.moments.lateral}
      />
    </div>
  )
}

export default BalanceSheet
