// PDF
import { View, Text, StyleSheet } from "@react-pdf/renderer"

// Utils
import { formatNumber } from "../../../../utils/formatNumber"

const styles = StyleSheet.create({
  bottomLine: {
    borderBottom: "1pt solid #000",
  },
  row: {
    flexDirection: "row",
    borderBottom: "0.5pt solid #999",
    minHeight: 15,
    alignItems: "center",
    fontSize: 8,
  },
  header: {
    backgroundColor: "#11487e",
    color: "#ffffff",
    fontWeight: "bold",
    textAlign: "center",
    textTransform: "uppercase",
  },
  total: {
    backgroundColor: "#dbebff",
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  item: {
    width: "25%",
    padding: 2,
  },
  weight: {
    width: "15%",
    padding: 2,
    textAlign: "center",
  },
  arm: {
    width: "10%",
    padding: 2,
    textAlign: "center",
  },
  moment: {
    width: "20%",
    padding: 2,
    textAlign: "center",
  },
})

const BalanceSheetRowPDF = ({
  category = "bottomLine",
  item = "",
  weight = 0,
  armLongitudinal = "",
  momentLongitudinal = "",
  armLateral = "",
  momentLateral = "",
}) => {
  if (category !== "bottomLine" && (!weight || weight === 0)) return null

  const formatValue = (value, decimals) =>{
    if (category === "header") return value
    return formatNumber(value, decimals)
  }
  return (
    <View
      wrap={false}
      style={[
        category !== "bottomLine" && styles.row,
        category === "header" && styles.header,
        category === "total" && styles.total,
        category === "bottomLine" && styles.bottomLine,
      ]}
    >
      {category !== "bottomLine" && (
        <>
          <Text style={styles.item}>{item}</Text>
          <Text style={styles.weight}>{formatValue(weight)}</Text>
          <Text style={styles.arm}>{formatValue(armLongitudinal, 2)}</Text>
          <Text style={styles.moment}>{formatValue(momentLongitudinal)}</Text>
          <Text style={styles.arm}>{formatValue(armLateral, 2)}</Text>
          <Text style={styles.moment}>{formatValue(momentLateral)}</Text>
        </>
      )}
    </View>
  )
}

export default BalanceSheetRowPDF
