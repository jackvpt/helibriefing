// Styles
import "./AircraftConfiguration.scss"

// React
import { Fragment } from "react"
import { useDispatch, useSelector } from "react-redux"

// Store
import { setCustomWeight } from "../../store/features/settingsSlice"
import { updateConfigurationElementWeight } from "../../store/features/weightBalanceSlice"

// FontAwesome
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faTrash } from "@fortawesome/free-solid-svg-icons"

// Images
import SeatPax from "../../assets/images/seat_pax.svg?react"
import SeatPilot from "../../assets/images/seat_pilot.svg?react"
import Cargo from "../../assets/images/cargo.svg?react"
import Skid from "../../assets/images/skid.svg?react"
import Weight from "../../assets/images/weight.svg?react"
import Hoist from "../../assets/images/hoist.svg?react"

// Components
import WeightInput from "../SubComponents/WeightInput/WeightInput"

// Constants
import { OBJECT_COMPONENTS_SIZE } from "../../data/constants"

const OBJECT_ICONS = {
  seat_pilot: SeatPilot,
  seat_pax: SeatPax,
  cargo: Cargo,
  skid: Skid,
  weight: Weight,
  hoist: Hoist,
}

const FIXED_WEIGHTS = [35, 85, 90, 104]
const DEFAULT_IMAGE = "/default-avatar.png"
const DEFAULT_SIZE = 500
const BLOCK = "container__aircraftConfiguration"

