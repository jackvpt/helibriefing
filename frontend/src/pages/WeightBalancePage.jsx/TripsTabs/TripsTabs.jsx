// Styles
import "./TripsTabs.scss"

// React
import { useSelector, useDispatch } from "react-redux"

// Hooks
import { useGetConfigurationsByAircraftType } from "../../../hooks/useConfigurations"

// Store
import {setSelectedTrip, addTrip, deleteTrip } from "../../../store/features/weightBalanceSlice"

// FontAwesome
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faSquarePlus, faTrashCan } from "@fortawesome/free-solid-svg-icons"

// Components
import AircraftConfigurationElements from "../../../components/AircraftConfigurationElements/AircraftConfigurationElements"
import AircraftConfiguration from "../../../components/AircraftConfiguration/AircraftConfiguration"
import AircraftFuel from "../AircraftFuel/AircraftFuel"
import WeightsReport from "../../../components/WeightsReport/WeightsReport"

const TripsTabs = () => {
  // Store
  const dispatch = useDispatch()
  const selectedAircraft = useSelector(
    (state) => state.settings.selectedAircraft,
  )
  const nbTrips = useSelector((state) => state.weightBalance.trips.length)
  const selectedTrip = useSelector((state) => state.weightBalance.selectedTrip)

  // Hooks
  const { data: configurationsByType } = useGetConfigurationsByAircraftType(
    selectedAircraft?.aircraftType,
  )

  const selectedConfiguration = configurationsByType?.find(
    (configuration) => configuration.name === selectedAircraft?.configuration,
  )

  // Local functions
  const handleAddTrip = () => {
    dispatch(addTrip())
  }

  const handleDeleteTrip = (index) => {
    dispatch(
      setSelectedTrip(index === selectedTrip ? selectedTrip - 1 : selectedTrip),
    )
    dispatch(deleteTrip(index))
  }

  const handleSelectTrip = (index) => {
    dispatch(setSelectedTrip(index))
  }

  return (
    <div className="container__tripsTabs">
      <div className="container__tripsTabs--header">
        <div className="container__tripsTabs--header--tabs">
          {Array.from({ length: nbTrips }).map((_, index) => (
            <div
              className={`container__tripsTabs--header--tabs--tab ${selectedTrip === index ? "tabActive" : ""}`}
              key={index}
              onClick={() => handleSelectTrip(index)}
            >
              <h2>{`Trip ${nbTrips > 1 ? index + 1 : ""}`}</h2>
              {index >= 1 && (
                <FontAwesomeIcon
                  className="container__tripsTabs--header--tabs--tab--icon"
                  icon={faTrashCan}
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDeleteTrip(index)
                  }}
                />
              )}
            </div>
          ))}
        </div>
        <div className="container__tripsTabs--header--add">
          <FontAwesomeIcon
            className={`container__tripsTabs--header--add--icon ${nbTrips > 4 ? "iconDisabled" : ""}`}
            icon={faSquarePlus}
            size="xl"
            onClick={nbTrips > 4 ? undefined : handleAddTrip}
          />
        </div>
      </div>
      <div className="container__tripsTabs--content">
        <div className="container__tripsTabs--content--left">
          <AircraftConfigurationElements />
          <AircraftFuel aircraftType={selectedAircraft?.aircraftType} />
          <WeightsReport />
        </div>
        <AircraftConfiguration configuration={selectedConfiguration} />
      </div>
    </div>
  )
}

export default TripsTabs
