// Styles
import "./WeightInput.scss"

// React
import { useRef } from "react"

// FontAwesome
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faTrashCan } from "@fortawesome/free-solid-svg-icons"

import { faCaretUp, faCaretDown } from "@fortawesome/free-solid-svg-icons"

const WeightInput = ({
  value,
  onChange,
  step = 5,
  min = 0,
  max = null,
  emptyIfZero=true,
  trash = true,
}) => {
  const justFocused = useRef(false)
  const hasMax = max !== null && max !== undefined

  const adjust = (delta) => {
    const q = (value ?? 0) / step
    const EPS = 1e-9 // tolérance flottants
    const target =
      delta > 0
        ? (Math.floor(q + EPS) + 1) * step
        : (Math.ceil(q - EPS) - 1) * step
    const raw = Math.round(target * 1000) / 1000
    const next = hasMax ? Math.min(max, Math.max(min, raw)) : Math.max(min, raw)
    onChange(next)
  }

  return (
    <div className="container__weightInput">
      <div className="container__weightInput--inputBlock">
        <input
          className="container__weightInput--inputBlock--input"
          type="number"
          min={min}
          max={hasMax ? max : undefined}
          step="any"
          inputMode="decimal"
          value={emptyIfZero && (!value || value <= 0) ? "" : value}
          onChange={(e) =>
            onChange(e.target.value === "" ? null : Number(e.target.value))
          }
          onFocus={(e) => {
            justFocused.current = true
            e.target.select()
          }}
          onMouseUp={(e) => {
            if (justFocused.current) {
              e.preventDefault()
              justFocused.current = false
            }
          }}
          onWheel={(e) => e.target.blur()}
        />
        <div className="container__weightInput--inputBlock--buttons">
          <button
            type="button"
            className="container__weightInput--inputBlock--buttons--buttonAdjust"
            aria-label={`Increase of ${step}`}
            aria-controls={"Increase"}
            onMouseDown={(e) => e.preventDefault()} // Keep focus on input when clicking the button
            onClick={() => adjust(step)}
          >
            <FontAwesomeIcon icon={faCaretUp} size="sm" />
          </button>

          <button
            type="button"
            className="container__weightInput--inputBlock--buttons--buttonAdjust"
            aria-label="Decrease"
            tabIndex={-1}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => adjust(-step)}
          >
            <FontAwesomeIcon icon={faCaretDown} size="sm" />
          </button>
        </div>
      </div>

      {trash && (
        <FontAwesomeIcon
          className="container__weightInput--buttonTrash"
          icon={faTrashCan}
          onClick={() => onChange(null)}
        />
      )}
    </div>
  )
}

export default WeightInput
