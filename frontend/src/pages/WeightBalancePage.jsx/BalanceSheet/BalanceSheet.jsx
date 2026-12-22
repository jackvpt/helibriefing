// Styles
import "./BalanceSheet.scss"

// React
import { useSelector } from "react-redux"

// Components
import BalanceSheetRow from "./BalanceSheetRow/BalanceSheetRow"
import { getBalanceSheetData } from "../../../utils/balanceSheetCalculations"
import BalanceSheetContent from "./BalanceSheetContent/BalanceSheetContent"

// Utils

const BalanceSheet = () => {
  // Store
  const weightBalance = useSelector((state) => state.weightBalance)

  const balanceSheetData  = getBalanceSheetData(weightBalance)

  return (
    <div className="container__balanceSheet">

            <BalanceSheetContent
              data={balanceSheetData}
              Row={BalanceSheetRow}
              Container={"div"}
            />

      {/* Header */}
      {/* <BalanceSheetRow
        category="header"
        item="Item"
        weight="Weight"
        armLongitudinal="Arm Long."
        momentLongitudinal="Moment Long."
        armLateral="Arm Lat."
        momentLateral="Moment Lat."
      /> */}

      {/* Aircraft */}
      {/* <BalanceSheetRow
        category="row"
        item="Aircraft"
        weight={weightBalance.aircraft.weight}
        momentLongitudinal={weightBalance.aircraft.moments.longitudinal}
        momentLateral={weightBalance.aircraft.moments.lateral}
      /> */}

      {/* Bottom Line */}
      {/* <BalanceSheetRow /> */}

      {/* Configuration */}
      {/* <BalanceSheetRow
        category="row"
        item="Configuration"
        weight={weightBalance.configuration.weight.value}
        momentLongitudinal={weightBalance.configuration.moments.longitudinal}
        momentLateral={weightBalance.configuration.moments.lateral}
      /> */}

      {/* Bottom Line */}
      {/* <BalanceSheetRow /> */}

      {/* Empty Equipped */}
      {/* <BalanceSheetRow
        category="total"
        item="Empty Equipped"
        weight={emptyEquipped.weight}
        momentLongitudinal={emptyEquipped.moments.longitudinal}
        momentLateral={emptyEquipped.moments.lateral}
      /> */}

      {/* Bottom Line */}
      {/* <BalanceSheetRow /> */}

      {/* Configuration Elements */}
      {/* {elements.map((element, index) => (
        <BalanceSheetRow
          key={index}
          category="row"
          item={element.name}
          weight={element.weight}
          armLongitudinal={element.arm?.longitudinal}
          momentLongitudinal={element.moments?.longitudinal}
          armLateral={element.arm?.lateral}
          momentLateral={element.moments?.lateral}
        />
      ))} */}

      {/* Bottom Line */}
      {/* <BalanceSheetRow /> */}

      {/* Payload */}
      {/* <BalanceSheetRow
        category="total"
        item="Payload"
        weight={payload.weight}
        momentLongitudinal={payload.moments.longitudinal}
        momentLateral={payload.moments.lateral}
      /> */}

      {/* Bottom Line */}
      {/* <BalanceSheetRow /> */}

      {/* Zero fuel */}
      {/* <BalanceSheetRow
        category="total"
        item="Zero fuel"
        weight={zeroFuel.weight}
        armLongitudinal={zeroFuel.arm.longitudinal}
        momentLongitudinal={zeroFuel.moments.longitudinal}
        armLateral={zeroFuel.arm.lateral}
        momentLateral={zeroFuel.moments.lateral}
      /> */}

      {/* Bottom Line */}
      {/* <BalanceSheetRow /> */}

      {/* Trip start */}
      {/* <BalanceSheetRow
        category="total"
        item={selectedTrip === 0 ? "Take-off" : "Trip start"}
        weight={start.weight}
        armLongitudinal={start.arm.longitudinal}
        momentLongitudinal={start.moments.longitudinal}
        armLateral={start.arm.lateral}
        momentLateral={start.moments.lateral}
      /> */}

      {/* Bottom Line */}
      {/* <BalanceSheetRow /> */}

      {/* Trip end */}
      {/* <BalanceSheetRow
        category="total"
        item={selectedTrip === nbTrips - 1 ? "Landing" : "Trip end"}
        weight={end.weight}
        armLongitudinal={end.arm.longitudinal}
        momentLongitudinal={end.moments.longitudinal}
        armLateral={end.arm.lateral}
        momentLateral={end.moments.lateral}
      /> */}



    </div>
  )
}

export default BalanceSheet
