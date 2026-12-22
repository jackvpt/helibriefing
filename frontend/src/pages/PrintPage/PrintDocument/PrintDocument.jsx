// PDF
import { Document, Page, View, Text, StyleSheet } from "@react-pdf/renderer"

// Components
import BalanceSheetContent from "../../WeightBalancePage.jsx/BalanceSheet/BalanceSheetContent/BalanceSheetContent"
import BalanceSheetRowPDF from "../../WeightBalancePage.jsx/BalanceSheet/BalanceSheetRow/BalanceSheetRowPDF"

// Utils
import { getBalanceSheetData } from "../../../utils/balanceSheetCalculations"

const styles = StyleSheet.create({
  page: {
    padding: 30,
    paddingBottom: 40,
    fontSize: 10,
  },
  h1: {
    fontSize: 16,
    marginBottom: 12,
  },
  h2: {
    fontSize: 12,
    marginBottom: 6,
  },
  columns: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  columnLeft: {
    flex: 1,
    marginRight: 10,
  },
  columnRight: {
    flex: 1,
    marginLeft: 10,
  },
  footer: {
    position: "absolute",
    bottom: 15,
    left: 30,
    right: 30,
    fontSize: 8,
    textAlign: "center",
    color: "#666",
  },
})

const PrintDocument = ({ selectedAircraft, weightBalance }) => {
  // Balance sheet data
  const balanceSheetData = getBalanceSheetData(weightBalance)

 return (
    <Document title="Masse et centrage">
      <Page size="A4" orientation="landscape" style={styles.page}>

        {/* Full-width title */}
        <Text style={styles.h1}>
          {selectedAircraft.registration} - Weight & Balance
        </Text>

        {/* Two columns */}
        <View style={styles.columns}>

          {/* Left column */}
          <View style={styles.columnLeft}>
            <Text style={styles.h2}>Balance sheet</Text>

            <BalanceSheetContent
              data={balanceSheetData}
              Row={BalanceSheetRowPDF}
              Container={View}
            />
          </View>

          {/* Right column */}
          <View style={styles.columnRight}>
            <Text style={styles.h2}>CG envelope</Text>

            {/* CG chart */}
          </View>

        </View>

        {/* Footer */}
        <Text
          style={styles.footer}
          fixed
          render={({ pageNumber, totalPages }) =>
            `${pageNumber} / ${totalPages}`
          }
        />

      </Page>
    </Document>
  )
}

export default PrintDocument