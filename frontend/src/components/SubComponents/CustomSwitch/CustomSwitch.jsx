// Styles
import "./CustomSwitch.scss"

const CustomSwitch = ({ value, onChange, leftLabel = "", rightLabel = "" }) => {
  const toggle = () => onChange(value === "left" ? "right" : "left")

  return (
    <div className="container__customSwitch">
      {leftLabel && (
        <button
          type="button"
          className={`container__customSwitch--label ${value === "left" ? "active" : ""}`}
          onClick={() => onChange("left")}
        >
          {leftLabel}
        </button>
      )}

      <button
        type="button"
        role="switch"
        aria-checked={value === "right"}
        aria-label={`${leftLabel} / ${rightLabel}`}
        className="container__customSwitch--track"
        data-position={value}
        onClick={toggle}
      >
        <span className="container__customSwitch--thumb" />
      </button>

      {rightLabel && (
        <button
          type="button"
          className={`container__customSwitch--label ${value === "right" ? "active" : ""}`}
          onClick={() => onChange("right")}
        >
          {rightLabel}
        </button>
      )}
    </div>
  )
}

export default CustomSwitch
