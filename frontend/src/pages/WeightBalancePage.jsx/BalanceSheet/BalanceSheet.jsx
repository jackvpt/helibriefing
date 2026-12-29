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
  const balanceSheetData = getBalanceSheetData(weightBalance)
  const units = useSelector((state) => state.settings.selectedAircraft.units)
  return (
    <div className="container__balanceSheet">
      <BalanceSheetContent
        data={balanceSheetData}
        units={units}
        Row={BalanceSheetRow}
        Container={"div"}
      />
    </div>
  )
}

export default BalanceSheet
