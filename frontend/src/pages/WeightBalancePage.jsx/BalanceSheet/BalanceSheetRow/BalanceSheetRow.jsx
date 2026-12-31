// Styles
import "./BalanceSheetRow.scss"

// Utils
import { formatNumber } from "../../../../utils/formatNumber"

const BalanceSheetRow = ({
  category = "",
  item = "",
  weight = 0,
  armLongitudinal = "",
  momentLongitudinal = "",
  armLateral = "",
  momentLateral = "",
}) => {
  if (category !== "bottomLine" && (!weight || weight === 0)) return null

  const formattedValue = (value) => {
    console.log(isNaN(value), value)
    if (value === "" || value === null || value === undefined) return ""
    if (isNaN(value)) return value
    return formatNumber(value)
  }

  return (
    <div className={`container__balanceSheetRow row--${category}`}>
      {category !== "bottomLine" && (
        <>
          <div className={`container__balanceSheetRow--item`}>{item}</div>
          <div className={`container__balanceSheetRow--weight`}>{weight}</div>
          <div
            className={`container__balanceSheetRow--armLongitudinal responsiveDisplay`}
          >
            {formattedValue(armLongitudinal)}
          </div>
          <div
            className={`container__balanceSheetRow--momentLongitudinal responsiveDisplay`}
          >
            {formattedValue(momentLongitudinal)}
          </div>
          <div
            className={`container__balanceSheetRow--armLateral responsiveDisplay`}
          >
            {formattedValue(armLateral)}
          </div>
          <div
            className={`container__balanceSheetRow--momentLateral responsiveDisplay`}
          >
            {formattedValue(momentLateral)}
          </div>
        </>
      )}
    </div>
  )
}

export default BalanceSheetRow
