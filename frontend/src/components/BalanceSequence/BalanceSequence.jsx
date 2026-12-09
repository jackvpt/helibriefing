// Styles
import "./BalanceSequence.scss"

// React
import { useEffect, useMemo } from "react"
import { useDispatch, useSelector } from "react-redux"

// Store
import {
  setHoistSequenceFuel,
  setHoistStepsConfigurationElements,
} from "../../store/features/weightBalanceSlice"

// FontAwesome
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faPersonCircleMinus,
  faPersonCirclePlus,
  faPersonWalkingArrowRight,
} from "@fortawesome/free-solid-svg-icons"

// Components
import WeightInput from "../SubComponents/WeightInput/WeightInput"

// Special location used for people who are outside the helicopter
const OUT = "out"

// Local data (source of truth)
// Each step describes a chain of positions: origin -> destinations[0] -> destinations[1]...
const sequenceSteps = [
  { origin: "Seat 2 RF", destinations: ["HHO on skid"] },
  { origin: "Seat 4.5 OVH", destinations: ["Hoist", OUT] },
  { origin: "Seat 5 OVH", destinations: ["Hoist", OUT] },
  { origin: "Cargo 4", destinations: ["Hoist", OUT] },
  { origin: "Cargo Aft", destinations: ["Hoist", OUT] },
  { origin: "Cargo 4.5 OVH", destinations: ["Hoist", OUT] },
  { origin: "Seat 3 RF", destinations: ["Hoist", OUT] },
  { origin: OUT, destinations: ["Hoist", "Seat 3 RF"] },
  { origin: OUT, destinations: ["Hoist", "Cargo 4.5 OVH"] },
  { origin: OUT, destinations: ["Hoist", "Cargo Aft"] },
  { origin: OUT, destinations: ["Hoist", "Cargo 4"] },
  { origin: OUT, destinations: ["Hoist", "Seat 5 OVH"] },
  { origin: OUT, destinations: ["Hoist", "Seat 4.5 OVH"] },
  { origin: "HHO on skid", destinations: ["Seat 2 RF"] },
]

// Flat list of elementary moves, one move = one change of position.
// Example: { origin: "Seat 4.5", destinations: ["Hoist", "out"] }
// becomes { from: "Seat 4.5", to: "Hoist" } then { from: "Hoist", to: "out" }.
// `stepIndex` keeps the link with the original step.
const sequenceMoves = sequenceSteps.flatMap((step, stepIndex) => {
  const chain = [step.origin, ...step.destinations]
  return chain
    .slice(0, -1)
    .map((from, i) => ({ stepIndex, from, to: chain[i + 1] }))
})

// Return a copy of the element with a new weight and recomputed moments
const withWeight = (el, weight) => ({
  ...el,
  weight,
  moments: {
    longitudinal: (el.arm?.longitudinal ?? 0) * weight,
    lateral: (el.arm?.lateral ?? 0) * weight,
  },
})

// Apply ONE move on a copy of the elements (no mutation).
// People who are "out" are stacked (LIFO): the last one out is the first one back in.
const applyMove = (elements, outStack, { from, to }) => {
  // Weight carried by this move
  const weight =
    from === OUT
      ? (outStack.at(-1) ?? 0)
      : (elements.find((el) => el.name === from)?.weight ?? 0)

  // Update the stack of people who are outside
  let nextOutStack = from === OUT ? outStack.slice(0, -1) : outStack
  if (to === OUT) nextOutStack = [...nextOutStack, 0]

  // The origin is emptied, the destination receives the weight
  let nextElements = elements.map((element) => {
    if (element.name === from) return withWeight(element, 0)
    if (element.name === to) return withWeight(element, weight)
    return element
  })

  // "Hoist", "HHO on skid"... may not exist in the configuration: create a virtual element
  if (to !== OUT && !elements.some((el) => el.name === to)) {
    nextElements = [
      ...nextElements,
      {
        name: to,
        weight,
        virtual: true,
        arm: { longitudinal: 0, lateral: 0 },
        moments: { longitudinal: 0, lateral: 0 },
      },
    ]
  }

  return { elements: nextElements, outStack: nextOutStack, weight }
}