const AircraftConfiguration = ({ configuration }) => {
  const {
    name,
    units,
    noSeatImage,
    noSeatImageSrc,
    elements = [],
  } = configuration

  // Redux store
  const dispatch = useDispatch()
  const selectedTrip = useSelector((state) => state.weightBalance.selectedTrip)
  const customWeight = useSelector(
    (state) => state.settings.customization.customWeight,
  )
  const storeElements = useSelector(
    (state) =>
      state.weightBalance.trips[selectedTrip].configurationElements.elements,
  )

  const weightByCode = Object.fromEntries(
    storeElements.map((e) => [e.displayCode, e.weight]),
  )

  // Geometry
  const minLongitudinal = noSeatImage?.min_longitudinal ?? 0
  const maxLongitudinal = noSeatImage?.max_longitudinal ?? 0
  const minLateral = noSeatImage?.min_lateral ?? 0
  const maxLateral = noSeatImage?.max_lateral ?? 0

  const spanLongitudinal = maxLongitudinal - minLongitudinal
  const spanLateral = Math.abs(maxLateral - minLateral)
  const hasBounds = spanLongitudinal > 0 && spanLateral > 0
  const imageRatio = hasBounds ? spanLongitudinal / spanLateral : 1

  const toPercent = (longitudinal, lateral) => ({
    x: 100 - ((maxLateral - lateral) / spanLateral) * 100,
    y: ((longitudinal - minLongitudinal) / spanLongitudinal) * 100,
  })

  // Handlers
  const updateWeight = (displayCode, weight) =>
    dispatch(
      updateConfigurationElementWeight({
        tripIndex: selectedTrip,
        displayCode,
        weight,
      }),
    )

  const toggleElement = (displayCode) => {
    const currentWeight = weightByCode[displayCode] ?? 0
    updateWeight(
      displayCode,
      currentWeight === customWeight ? 0 : customWeight,
    )
  }

  const handleKeyDown = (displayCode) => (e) => {
    if (e.key !== "Enter" && e.key !== " ") return
    e.preventDefault()
    toggleElement(displayCode)
  }

  const handleImageError = (e) => {
    if (e.currentTarget.src.endsWith(DEFAULT_IMAGE)) return
    e.currentTarget.src = DEFAULT_IMAGE
  }

  const renderElement = (element) => {
    const { displayCode, elementType, arm, displayOffset, orientation } =
      element

    const origin = toPercent(arm.longitudinal, arm.lateral)
    const center = toPercent(
      arm.longitudinal + (displayOffset?.longitudinal ?? 0),
      arm.lateral + (displayOffset?.lateral ?? 0),
    )

    const baseSize = OBJECT_COMPONENTS_SIZE[elementType] ?? DEFAULT_SIZE
    const size = units?.length === "meters" ? baseSize / 1000 : baseSize
    const width = (size / spanLateral) * 100
    const height = (size / spanLongitudinal) * 100

    const weight = weightByCode[displayCode] ?? 0
    const isOccupied = weight > 0
    const Icon = OBJECT_ICONS[elementType] ?? SeatPax

    return (
      <Fragment key={element.name}>
        <div className={`${BLOCK}--image--offsetLine`}>
          <svg width="100%" height="100%" style={{ overflow: "visible" }}>
            <line
              x1={`${origin.x}%`}
              y1={`${origin.y}%`}
              x2={`${center.x}%`}
              y2={`${center.y}%`}
              stroke="currentColor"
              strokeWidth="2"
            />
            <circle
              cx={`${origin.x}%`}
              cy={`${origin.y}%`}
              r="4"
              fill="black"
            />
          </svg>
        </div>

        <div
          className={`${BLOCK}--image--element`}
          role="button"
          tabIndex={0}
          aria-pressed={isOccupied}
          aria-label={`${displayCode} ${isOccupied ? weight : ""}`}
          onClick={() => toggleElement(displayCode)}
          onKeyDown={handleKeyDown(displayCode)}
          style={{
            left: `${center.x - width / 2}%`,
            top: `${center.y - height / 2}%`,
            width: `${width}%`,
            height: `${height}%`,
          }}
        >
          <div
            className={`${BLOCK}--image--element--text ${isOccupied ? "text--occupied" : ""}`}
          >
            {displayCode}
          </div>

          <div className={`${BLOCK}--image--element--weight`}>
            {isOccupied ? weight : ""}
          </div>

          <Icon
            className={`${BLOCK}--image--element--component ${isOccupied ? "component--occupied" : ""}`}
            aria-hidden="true"
            style={{
              transform: `rotate(${orientation ?? 0}deg)`,
              transformOrigin: "center",
            }}
          />
        </div>
      </Fragment>
    )
  }

  return (
    <div className={BLOCK}>
      <div className={`${BLOCK}--tools`}>
        <button
          type="button"
          className={`${BLOCK}--tools--button buttonClear`}
          onClick={() => updateWeight("allItems", 0)}
        >
          <FontAwesomeIcon icon={faTrash} /> Reset
        </button>
      </div>

      <div
        className={`${BLOCK}--image`}
        style={{ aspectRatio: `${1 / imageRatio}` }}
      >
        <img
          key={noSeatImageSrc}
          className={`${BLOCK}--image--aircraft`}
          src={noSeatImageSrc || DEFAULT_IMAGE}
          alt={`Picture of ${name}`}
          onError={handleImageError}
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            width: `${imageRatio * 100}%`,
            height: `${100 / imageRatio}%`,
            maxWidth: "none",
            transform: "translate(-50%, -50%) rotate(90deg)",
          }}
        />

        {hasBounds && elements.map(renderElement)}
      </div>

      <div className={`${BLOCK}--image--customWeight`}>
        <div className={`${BLOCK}--image--customWeight--name`}>
          Custom weight
          <WeightInput
            value={customWeight}
            onChange={(weight) => dispatch(setCustomWeight(Number(weight ?? 0)))}
            trash={false}
          />
        </div>
        <div className={`${BLOCK}--image--customWeight--buttonsBlock`}>
          {FIXED_WEIGHTS.map((weight) => (
            <button
              key={weight}
              type="button"
              className={`${BLOCK}--image--customWeight--buttonsBlock--button`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => dispatch(setCustomWeight(weight))}
            >
              {weight}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default AircraftConfiguration