// PDF
import { Document, Page, View, Text, StyleSheet } from "@react-pdf/renderer"

// Components
import BalanceSheetContent from "../../WeightBalancePage.jsx/BalanceSheet/BalanceSheetContent/BalanceSheetContent"
import BalanceSheetRowPDF from "../../WeightBalancePage.jsx/BalanceSheet/BalanceSheetRow/BalanceSheetRowPDF"
import EnvelopeDiagramPDF from "../../WeightBalancePage.jsx/EnvelopeDiagram/EnvelopeDiagramPdf"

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
    marginBottom: 24,
    textAlign: "center",
  },
  h2: {
    fontSize: 12,
    fontWeight: "bold",
    marginBottom: 12,
    textAlign: "center",
  },
  columns: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  columnLeft: {
    flex: 1,
    marginRight: 15,
  },
  columnRight: {
    flex: 1,
    marginLeft: 15,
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

const PrintDocument = ({ selectedAircraft, weightBalance, diagramProps }) => {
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
            <Text style={styles.h2}>COG envelope</Text>
            <EnvelopeDiagramPDF
              {...diagramProps}
              direction="longitudinal"
              points={diagramProps.cogLongitudinalPoints}
            />
            <EnvelopeDiagramPDF
              {...diagramProps}
              direction="lateral"
              points={diagramProps.cogLateralPoints}
            />
          </View>

          {/* Right column */}
          <View style={styles.columnRight}>
            <Text style={styles.h2}>Balance sheet</Text>
            <BalanceSheetContent
              data={balanceSheetData}
              Row={BalanceSheetRowPDF}
              Container={View}
            />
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
