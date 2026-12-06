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
import BalanceSheet from "../../components/BalanceSheet/BalanceSheet"

// Utils
import { interpolateMoment } from "../../utils/calculations"

const WeightBalancePage = () => {
  // Hooks
  const { data: aircraftTypes } = useGetAllAircraftTypes({ enabled: true })

  // Store
  const selectedAircraft = useSelector(
    (state) => state.settings.selectedAircraft,
  )
  const zeroFuelWeight = useSelector(
    (state) => state.weightBalance.zeroFuel.weight,
  )
  const zeroFuelMoments = useSelector(
    (state) => state.weightBalance.zeroFuel.moments,
  )
  const takeoffFuelGroups = useSelector(
    (state) => state.weightBalance.fuel.takeoffGroups,
  )

  const landingFuelGroups = useSelector(
    (state) => state.weightBalance.fuel.landingGroups,
  )

  const aircraftType = aircraftTypes?.find(
    (type) => type.name === selectedAircraft?.aircraftType,
  )

  const envelope = aircraftType.standardEnvelope

  const { data: configurationsByType } = useGetConfigurationsByAircraftType(
    selectedAircraft?.aircraftType,
  )

  const selectedConfiguration = configurationsByType?.find(
    (configuration) => configuration.name === selectedAircraft?.configuration,
  )

  if (!selectedConfiguration) {
    return
  }

  const fuelMomentsGroups = aircraftType.fuelMoments.groups

  let cogLongitudinalPoints = []
  let cogLateralPoints = []

  const fuelStep = 5

  const groups = takeoffFuelGroups.map(({ abbreviatedName, value }) => {
    const rows =
      fuelMomentsGroups.find(
        (group) => group.abbreviatedName === abbreviatedName,
      )?.rows ?? []
    return {
      abbreviatedName,
      value: Math.max(0, value),
      longitudinal: rows.map(({ mass, moment }) => ({
        value: mass,
        moment: moment.longitudinal,
      })),
      lateral: rows.map(({ mass, moment }) => ({
        value: mass,
        moment: moment.lateral,
      })),
    }
  })

  const pushPoint = () => {
    let weight = zeroFuelWeight
    let longitudinal = zeroFuelMoments.longitudinal
    let lateral = zeroFuelMoments.lateral

    for (const group of groups) {
      weight += group.value
      longitudinal += interpolateMoment(group.longitudinal, group.value)
      lateral += interpolateMoment(group.lateral, group.value)
    }

    cogLongitudinalPoints.push({ arm: longitudinal / weight, weight })
    cogLateralPoints.push({ arm: lateral / weight, weight })
  }

  pushPoint() // Takeoff point with full fuel
  while (groups.some((group) => group.value > 0)) {
    for (const group of groups) {
      group.value = Math.max(0, group.value - fuelStep)
    }
    pushPoint() // Include point with 0 fuel
  }

  let landingCog = {
    weight: 0,
    moment: {
      longitudinal: zeroFuelMoments.longitudinal,
      lateral: zeroFuelMoments.lateral,
    },
  }
  for (const group of landingFuelGroups) {
    const fuelGroup = groups.find(
      (g) => g.abbreviatedName === group.abbreviatedName,
    )
    landingCog.moment.longitudinal += interpolateMoment(
      fuelGroup.longitudinal,
      group.value,
    )
    landingCog.moment.lateral += interpolateMoment(
      fuelGroup.lateral,
      group.value,
    )
  }
  landingCog.weight =
    zeroFuelWeight +
    landingFuelGroups.reduce((sum, group) => sum + group.value, 0)

  return (
    <section className="container__weightBalancePage">
      <div className="container__weightBalancePage--configurationAndEnvelopes">
        <div className="container__weightBalancePage--configurationAndEnvelopes--configurationAndFuel">
          <AircraftConfigurationElements />
          <AircraftFuel aircraftType={selectedAircraft?.aircraftType} />
          <WeightsReport />
        </div>
        <div className="container__weightBalancePage--configurationAndEnvelopes--configuration">
          <AircraftConfiguration configuration={selectedConfiguration} />
        </div>
        {/** Longitudinal Envelope */}
        <div className="container__weightBalancePage--configurationAndEnvelopes--envelopes">
          <EnvelopeDiagram
            aircraftType={aircraftType}
            envelope={envelope}
            direction="longitudinal"
            takeoffCog={cogLongitudinalPoints[0]}
            points={cogLongitudinalPoints}
            landingCog={{
              arm: landingCog.moment.longitudinal / landingCog.weight,
              weight: landingCog.weight,
            }}
          />

          {/** Lateral Envelope */}
          <EnvelopeDiagram
            aircraftType={aircraftType}
            envelope={envelope}
            direction="lateral"
            takeoffCog={cogLateralPoints[0]}
            points={cogLateralPoints}
            landingCog={{
              arm: landingCog.moment.lateral / landingCog.weight,
              weight: landingCog.weight,
            }}
          />
        </div>
        <BalanceSheet />
      </div>
    </section>
  )
}

export default WeightBalancePage
