// 🎨 Styles
import "./ConfigurationCard.scss"

// React
import { useDispatch, useSelector } from "react-redux"

// 🛠️ Redux
import { setSelectedAircraftConfiguration, setCogEnvelope } from "../../store/features/settingsSlice"
import {
  setConfigurationElements,
  setConfiguration,
} from "../../store/features/weightBalanceSlice"

// Models
import ConfigurationElementModel from "../../models/ConfigurationElementModel"
import { useGetAllAircrafts } from "../../hooks/useAircrafts"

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

  const avatarSrc = configuration.avatarSrc ?? ""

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
      }),
    )
    dispatch(
      setConfigurationElements(
        configuration.elements.map((element) =>
          new ConfigurationElementModel(element).toPayload(),
        ),
      ),
    )
    dispatch(setCogEnvelope(configuration.cogEnvelope))
  }

  return (
    <div
      className={`container__configurationCard ${isActive ? "active" : ""}`}
      onClick={handleClick}
    >
      <h2>{configuration.name}</h2>
      <img
        className="container__configurationCard-avatar"
        src={avatarSrc}
        alt={`Photo de ${configuration.name}`}
        onError={(e) => {
          e.currentTarget.onerror = null
          e.currentTarget.src = "/default-avatar.png"
        }}
      />
      <div className="container__configuration-description">
        {configuration.description}
      </div>
    </div>
  )
}

export default ConfigurationCard
