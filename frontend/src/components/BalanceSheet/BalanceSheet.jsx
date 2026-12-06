// Styles
import "./BalanceSheet.scss"

// React
import { useSelector } from "react-redux"

// Components
import BalanceSheetRow from "../SubComponents/BalanceSheetRow/BalanceSheetRow"

const BalanceSheet = () => {
  // Store
  const weightBalance = useSelector((state) => state.weightBalance)
  const elements = weightBalance.configurationElements.elements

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
        const show = (value) => (weight === 0 ? "" : (value ?? ""))
        return (
          <BalanceSheetRow
            key={index}
            category="row"
            item={element.name}
            weight={show(weight)}
            armLongitudinal={arm?.longitudinal ?? ""}
            momentLongitudinal={show(moments?.longitudinal)}
            armLateral={arm?.lateral ?? ""}
            momentLateral={show(moments?.lateral)}
          />
        )
      })}

      {/* Zero fuel */}
      <BalanceSheetRow
        category="total"
        item="Zero fuel"
        weight={weightBalance.zeroFuel.weight}
        momentLongitudinal={weightBalance.zeroFuel.moments.longitudinal}
        momentLateral={weightBalance.zeroFuel.moments.lateral}
      />
    </div>
  )
}

export default BalanceSheet
