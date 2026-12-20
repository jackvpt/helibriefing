// 🎨 Styles
import "./PrintPage.scss"

// React PDF
import { Document, Page, View, Text, Svg, Path, Circle, G, StyleSheet, PDFDownloadLink, pdf } from "@react-pdf/renderer"




const styles = StyleSheet.create({
  page: { padding: 30, fontSize: 10 },
  h1: { fontSize: 16, marginBottom: 8 },
  row: { flexDirection: "row", borderBottom: "0.5pt solid #999" },
  cell: { flex: 1, padding: 3 },
})

const PrintPage = ({ aircraft, rows, envelopes }) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <Text style={styles.h1}>{aircraft.registration}</Text>

      {/* Tableau */}
      {rows.map((r, i) => (
        <View key={i} style={styles.row} wrap={false}>
          <Text style={styles.cell}>{r.label}</Text>
          <Text style={styles.cell}>{r.weight}</Text>
          <Text style={styles.cell}>{r.arm}</Text>
        </View>
      ))}
    </Page>

    <Page size="A4" orientation="landscape" style={styles.page}>
      {/* Diagramme : composant dédié basé sur Svg */}
      <EnvelopeDiagramPdf envelope={envelopes[0]} direction="longitudinal" />
    </Page>
  </Document>
)

export default PrintPage