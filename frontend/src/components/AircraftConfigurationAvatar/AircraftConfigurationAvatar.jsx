import "./AircraftConfigurationAvatar.scss"

// Constants
import { OBJECT_COMPONENTS_SIZE } from "../../data/constants"

// Images
import SeatPax from "../../assets/images/seat_pax.svg?react"
import SeatPilot from "../../assets/images/seat_pilot.svg?react"

const SEAT_ICONS = {
  seat_pilot: SeatPilot,
  seat_pax: SeatPax,
}

const DEFAULT_IMAGE = "/default-avatar.png"
const DEFAULT_SIZE = 500
const BLOCK = "container__aircraftConfigurationAvatar"

const AircraftConfigurationAvatar = ({ configuration }) => {
  const {
    name,
    units,
    noSeatImage,
    noSeatImageSrc,
    elements = [],
  } = configuration

  const minLongitudinal = noSeatImage?.min_longitudinal ?? 0
  const maxLongitudinal = noSeatImage?.max_longitudinal ?? 0
  const minLateral = noSeatImage?.min_lateral ?? 0
  const maxLateral = noSeatImage?.max_lateral ?? 0

  const spanLongitudinal = maxLongitudinal - minLongitudinal
  const spanLateral = Math.abs(maxLateral - minLateral)
  const hasBounds = spanLongitudinal > 0 && spanLateral > 0

  // Ratio largeur / hauteur de l'image source (avant rotation)
  const imageRatio = hasBounds ? spanLongitudinal / spanLateral : 1

  const seats = hasBounds
    ? elements.filter(({ elementType }) => elementType in SEAT_ICONS)
    : []

  const getSeatStyle = ({ elementType, arm, displayOffset }) => {
    const longitudinal = arm.longitudinal + (displayOffset?.longitudinal ?? 0)
    const lateral = arm.lateral + (displayOffset?.lateral ?? 0)

    const baseSize = OBJECT_COMPONENTS_SIZE[elementType] ?? DEFAULT_SIZE
    const size = units?.length === "meters" ? baseSize / 1000 : baseSize

    const width = (size / spanLateral) * 100
    const height = (size / spanLongitudinal) * 100
    const centerX = 100 - ((maxLateral - lateral) / spanLateral) * 100
    const centerY =
      ((longitudinal - minLongitudinal) / spanLongitudinal) * 100

    return {
      left: `${centerX - width / 2}%`,
      top: `${centerY - height / 2}%`,
      width: `${width}%`,
      height: `${height}%`,
    }
  }

  const handleImageError = (e) => {
    if (e.currentTarget.src.endsWith(DEFAULT_IMAGE)) return
    e.currentTarget.src = DEFAULT_IMAGE
  }

  return (
    <div className={BLOCK}>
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

        {seats.map((seat) => {
          const Seat = SEAT_ICONS[seat.elementType]

          return (
            <div
              key={seat.name}
              className={`${BLOCK}--image--element`}
              style={getSeatStyle(seat)}
            >
              <Seat
                className={`${BLOCK}--image--element--component component--occupied`}
                role="img"
                aria-label={`Siège ${seat.displayCode}`}
                style={{
                  transform: `rotate(${seat.orientation ?? 0}deg)`,
                  transformOrigin: "center",
                }}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default AircraftConfigurationAvatar