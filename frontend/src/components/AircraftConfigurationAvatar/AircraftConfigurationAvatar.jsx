import "./AircraftConfigurationAvatar.scss"

// React
import { useState } from "react"

// Constants
import { OBJECT_COMPONENTS_SIZE } from "../../data/constants"

// Images
import SeatPax from "../../assets/images/seat_pax.svg?react"
import SeatPilot from "../../assets/images/seat_pilot.svg?react"

// Constants
const OBJECT_COMPONENTS_ICONS = {
  seat_pilot: SeatPilot,
  seat_pax: SeatPax,
}

const AircraftConfigurationAvatar = ({ configuration }) => {
  // Local state
  const [imageRatio, setImageRatio] = useState(1)

  const units = configuration.units ?? ""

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

  return (
    <>
      <div className="container__aircraftConfigurationAvatar">
        <div
          className="container__aircraftConfigurationAvatar--image"
          style={{ aspectRatio: `${1 / imageRatio}` }}
        >
          <img
            className="container__aircraftConfigurationAvatar--image--aircraft"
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
          {configuration.elements
            .filter(
              (element) =>
                element.elementType === "seat_pax" ||
                element.elementType === "seat_pilot",
            )
            .map((element) => {
              const { longitudinal, lateral } = element.arm
              const displayOffset = element.displayOffset ?? {
                longitudinal: 0,
                lateral: 0,
              }
              const offsetLongitudinal =
                longitudinal + displayOffset.longitudinal
              const offsetLateral = lateral + displayOffset.lateral

              const { left: offsetLeft, top: offsetTop } = toPercent({
                longitudinal: offsetLongitudinal,
                lateral: offsetLateral,
              })

              const Component =
                OBJECT_COMPONENTS_ICONS[element.elementType] ?? SeatPax
              let size = OBJECT_COMPONENTS_SIZE[element.elementType] ?? 500
              units.length === "meters" && (size = size / 1000)
              return (
                <div key={element.name}>
                  <div
                    className="container__aircraftConfigurationAvatar--image--element"
                    style={{
                      left: `${offsetLeft - (OBJECT_SCALE_X(size) * 100) / 2}%`,
                      top: `${offsetTop - (OBJECT_SCALE_Y(size) * 100) / 2}%`,
                      width: `${OBJECT_SCALE_X(size) * 100}%`,
                      height: `${OBJECT_SCALE_Y(size) * 100}%`,
                    }}
                  >
                    <Component
                      className={`container__aircraftConfigurationAvatar--image--element--component component--occupied`}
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
      </div>
    </>
  )
}

export default AircraftConfigurationAvatar
