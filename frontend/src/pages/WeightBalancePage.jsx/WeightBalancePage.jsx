// Styles
import "./WeightBalancePage.scss"

// React
import { useMemo } from "react"
import { useSelector } from "react-redux"

// Hooks
import { useGetConfigurationsByAircraftType } from "../../hooks/useConfigurations"
import { useGetAllAircraftTypes } from "../../hooks/useAircraftTypes"

// Components
import EnvelopeDiagram from "../../components/Balance/EnvelopeDiagram/EnvelopeDiagram"
import BalanceSheet from "./BalanceSheet/BalanceSheet"
import BalanceSequence from "../../components/BalanceSequence/BalanceSequence"
import TripsTabs from "./TripsTabs/TripsTabs"

// Utils
import { interpolateMoment } from "../../utils/calculations"

const FUEL_STEP = 1

const safeArm = (moment, weight) => (weight > 0 ? moment / weight : 0)

const getFuelMomemts = (fuelMomentsGroups, groupAbbreviatedName, fuelMass) => {
  // Get the fuel group corresponding to the specified abbreviated name
  const fuelGroup =
    fuelMomentsGroups.find(
      (group) => group.abbreviatedName === groupAbbreviatedName,
    )?.rows ?? []

  /**
   * Converts the fuel group rows into a table format suitable for interpolation.
   * Each row contains the mass and the corresponding longitudinal and lateral moments.
   * Returns an object with longitudinal and lateral arrays for interpolation.
   */
  const fuelGroupTable = {
    groupAbbreviatedName,
    longitudinal: fuelGroup.map(({ mass, moment }) => ({
      value: mass,
      moment: moment.longitudinal,
    })),
    lateral: fuelGroup.map(({ mass, moment }) => ({
      value: mass,
      moment: moment.lateral,
    })),
  }

  // Interpolate the moments for the given fuel mass using the fuel group table
  const momentLongitudinal = interpolateMoment(
    fuelGroupTable.longitudinal,
    fuelMass,
  )
  const momentLateral = interpolateMoment(fuelGroupTable.lateral, fuelMass)

  return {
    longitudinal: momentLongitudinal,
    lateral: momentLateral,
  }
}

const computeTripsCog = ({ emptyEquipped, aircraftType, trips }) => {
  let cogLongitudinalPoints = []
  let cogLateralPoints = []
  let startTripPoints = []
  let endTripPoints = []

  for (const trip of trips) {
    // Get payload weight and moments
    const payloadWeight = trip.configurationElements.weight
    const payloadMoments = trip.configurationElements.moments

    let fuelWeight = trip.fuel.startTotal

    let fuelGroups = trip.fuel.startGroups

    let endPointFound = false

    while (fuelWeight >= 0) {
      let fuelMoments = { longitudinal: 0, lateral: 0 }

      fuelGroups.map(({ abbreviatedName, value }) => {
        const fuelGroupMoment = getFuelMomemts(
          aircraftType.fuelMoments.groups,
          abbreviatedName,
          value,
        )
        fuelMoments.longitudinal += fuelGroupMoment.longitudinal
        fuelMoments.lateral += fuelGroupMoment.lateral
      })

      const weight = payloadWeight + fuelWeight + emptyEquipped.weight
      const moments = {
        longitudinal:
          payloadMoments.longitudinal +
          fuelMoments.longitudinal +
          emptyEquipped.moments.longitudinal,
        lateral:
          payloadMoments.lateral +
          fuelMoments.lateral +
          emptyEquipped.moments.lateral,
      }

      const calculatedCog = {
        weight,
        arm: {
          longitudinal: safeArm(moments.longitudinal, weight),
          lateral: safeArm(moments.lateral, weight),
        },
      }

      cogLongitudinalPoints.push({
        arm: calculatedCog.arm.longitudinal,
        weight,
      })
      cogLateralPoints.push({ arm: calculatedCog.arm.lateral, weight })

      // Get fuel weight and moments at the start of the trip
      if (fuelWeight === trip.fuel.startTotal) {
        startTripPoints.push(calculatedCog)
      }

      // Get fuel weight and moments at the end of the trip
      if (fuelWeight <= trip.fuel.endTotal && !endPointFound) {
        endTripPoints.push(calculatedCog)
        endPointFound = true
      }

      // Decrement fuel weight and update fuel groups for the next iteration
      fuelWeight -= FUEL_STEP
      fuelGroups = fuelGroups.map(({ abbreviatedName, value }) => ({
        abbreviatedName,
        value: Math.max(0, value - FUEL_STEP / fuelGroups.length),
      }))
    }
  }

  return {
    cogLongitudinalPoints,
    cogLateralPoints,
    startTripPoints,
    endTripPoints,
  }
}

const WeightBalancePage = () => {
  // Hooks
  const { data: aircraftTypes } = useGetAllAircraftTypes({ enabled: true })

  // Store

  const selectedAircraft = useSelector(
    (state) => state.settings.selectedAircraft,
  )

  const emptyEquipped = useSelector(
    (state) => state.weightBalance.emptyEquipped,
  )

  const trips = useSelector((state) => state.weightBalance.trips)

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
  const envelope = aircraftType?.standardEnvelope

  const { data: configurationsByType } = useGetConfigurationsByAircraftType(
    selectedAircraft?.aircraftType,
  )

  const selectedConfiguration = configurationsByType?.find(
    (configuration) => configuration.name === selectedAircraft?.configuration,
  )

  // Derived data
  const tripCog = useMemo(() => {
    if (!aircraftType) return null
    return computeTripsCog({
      aircraftType,
      trips,
      emptyEquipped,
      zeroFuelWeight,
      zeroFuelMoments,
      takeoffFuelGroups,
      landingFuelGroups,
    })
  }, [
    aircraftType,
    trips,
    emptyEquipped,
    zeroFuelWeight,
    zeroFuelMoments,
    takeoffFuelGroups,
    landingFuelGroups,
  ])

  if (!selectedConfiguration || !tripCog) {
    return null
  }

  const { cogLongitudinalPoints, cogLateralPoints, endTripPoints } = tripCog

  return (
    <section className="container__weightBalancePage">
      <div className="container__weightBalancePage--configuration">
        <TripsTabs />
      </div>

      <div className="container__weightBalancePage--envelopes">
        {/** Longitudinal Envelope */}
        <EnvelopeDiagram
          aircraftType={aircraftType}
          envelope={envelope}
          direction="longitudinal"
          takeoffCog={cogLongitudinalPoints[0]}
          points={cogLongitudinalPoints}
          endTripCog={{
            weight: endTripPoints[0].weight,
            arm: endTripPoints[0].arm.longitudinal,
          }}
        />

        {/** Lateral Envelope */}
        <EnvelopeDiagram
          aircraftType={aircraftType}
          envelope={envelope}
          direction="lateral"
          takeoffCog={cogLateralPoints[0]}
          points={cogLateralPoints}
          endTripCog={{
            weight: endTripPoints[0].weight,
            arm: endTripPoints[0].arm.lateral,
          }}
        />
      </div>

      <div className="container__weightBalancePage--sequence">
        {/* <BalanceSequence /> */}
      </div>

      <div className="container__weightBalancePage--balanceSheet">
        <BalanceSheet />
      </div>
    </section>
  )
}

export default WeightBalancePage
