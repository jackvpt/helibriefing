// PDF
import { Document, Page, View, Text, StyleSheet } from "@react-pdf/renderer"

const styles = StyleSheet.create({
  page: { padding: 30, fontSize: 10 },
  h1: { fontSize: 16, marginBottom: 8 },
  h2: { fontSize: 12, marginTop: 14, marginBottom: 6 },
  headerRow: {
    flexDirection: "row",
    borderBottom: "1pt solid #000",
    fontWeight: "bold",
  },
  row: { flexDirection: "row", borderBottom: "0.5pt solid #999" },
  cell: { flex: 1, padding: 3 },
  cellRight: { flex: 1, padding: 3, textAlign: "right" },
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

const PrintDocument = ({ selectedAircraft }) => {
  return (
    <Document title={`Masse et centrage `}>
      {/* Page 1 : tableau */}
      <Page size="A4" orientation="landscape" style={styles.page}>
        <Text style={styles.h1}>{selectedAircraft.registration}</Text>

        <View style={styles.headerRow} fixed>
          <Text style={styles.cell}>Item</Text>
          <Text style={styles.cellRight}>Weight</Text>
          <Text style={styles.cellRight}>Arm</Text>
        </View>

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
