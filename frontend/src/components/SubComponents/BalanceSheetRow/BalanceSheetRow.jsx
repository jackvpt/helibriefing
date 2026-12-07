// Styles
import "./BalanceSheetRow.scss"

const BalanceSheetRow = ({
  category = "",
  item,
  weight,
  armLongitudinal,
  momentLongitudinal,
  armLateral,
  momentLateral,
}) => {
  if (!weight || weight === 0) return null
  
  return (
    <div className={`container__balanceSheetRow row--${category}`}>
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
    </div>
  )
}

export default BalanceSheetRow
