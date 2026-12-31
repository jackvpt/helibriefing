// Styles
import "./TripsTabs.scss"

// React
import { Fragment, useEffect, useState } from "react"

// React
import { useSelector, useDispatch } from "react-redux"

// Hooks
import { useGetConfigurationsByAircraftType } from "../../../hooks/useConfigurations"

// Store
import {
  setSelectedTrip,
  addTrip,
  deleteTrip,
  toggleHoistSequence,
} from "../../../store/features/weightBalanceSlice"

// FontAwesome
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faSquarePlus, faTrashCan } from "@fortawesome/free-solid-svg-icons"

// Icons
import HoistIcon from "../../../assets/images/hoist_icon.svg?react"

// Components
import AircraftConfigurationElements from "../../../components/AircraftConfigurationElements/AircraftConfigurationElements"
import AircraftConfiguration from "../../../components/AircraftConfiguration/AircraftConfiguration"
import AircraftFuel from "../AircraftFuel/AircraftFuel"
import WeightsReport from "../../../components/WeightsReport/WeightsReport"
import BalanceSheet from "../BalanceSheet/BalanceSheet"
import HoistSequence from "../HoistSequence/HoistSequence"
import CustomSwitch from "../../../components/SubComponents/CustomSwitch/CustomSwitch"

const TripsTabs = () => {
  // Store
  const dispatch = useDispatch()
  const selectedAircraft = useSelector(
    (state) => state.settings.selectedAircraft,
  )
  const weightBalance = useSelector((state) => state.weightBalance)
  const nbTrips = weightBalance.trips.length
  const selectedTrip = weightBalance.selectedTrip
  const hoistSequences = weightBalance.hoistSequences

  // Hooks
  const { data: configurationsByType } = useGetConfigurationsByAircraftType(
    selectedAircraft?.aircraftType,
  )

  const selectedConfiguration = configurationsByType?.find(
    (configuration) => configuration.name === selectedAircraft?.configuration,
  )

  // Local state
  const [infoDisplayMode, setInfoDisplayMode] = useState("balanceSheet")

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

  const handleToggleHoistSequence = (index) => {
    dispatch(toggleHoistSequence(index))
  }

  // Functions
  const styleIsSequenceActive = (index) => {
    if (!hoistSequences[index]?.active) return ""
    if (isHoistSequenceIssue(index)) return "hoistSequence-issue"
    return "hoistSequence-active"
  }
  const hasTripHoistSequence = hoistSequences.find(
    (sequence) => sequence.tripBefore === selectedTrip && sequence.active,
  )

  const isHoistSequenceIssue = (index) => {
    const fuelBeforeSequence = weightBalance.trips[index].fuel.endTotal
    const fuelAfterSequence = weightBalance.trips[index + 1].fuel.startTotal
    return fuelBeforeSequence < fuelAfterSequence
  }

  const hasHoistSequence = (index) => {
    if (selectedConfiguration?.hasHoist === false) return false
    return hoistSequences.find((sequence) => sequence.tripBefore === index)
  }

  useEffect(() => {
    if (!hasTripHoistSequence) setInfoDisplayMode("balanceSheet")
  }, [hasTripHoistSequence])

  return (
    <div className="container__tripsTabs">
      <div className="container__tripsTabs--header">
        <div className="container__tripsTabs--header--tabs">
          {Array.from({ length: nbTrips }).map((_, index) => (
            <Fragment key={index}>
              <div
                className={`container__tripsTabs--header--tabs--tab ${selectedTrip === index ? "tab-active" : ""}`}
                onClick={() => handleSelectTrip(index)}
              >
                <h2>{`Trip ${nbTrips > 1 ? index + 1 : ""}`}</h2>
                {index >= 1 && (
                  <FontAwesomeIcon
                    className="container__tripsTabs--header--tabs--tab--trashIcon"
                    icon={faTrashCan}
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDeleteTrip(index)
                    }}
                  />
                )}
                {hasHoistSequence(index) && (
                  <div
                    className={`container__tripsTabs--header--tabs--tab--hoistSequence ${styleIsSequenceActive(index)}`}
                  >
                    <HoistIcon className="hoistIcon" />
                    <CustomSwitch
                      value={hoistSequences[index]?.active ? "right" : "left"}
                      isActive={hoistSequences[index]?.active}
                      onChange={() => handleToggleHoistSequence(index)}
                    />
                  </div>
                )}
              </div>
            </Fragment>
          ))}
        </div>

        {/* Add Trip Button */}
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
        {selectedTrip !== null && (
          <>
            <div className="container__tripsTabs--content--configuration">
              <div className="container__tripsTabs--content--configuration--elements">
                <AircraftConfigurationElements />
                <AircraftFuel aircraftType={selectedAircraft?.aircraftType} />
              </div>
              {/* <WeightsReport /> */}
              <AircraftConfiguration configuration={selectedConfiguration} />
            </div>
            <div className="container__tripsTabs--content--informations">
              <div className="container__tripsTabs--content--informations--tabs">
                <div
                  className={`container__tripsTabs--content--informations--tabs--tab ${infoDisplayMode === "balanceSheet" ? "tab-active" : ""}`}
                  onClick={() => setInfoDisplayMode("balanceSheet")}
                >
                  <h2>Balance sheet</h2>
                </div>
                {hasTripHoistSequence && (
                  <div
                    className={`container__tripsTabs--content--informations--tabs--tab ${infoDisplayMode === "hoistSequence" ? "tab-active" : ""}`}
                    onClick={() => setInfoDisplayMode("hoistSequence")}
                  >
                    <h2>Hoist Sequence</h2>
                  </div>
                )}
              </div>
              <div className="container__tripsTabs--content--informations--content">
                <div
                  className={`container__tripsTabs--content--informations--content--balanceSheet ${infoDisplayMode === "balanceSheet" ? "" : "displayMode-hidden"}`}
                >
                  <BalanceSheet />
                </div>
                <div
                  className={`container__tripsTabs--content--informations--content--hoistSequence ${infoDisplayMode === "hoistSequence" ? "" : "displayMode-hidden"}`}
                >
                  <HoistSequence />
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default TripsTabs
