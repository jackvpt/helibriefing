// Styles
import "./PrintPage.scss"

// React
import { useEffect, useMemo, useState } from "react"
import { useSelector } from "react-redux"

// PDF
import { usePDF } from "@react-pdf/renderer"
import { Document as PdfDocument, Page as PdfPage, pdfjs } from "react-pdf"

// Components
import PrintDocument from "./PrintDocument/PrintDocument"

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString()

const PREVIEW_WIDTH = 700

const PrintPage = () => {
  const [numPages, setNumPages] = useState(0)

  const selectedAircraft = useSelector((state) => state.settings.selectedAircraft)
  const docPdf = useMemo(() => <PrintDocument selectedAircraft={selectedAircraft} />, [selectedAircraft])

  // Generates the PDF (blob + url) and regenerates it when docPdf changes
  const [instance, updateInstance] = usePDF()
  useEffect(() => {
    updateInstance(docPdf)
  }, [docPdf, updateInstance])

  const handleOpen = () => {
    // TODO : Capacitor Filesystem + Share en natif (instance.blob)
    if (instance.url) window.open(instance.url, "_blank")
  }

  const isReady = Boolean(instance.url) && !instance.loading && !instance.error

  return (
    <div className="container__printPage">
      <div className="container__printPage--toolbar">
        <a
          className={isReady ? "" : "disabled"}
          href={isReady ? instance.url : undefined}
          download="envelopes.pdf"
        >
          Download PDF
        </a>

        <button onClick={handleOpen} disabled={!isReady}>
          Open
        </button>

        {instance.loading && <span>Generating...</span>}
      </div>

      {instance.error && <pre>{String(instance.error)}</pre>}

      {/* Preview rendered in canvas: independent of the browser PDF viewer */}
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