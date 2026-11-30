// Styles
import "./WeightBalancePage.scss"

// React
import { useSelector } from "react-redux"

// Hooks
import { useGetConfigurationsByAircraftType } from "../../hooks/useConfigurations"
import { useGetAllAircraftTypes } from "../../hooks/useAircraftTypes"

// Components
import AircraftConfiguration from "../../components/AircraftConfiguration/AircraftConfiguration"
import AircraftConfigurationElements from "../../components/AircraftConfigurationElements/AircraftConfigurationElements"
import AircraftFuel from "../../components/AircraftFuel/AircraftFuel"
import WeightsReport from "../../components/WeightsReport/WeightsReport"
import EnvelopeDiagram from "../../components/Balance/EnvelopeDiagram/EnvelopeDiagram"

const WeightBalancePage = () => {
  // Hooks
  const { data: aircraftTypes } = useGetAllAircraftTypes({ enabled: true })
  const selectedAircraft = useSelector(
    (state) => state.settings.selectedAircraft,
  )

  const aircraftType = aircraftTypes?.find(
    (type) => type.name === selectedAircraft?.aircraftType,
  )

  const envelope = aircraftType.standardEnvelope

  const cog = null

  const { data: configurationsByType } = useGetConfigurationsByAircraftType(
    selectedAircraft?.aircraftType,
  )

  const selectedConfiguration = configurationsByType?.find(
    (configuration) => configuration.name === selectedAircraft?.configuration,
  )
  if (!selectedConfiguration) {
    return
  }

  return (
    <section className="container__weightBalancePage">
      <AircraftConfiguration configuration={selectedConfiguration} />
      <AircraftConfigurationElements />
      <AircraftFuel aircraftType={selectedAircraft?.aircraftType} />
      <WeightsReport />
      
      {/** Longitudinal Envelope */}
      <EnvelopeDiagram
        aircraftType={aircraftType}
        envelope={envelope}
        direction="longitudinal"
        cog={cog && { weight: cog.weight, arm: cog["longitudinal"] }}
      />

      {/** Lateral Envelope */}
      <EnvelopeDiagram
        aircraftType={aircraftType}
        envelope={envelope}
        direction="lateral"
        cog={cog && { weight: cog.weight, arm: cog["lateral"] }}
      />
    </section>
  )
}

export default WeightBalancePage
