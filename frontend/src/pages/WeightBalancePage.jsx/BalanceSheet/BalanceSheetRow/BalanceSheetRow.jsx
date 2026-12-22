// Styles
import "./BalanceSheetRow.scss"

const BalanceSheetRow = ({
  category = "bottomLine",
  item = "",
  weight = 0,
  armLongitudinal = "",
  momentLongitudinal = "",
  armLateral = "",
  momentLateral = "",
}) => {
  if (category !== "bottomLine" && (!weight || weight === 0)) return null

  return (
    <div className={`container__balanceSheetRow row--${category}`}>
      {category !== "bottomLine" && (
        <>
          <div className={`container__balanceSheetRow--item`}>{item}</div>
          <div className={`container__balanceSheetRow--weight `}>{weight}</div>
          <div className={`container__balanceSheetRow--armLongitudinal `}>
            {armLongitudinal}
          </div>
          <div className={`container__balanceSheetRow--momentLongitudinal `}>
            {momentLongitudinal}
          </div>
          <div className={`container__balanceSheetRow--armLateral `}>
            {armLateral}
          </div>
          <div className={`container__balanceSheetRow--momentLateral `}>
            {momentLateral}
          </div>
        </>
      )}
    </div>
  )
}

export default BalanceSheetRow