const BalanceSequence = () => {
  // Store
  const dispatch = useDispatch()
  const configurationElements = useSelector(
    (state) => state.weightBalance.trips[0].configurationElements.elements,
  )
  const hoistSequenceFuel = useSelector(
    (state) => state.weightBalance.hoistSequenceFuel,
  )

  // Flat list of moves: { stepIndex, from, to, weight, elements }
  // `elements` is the state of all the elements AFTER this move.
  // Each state starts from the result of the previous one.
  const moves = useMemo(() => {
    let elements = configurationElements
    let outStack = []

    return sequenceMoves.map((move) => {
      const result = applyMove(elements, outStack, move)
      elements = result.elements
      outStack = result.outStack
      const weight =
        elements.reduce((sum, element) => sum + (element.weight ?? 0), 0) +
        outStack.reduce((sum, w) => sum + w, 0)
      const momentsLongitudinal = elements.reduce(
        (sum, element) => sum + (element.moments?.longitudinal ?? 0),
        0,
      )
      const momentsLateral = elements.reduce(
        (sum, element) => sum + (element.moments?.lateral ?? 0),
        0,
      )
      const moments = {
        longitudinal: momentsLongitudinal,
        lateral: momentsLateral,
      }
      const newElementMoves = {
        ...move,
        elements: result.elements,
        weight,
        moments,
      }
      return newElementMoves
    })
  }, [configurationElements])

  // Local functions
  const handleFuelChange = (phase, value) => {
    dispatch(
      setHoistSequenceFuel({
        ...hoistSequenceFuel,
        [phase]: value,
      }),
    )
  }

  useEffect(() => {
    dispatch(setHoistStepsConfigurationElements(moves))
  }, [moves, dispatch])

  return (
    <div className="container__balanceSequence">
      {/* Fuel burnt before the hoisting sequence */}
      <div className="container__balanceSequence--fuel">
        <div className="container__balanceSequence--fuel--label">
          Fuel burnt during cruise
        </div>
        <WeightInput
          value={hoistSequenceFuel.fuelBurntBefore}
          onChange={(value) => handleFuelChange("fuelBurntBefore", value)}
          step={10}
          trash={false}
        />
      </div>
      <div className="container__balanceSequence--steps">
        {sequenceSteps.map((step, index) => {
          const iconA =
            step.origin === OUT ? faPersonCirclePlus : faPersonWalkingArrowRight

          const second = step.destinations[1]
          let iconB = null
          if (second === OUT) iconB = faPersonCircleMinus
          else if (second) iconB = faPersonWalkingArrowRight

          return (
            <div key={index} className="container__balanceSequence--steps--row">
              <span className="container__balanceSequence--step--origin">
                {step.origin !== OUT ? step.origin : ""}
              </span>

              <FontAwesomeIcon
                className="container__balanceSequence--step--icon"
                icon={iconA}
              />

              <span className="container__balanceSequence--step--destinationA">
                {step.destinations[0] || ""}
              </span>

              {iconB && (
                <FontAwesomeIcon
                  className="container__balanceSequence--step--icon"
                  icon={iconB}
                />
              )}

              <span className="container__balanceSequence--step--destinationB">
                {second && second !== OUT ? second : ""}
              </span>
            </div>
          )
        })}
      </div>

      {/* Fuel burnt during the hoisting sequence */}
      <div className="container__balanceSequence--fuel">
        <div className="container__balanceSequence--fuel--label">
          Fuel burnt during hoisting
        </div>
        <WeightInput
          value={hoistSequenceFuel.fuelBurntDuring}
          onChange={(value) => handleFuelChange("fuelBurntDuring", value)}
          step={10}
          trash={false}
        />
      </div>
    </div>
  )
}

export default BalanceSequence
