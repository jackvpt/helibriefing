// Styles
import "./AircraftConfiguration.scss"

// React
import { useState } from "react"
import { useDispatch, useSelector } from "react-redux"

// Store
import { setCustomWeight } from "../../store/features/settingsSlice"
import { updateConfigurationElementWeight } from "../../store/features/weightBalanceSlice"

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
const OBJECT_COMPONENTS = {
  seat_pilot: { icon: SeatPilot, size: 550 },
  seat_pax: { icon: SeatPax, size: 500 },
  cargo: { icon: Cargo, size: 400 },
  skid: { icon: Skid, size: 400 },
  weight: { icon: Weight, size: 400 },
  hoist: { icon: Hoist, size: 400 },
}

const fixedWeight = [35, 85, 90, 104]

const AircraftConfiguration = ({ configuration }) => {
  // Redux store
  const dispatch = useDispatch()
  const selectedTrip = useSelector((state) => state.weightBalance.selectedTrip)

  // Local state
  const [imageRatio, setImageRatio] = useState(1)

  // Data from Redux store
  const customWeight = useSelector(
    (state) => state.settings.customization.customWeight,
  )

  const storeElements = useSelector(
    (state) =>
      state.weightBalance.trips[selectedTrip].configurationElements.elements,
  )

  const noSeatImage = configuration.noSeatImageSrc ?? ""

  const MM_NOSE = configuration.noSeatImage?.min_longitudinal ?? 0
  const MM_REAR = configuration.noSeatImage?.max_longitudinal ?? 0
  const MM_LEFT = configuration.noSeatImage?.min_lateral ?? 0
  const MM_RIGHT = configuration.noSeatImage?.max_lateral ?? 0
  const SPAN_LONGITUDINAL = MM_REAR - MM_NOSE
  const SPAN_LATERAL = Math.abs(MM_LEFT - MM_RIGHT)

  const OBJECT_SCALE_X = (size) => size / SPAN_LATERAL
  const OBJECT_SCALE_Y = (size) => size / SPAN_LONGITUDINAL

  const toPercent = ({ longitudinal, lateral }) => ({
    top: ((longitudinal - MM_NOSE) / SPAN_LONGITUDINAL) * 100,
    left: 100 - ((MM_RIGHT - lateral) / SPAN_LATERAL) * 100,
  })

  // Local functions
  const weightByCode = Object.fromEntries(
    storeElements.map((e) => [e.displayCode, e.weight]),
  )

  const handleObjectClick = (element) => () => {
    const currentWeight = weightByCode[element.displayCode] ?? 0
    const newWeight = currentWeight === customWeight ? 0 : customWeight

    dispatch(
      updateConfigurationElementWeight({
        tripIndex: selectedTrip,
        displayCode: element.displayCode,
        weight: newWeight,
      }),
    )
  }

  const handleClearClick = () => {
    dispatch(
      updateConfigurationElementWeight({
        tripIndex: selectedTrip,
        displayCode: "allItems",
        weight: 0,
      }),
    )
  }

  const handleDispatchClick = () => {
    const newElements = [
      // { displayCode: "LP", weight: 85 },
      { displayCode: "RP", weight: 85 },
      { displayCode: "2", weight: 85 },
      { displayCode: "3", weight: 85 },
      { displayCode: "4.5", weight: 85 },
      { displayCode: "5", weight: 85 },
      // { displayCode: "C4", weight: 50 },
      // { displayCode: "C4.5", weight: 35 },
      { displayCode: "Aft", weight: 105 },
    ]

    newElements.forEach((element) => {
      dispatch(
        updateConfigurationElementWeight({
          tripIndex: selectedTrip,
          displayCode: element.displayCode,
          weight: element.weight,
        }),
      )
    })
  }

  return (
    <>
      <div className="container__aircraftConfiguration">
        <div
          className="container__aircraftConfiguration--image"
          style={{ aspectRatio: `${1 / imageRatio}` }}
        >
          <img
            className="container__aircraftConfiguration--image--aircraft"
            src={noSeatImage}
            alt={`Picture of ${configuration.name}`}
            onLoad={(e) =>
              setImageRatio(
                e.currentTarget.naturalWidth / e.currentTarget.naturalHeight,
              )
            }
            onError={(e) => {
              e.currentTarget.onerror = null
              e.currentTarget.src = "/default-avatar.png"
            }}
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              width: `${imageRatio * 100}%`,
              height: `${100 / imageRatio}%`,
              transform: "translate(-50%, -50%) rotate(90deg)",
            }}
          />

          {/** Objects */}
          {configuration.elements.map((element) => {
            const { longitudinal, lateral } = element.arm
            const displayOffset = element.displayOffset ?? {
              longitudinal: 0,
              lateral: 0,
            }
            const offsetLongitudinal = longitudinal + displayOffset.longitudinal
            const offsetLateral = lateral + displayOffset.lateral

            const { left, top } = toPercent({
              longitudinal,
              lateral,
            })

            const { left: offsetLeft, top: offsetTop } = toPercent({
              longitudinal: offsetLongitudinal,
              lateral: offsetLateral,
            })

            const Component =
              OBJECT_COMPONENTS[element.elementType].icon ?? SeatPax
            const size = OBJECT_COMPONENTS[element.elementType].size ?? 500
            const isOccupied = (weightByCode[element.displayCode] ?? 0) > 0
            
            return (
              <div key={element.id}>
                <div
                  className="container__aircraftConfiguration--image--offsetLine"
                  key={element.name}
                >
                  <svg
                    width="100%"
                    height="100%"
                    style={{ overflow: "visible" }}
                  >
                    <line
                      x1={`${left}%`}
                      y1={`${top}%`}
                      x2={`${offsetLeft}%`}
                      y2={`${offsetTop}%`}
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <circle cx={`${left}%`} cy={`${top}%`} r="4" fill="black" />
                  </svg>
                </div>
                <div
                  className="container__aircraftConfiguration--image--element"
                  onClick={handleObjectClick(element)}
                  style={{
                    left: `${offsetLeft - (OBJECT_SCALE_X(size) * 100) / 2}%`,
                    top: `${offsetTop - (OBJECT_SCALE_Y(size) * 100) / 2}%`,
                    width: `${OBJECT_SCALE_X(size) * 100}%`,
                    height: `${OBJECT_SCALE_Y(size) * 100}%`,
                  }}
                >
                  <div
                    className={`container__aircraftConfiguration--image--element--text ${isOccupied ? "text--occupied" : ""}`}
                  >
                    {element.displayCode}
                  </div>

                  <div className="container__aircraftConfiguration--image--element--weight">
                    {weightByCode[element.displayCode] > 0
                      ? weightByCode[element.displayCode]
                      : ""}
                  </div>

                  <Component
                    className={`container__aircraftConfiguration--image--element--component ${isOccupied ? "component--occupied" : ""}`}
                    role="img"
                    aria-label={`Siège ${element.displayCode}`}
                    style={{
                      transform: `rotate(${element.orientation ?? 0}deg)`,
                      transformOrigin: "center",
                    }}
                  />
                </div>
              </div>
            )
          })}
        </div>
        <div className="container__aircraftConfiguration--image--customWeight">
          <div className="container__aircraftConfiguration--image--customWeight--name">
            Custom weight
          </div>
          <WeightInput
            value={customWeight}
            onChange={(weight) =>
              dispatch(setCustomWeight(weight === null ? 0 : Number(weight)))
            }
            trash={false}
          />
          <div className="container__aircraftConfiguration--image--customWeight--buttonsBlock">
            {fixedWeight.map((weight) => (
              <button
                key={weight}
                type="button"
                className="container__aircraftConfiguration--image--customWeight--buttonsBlock--button"
                aria-controls={"Fixed weight"}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => dispatch(setCustomWeight(weight))}
              >
                {weight}
              </button>
            ))}
          </div>
        </div>
        <div className="container__aircraftConfiguration--image--tools">
          <button
            type="button"
            className="container__aircraftConfiguration--image--tools--button buttonClear"
            onClick={() => handleClearClick()}
          >
            Clear
          </button>
          <button
            type="button"
            className="container__aircraftConfiguration--image--tools--button buttonDispatch"
            onClick={() => handleDispatchClick()}
          >
            Dispatch
          </button>
        </div>
      </div>
    </>
  )
}

export default AircraftConfiguration
