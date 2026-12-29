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
    paddingBottom: 60,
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
  signatureBox: {
    position: "absolute",
    bottom: 15,
    right: 30,
    width: 180,
    height: 55,
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 4,
    justifyContent: "space-between",
  },
  signatureDate: {
    fontSize: 8,
    color: "#666",
    textAlign: "right",
  },
  signatureLabel: {
    fontSize: 8,
    fontStyle: "italic",
    color: "#666",
  },
  footer: {
    position: "absolute",
    bottom: 15,
    left: 30,
    right: 30,
    fontSize: 6,
    textAlign: "center",
    color: "#666",
  },
})

const PrintDocument = ({ selectedAircraft, weightBalance, diagramProps }) => {
  // Store
  const units = selectedAircraft.units
  const { nbTrips } = getBalanceSheetData(weightBalance)

  // Balance sheet data, one per trip
  const tripsData = Array.from({ length: nbTrips }, (_, tripIndex) =>
    getBalanceSheetData({ ...weightBalance, selectedTrip: tripIndex }),
  )

  const renderBalanceSheet = (index, data) =>
    data && (
      <>
        <Text
          style={styles.h2}
        >{`Balance sheet ${nbTrips > 1 ? `- Trip ${index + 1}` : ""}`}</Text>
        <BalanceSheetContent
          data={data}
          units={units}
          Row={BalanceSheetRowPDF}
          Container={View}
        />
      </>
    )

  const envelopes = (
    <>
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
    </>
  )

  // Page 1: envelopes + first trip
  const [firstTrip, ...otherTrips] = tripsData
  const pages = [{ left: envelopes, right: renderBalanceSheet(0, firstTrip) }]

  // Following pages: two trips per page
  for (let index = 0; index < otherTrips.length; index += 2) {
    pages.push({
      left: renderBalanceSheet(index + 1, otherTrips[index]),
      right: renderBalanceSheet(index + 2, otherTrips[index + 1]),
    })
  }

    const printedAt = new Date().toLocaleString("fr-FR", {
    dateStyle: "short",
    timeStyle: "short",
  })

  return (
    <Document title={`Weight & Balance ${selectedAircraft.registration} ${printedAt}`}>
      {pages.map(({ left, right }, pageIndex) => (
        <Page
          key={pageIndex}
          size="A4"
          orientation="landscape"
          style={styles.page}
        >
          {/* Full-width title */}
          <Text style={styles.h1}>
            Weight & Balance {selectedAircraft.registration}
          </Text>

          {/* Two columns */}
          <View style={styles.columns}>
            <View style={styles.columnLeft}>{left}</View>
            <View style={styles.columnRight}>{right}</View>
          </View>

          {/* Signature box */}
          <View style={styles.signatureBox} fixed>
            <Text style={styles.signatureLabel}>Signature</Text>
            <Text style={styles.signatureDate}>{printedAt}</Text>
          </View>

          {/* Footer */}
          <Text
            style={styles.footer}
            fixed
            render={({ pageNumber, totalPages }) =>
              `Page ${pageNumber} / ${totalPages}`
            }
          />
        </Page>
      ))}
    </Document>
  )
}

export default PrintDocument
