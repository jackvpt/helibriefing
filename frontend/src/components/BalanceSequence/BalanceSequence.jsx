// Styles
import "./BalanceSequence.scss"

// React
import { useState } from "react"

// FontAwesome
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"

import {
  faPersonCircleMinus,
  faPersonCirclePlus,
  faPersonWalkingArrowRight,
} from "@fortawesome/free-solid-svg-icons"

// Components
import WeightInput from "../SubComponents/WeightInput/WeightInput"

// Local data
const sequenceSteps = [
  {
    origin: "Seat 2 RF",
    destinations: ["HHO on skid"],
  },
  {
    origin: "Seat 4.5",
    destinations: ["Hoist", "out"],
  },
  {
    origin: "Seat 5",
    destinations: ["Hoist", "out"],
  },

  {
    origin: "Cargo 4",
    destinations: ["Hoist", "out"],
  },

  {
    origin: "Cargo Aft",
    destinations: ["Hoist", "out"],
  },
  {
    origin: "Cargo 4.5",
    destinations: ["Hoist", "out"],
  },

  {
    origin: "Seat 3 RF",
    destinations: ["Hoist", "out"],
  },

  {
    origin: "out",
    destinations: ["Hoist", "Seat 3 RF"],
  },

  {
    origin: "out",
    destinations: ["Hoist", "Cargo 4.5"],
  },

  {
    origin: "out",
    destinations: ["Hoist", "Cargo Aft"],
  },

  {
    origin: "out",
    destinations: ["Hoist", "Cargo 4"],
  },

  {
    origin: "out",
    destinations: ["Hoist", "Seat 5 OVH"],
  },

  {
    origin: "out",
    destinations: ["Hoist", "Seat 4.5"],
  },
  { origin: "HHO on skid", destinations: ["Seat 2 RF"] },
]

const BalanceSequence = () => {
  // Local state
  const [startFuel, setStartFuel] = useState(50)
  const [hoistFuel, setHoistFuel] = useState(40)

  return (
    <div className="container__balanceSequence">
      <div className="container__balanceSequence--fuel">
        <div className="container__balanceSequence--fuel--label">
          Fuel burnt during cruise
        </div>
        <WeightInput
          value={startFuel}
          onChange={(value) => setStartFuel(value)}
          step={10}
          trash={false}
        />
      </div>

      {sequenceSteps.map((step, index) => {
        const iconA = () => {
          if (step.origin === "out") {
            return faPersonCirclePlus
          }
          return step.destinations && step.destinations[0]
            ? faPersonWalkingArrowRight
            : faPersonCircleMinus
        }

        const iconB = () => {
          if (step.destinations[1] === "out") {
            return faPersonCircleMinus
          }
          if (step.destinations[1]) {
            return faPersonWalkingArrowRight
          }
          return null
        }

        const iconC = () => {
          if (step.destinations[1] === "out") {
            return null
          }
        }

        return (
          <div key={index} className="container__balanceSequence--step">
            <span className="container__balanceSequence--step--origin">
              {step.origin !== "out" ? step.origin : ""}
            </span>
            <FontAwesomeIcon
              className="container__balanceSequence--step--icon"
              icon={iconA()}
            />
            <span className="container__balanceSequence--step--destinationA">
              {step.destinations[0] || ""}
            </span>
            <FontAwesomeIcon
              className="container__balanceSequence--step--icon"
              icon={iconB()}
            />
            <span className="container__balanceSequence--step--destination">
              {step.destinations[1] !== "out" ? step.destinations[1] : ""}
            </span>
            <FontAwesomeIcon
              className="container__balanceSequence--step--icon"
              icon={iconC()}
            />
          </div>
        )
      })}

      <div className="container__balanceSequence--fuel">
        <div className="container__balanceSequence--fuel--label">
          Fuel burnt during hoisting
        </div>
        <WeightInput
          value={hoistFuel}
          onChange={(value) => setHoistFuel(value)}
          step={10}
          trash={false}
        />
      </div>
    </div>
  )
}

export default BalanceSequence
