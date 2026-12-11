// Styles
import "./AircraftFuel.scss"

// React
import { useDispatch, useSelector } from "react-redux"

// Hooks
import { useGetAllAircraftTypes } from "../../../hooks/useAircraftTypes"

// Store
import { updateFuelGroups } from "../../../store/features/weightBalanceSlice"

// Components
import WeightInput from "../../../components/SubComponents/WeightInput/WeightInput"

const AircraftFuel = ({ aircraftType }) => {
  // Store
  const dispatch = useDispatch()

  const selectedTrip = useSelector((state) => state.weightBalance.selectedTrip)
  const nbTrips = useSelector((state) => state.weightBalance.trips.length)

  const fuel = useSelector((state) => state.weightBalance.trips[selectedTrip].fuel)
  const fuelStartGroups = fuel.startGroups
  const fuelEndGroups = fuel.endGroups

  // Data from hooks
  const { data: aircraftTypes } = useGetAllAircraftTypes()

  // Local data
  const aircraft = aircraftTypes?.find(
    (aircraft) => aircraft.name === aircraftType,
  )
  const fuelGroups = aircraft?.fuelMoments.groups

  // Local functions
  const handleFuelChange = (phase, group, value) => {
    dispatch(updateFuelGroups({ selectedTrip, phase, group, value }))
  }

  return (
    <div className="container__aircraftFuel">
      {fuelGroups?.length === 1 ? (
        <div className="container__aircraftFuel--singleGroup">
          <div className="container__aircraftFuel--singleGroup--row">
            <div className="container__aircraftFuel--singleGroup--row--label">
              {selectedTrip === 0 ? "Take-off fuel" : "Start fuel"}
            </div>
            <WeightInput
              value={fuelStartGroups[0]?.value || 0}
              onChange={(value) => handleFuelChange("start", "Main", value)}
              step={50}
              emptyIfZero={false}
              max={fuelGroups[0]?.maximumQuantity}
            />
          </div>
          <div className="container__aircraftFuel--singleGroup--row">
            <div className="container__aircraftFuel--singleGroup--row--label">
              {selectedTrip === nbTrips - 1 ? "Landing fuel" : "End fuel"}
            </div>
            <WeightInput
              value={fuelEndGroups[0]?.value || 0}
              onChange={(value) => handleFuelChange("landing", "Main", value)}
              step={50}
              emptyIfZero={false}
              max={fuelGroups[0]?.maximumQuantity}
            />
          </div>
        </div>
      ) : (
        <div className="container__aircraftFuel--multipleGroups">
          {/** Take-off fuel */}
          <div className="container__aircraftFuel--singleGroup--row--label">
            Take-off fuel
          </div>
          {fuelGroups?.map((group) => (
            <div
              key={group.name}
              className="container__aircraftFuel--multipleGroups--row"
            >
              <p>{group.name}</p>
              <WeightInput
                value={
                  fuelStartGroups.find(
                    (grp) => grp.abbreviatedName === group.abbreviatedName,
                  )?.value || 0
                }
                onChange={(value) =>
                  handleFuelChange("start", group.abbreviatedName, value)
                }
                step={50}
              />
            </div>
          ))}

          {/** Landing fuel */}
          <div className="container__aircraftFuel--singleGroup--row--label">
            Landing fuel
          </div>
          {fuelGroups?.map((group) => (
            <div
              key={group.name}
              className="container__aircraftFuel--multipleGroups--row"
            >
              <p>{group.name}</p>
              <WeightInput
                value={
                  fuelEndGroups.find(
                    (grp) => grp.abbreviatedName === group.abbreviatedName,
                  )?.value || 0
                }
                onChange={(value) =>
                  handleFuelChange("end", group.abbreviatedName, value)
                }
                step={50}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default AircraftFuel
