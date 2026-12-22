// PDF
import { View, Text, StyleSheet } from "@react-pdf/renderer"

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    borderBottom: "0.5pt solid #999",
    minHeight: 15,
    alignItems: "center",
    fontSize: 8,
  },
  header: {
    backgroundColor: "#333333",
    color: "#ffffff",
    fontWeight: "bold",
  },
  total: {
    backgroundColor: "#e5e5e5",
    fontWeight: "bold",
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
  category = "row",
  item,
  weight,
  armLongitudinal,
  momentLongitudinal,
  armLateral,
  momentLateral,
}) => {
  const formatValue = (value) => {
    if (value === undefined || value === null || value === "") {
      return ""
    }

    return typeof value === "number"
      ? value.toLocaleString("en-GB", {
          maximumFractionDigits: 2,
        })
      : value
  }

  return (
    <View
      wrap={false}
      style={[
        styles.row,
        category === "header" ? styles.header : {},
        category === "total" ? styles.total : {},
      ]}
    >
      <Text style={styles.item}>{item}</Text>
      <Text style={styles.weight}>{formatValue(weight)}</Text>
      <Text style={styles.arm}>{formatValue(armLongitudinal)}</Text>
      <Text style={styles.moment}>{formatValue(momentLongitudinal)}</Text>
      <Text style={styles.arm}>{formatValue(armLateral)}</Text>
      <Text style={styles.moment}>{formatValue(momentLateral)}</Text>
    </View>
  )
}

export default BalanceSheetRowPDF
