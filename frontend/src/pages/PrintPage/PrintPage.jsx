// Styles
import "./PrintPage.scss"

import { useEffect, useMemo, useState } from "react"
import { useSelector } from "react-redux"

// PDF
import { usePDF } from "@react-pdf/renderer"
import { Document as PdfDocument, Page as PdfPage, pdfjs } from "react-pdf"

// Hooks
import useEnvelopeData from "../../hooks/useEnvelopeData"

// Components
import PrintDocument from "./PrintDocument/PrintDocument"
import CustomButton from "../../components/SubComponents/CustomButton/CustomButton"

// Functions
import { dateToCustomYYMMDDHHMM } from "../../utils/formatNumber"

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString()

const PREVIEW_WIDTH = 700

const PrintPage = () => {
  const [numPages, setNumPages] = useState(0)

  const selectedAircraft = useSelector(
    (state) => state.settings.selectedAircraft,
  )
  const weightBalance = useSelector((state) => state.weightBalance)
  const diagramProps = useEnvelopeData()
  console.log("diagramProps", diagramProps)

  const docPdf = useMemo(() => {
    if (!selectedAircraft || !diagramProps) return null

    return (
      <PrintDocument
        selectedAircraft={selectedAircraft}
        weightBalance={weightBalance}
        diagramProps={diagramProps}
      />
    )
  }, [selectedAircraft, weightBalance, diagramProps])

  const [instance, updateInstance] = usePDF()

  // Regenerate the PDF when the document data changes
  useEffect(() => {
    if (docPdf) updateInstance(docPdf)
  }, [docPdf, updateInstance])

  const isReady =
    Boolean(docPdf && instance.url) && !instance.loading && !instance.error

  const handleDownload = () => {
    if (!isReady) return

    const link = document.createElement("a")
    link.href = instance.url
    const timestamp = dateToCustomYYMMDDHHMM(new Date())
    link.download = `Weight & balance ${selectedAircraft.registration} ${timestamp}.pdf`
    link.click()
  }

  // Open the print dialog
  const handlePrint = () => window.print()

  return (
    <div className="container__printPage">
      <div className="container__printPage--toolbar">
        <CustomButton
          label={instance.loading ? "Generating..." : "Download PDF"}
          loading={instance.loading}
          disabled={!isReady}
          onClick={handleDownload}
        />
        <CustomButton label="Print" disabled={!isReady} onClick={handlePrint} />
      </div>

      {instance.error && <pre>{String(instance.error)}</pre>}

      {/* Preview rendered independently of the browser PDF viewer */}
      {isReady && (
        <div className="container__printPage--preview">
          <PdfDocument
            file={instance.url}
            onLoadSuccess={({ numPages }) => setNumPages(numPages)}
            loading="Loading preview..."
            error="Unable to display the preview."
          >
            {Array.from({ length: numPages }, (_, i) => (
              <PdfPage
                key={i}
                pageNumber={i + 1}
                width={PREVIEW_WIDTH}
                devicePixelRatio={3}
                renderTextLayer={false}
                renderAnnotationLayer={false}
              />
            ))}
          </PdfDocument>
        </div>
      )}
    </div>
  )
}

export default PrintPage
