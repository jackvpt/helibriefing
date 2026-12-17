// Styles
import "./HoistSequence.scss"

// React
import { useSelector } from "react-redux"

// FontAwesome
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faPersonCircleMinus,
  faPersonCirclePlus,
  faPersonWalkingArrowRight,
} from "@fortawesome/free-solid-svg-icons"

const HoistSequence = () => {
  const hoistSequence = useSelector(
    (state) => state.weightBalance.configuration.hoistSequence,
  )
  return (
    <div className="container__balanceSequence">
      <div className="container__balanceSequence--steps">
        {hoistSequence.map((move, index) => {
          let iconA = null
          if (move[0] === "outboard") iconA = faPersonCirclePlus
          else if (move[1] === "outboard") iconA = faPersonCircleMinus
          else iconA = faPersonWalkingArrowRight

          let iconB = null
          if (move[2] === "outboard") iconB = faPersonCircleMinus
          else if (move[2]) iconB = faPersonWalkingArrowRight

          return (
            <div key={index} className="container__balanceSequence--steps--row">
              <span className="container__balanceSequence--steps--row--origin">
                {move[0] !== "outboard" ? move[0] : ""}
              </span>

              <FontAwesomeIcon
                className="container__balanceSequence--steps--row--icon"
                icon={iconA}
              />

              <span className="container__balanceSequence--steps--row--destinationA">
                {move[1] || ""}
              </span>

              {iconB && (
                <FontAwesomeIcon
                  className="container__balanceSequence--steps--row--icon"
                  icon={iconB}
                />
              )}

              <span className="container__balanceSequence--steps--row--destinationB">
                {move[2] && move[2] !== "outboard" ? move[2] : ""}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default HoistSequence
