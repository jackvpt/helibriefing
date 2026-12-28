// Styles
import "./AircraftConfigurationElements.scss"

// React
import { useDispatch, useSelector } from "react-redux"

// Store
import { updateConfigurationElementWeight } from "../../store/features/weightBalanceSlice"

// Components
import WeightInput from "../SubComponents/WeightInput/WeightInput"

const AircraftConfigurationElements = () => {
  // Store
  const dispatch = useDispatch()

  // Data from Redux store
  const selectedTrip = useSelector((state) => state.weightBalance.selectedTrip)
  const configurationElements = useSelector(
    (state) => state.weightBalance.trips[selectedTrip].configurationElements.elements,
  )

  // Local functions
  const handleWeightChange = (displayCode, weight) => {
    dispatch(
      updateConfigurationElementWeight({
        tripIndex: selectedTrip,
        displayCode,
        weight: Number(weight),
      }),
    )
  }
  return (
    <div className="container__aircraftConfigurationElements">
      {configurationElements.map((element) => (
        <div
          key={element.displayCode}
          className="container__aircraftConfigurationElements-element"
        >
          <div className="container__aircraftConfigurationElements-element-name">
            {element.name}
          </div>

          <div className="container__aircraftConfigurationElements-element-weight">
            <WeightInput
              value={element.weight}
              onChange={(weight) =>
                handleWeightChange(element.displayCode, weight)
              }
            />
          </div>
        </div>
      ))}
    </div>
  )
}

export default AircraftConfigurationElements
