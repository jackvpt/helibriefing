// 🎨 Styles
import "./ConfigurationCard.scss"

// React
import { useDispatch, useSelector } from "react-redux"

// 🛠️ Redux
import {
  setSelectedAircraftConfiguration,
  setCogEnvelope,
  setSelectedAircraftUnits,
} from "../../../store/features/settingsSlice"
import {
  setConfigurationElements,
  setConfiguration,
} from "../../../store/features/weightBalanceSlice"

// Models
import ConfigurationElementModel from "../../../models/ConfigurationElementModel"
import { useGetAllAircrafts } from "../../../hooks/useAircrafts"

// Components
import AircraftConfigurationAvatar from "../../../components/AircraftConfigurationAvatar/AircraftConfigurationAvatar"

const ConfigurationCard = ({ configuration }) => {
  // Hooks
  const { data: aircrafts } = useGetAllAircrafts()
  const dispatch = useDispatch()

  const selectedAircraft = useSelector(
    (state) => state.settings.selectedAircraft.registration,
  )
  const aircraft = aircrafts?.find(
    (aircraft) => aircraft.registration === selectedAircraft,
  )

  const selectedConfiguration = useSelector(
    (state) => state.settings.selectedAircraft.configuration,
  )

  const isActive =
    selectedConfiguration && selectedConfiguration === configuration.name

  // Local functions
  const handleClick = () => {
    const configurationDetails = aircraft?.acceptedConfigurations?.find(
      (config) => config.name === configuration.name,
    )
    dispatch(setSelectedAircraftConfiguration(configuration.name))
    dispatch(
      setConfiguration({
        weight: configurationDetails.weight,
        moments: configurationDetails.moments,
        hoistSequence: configuration.hoistSequence || [],
      }),
    )
    dispatch(
      setConfigurationElements(
        configuration.elements.map((element) =>
          new ConfigurationElementModel(element).toPayload(),
        ),
      ),
    )
    dispatch(setSelectedAircraftUnits(configuration.units))
    dispatch(setCogEnvelope(configuration.cogEnvelope))
  }

  return (
    <div
      className={`container__configurationCard ${isActive ? "active" : ""}`}
      onClick={handleClick}
    >
      <h2>{configuration.name}</h2>
      <AircraftConfigurationAvatar configuration={configuration} />
      <div className="container__configurationCard--description">
        {configuration.description}
      </div>
    </div>
  )
}

export default ConfigurationCard
