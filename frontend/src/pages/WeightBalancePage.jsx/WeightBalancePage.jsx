// Styles
import "./WeightBalancePage.scss"

// React
import { useEffect, useMemo } from "react"
import { useSelector, useDispatch } from "react-redux"

// Hooks
import { useGetConfigurationsByAircraftType } from "../../hooks/useConfigurations"
import { useGetAllAircraftTypes } from "../../hooks/useAircraftTypes"

// Store
import {
  updateLandingArm,
  updateTakeoffArm,
} from "../../store/features/weightBalanceSlice"

// Components
import AircraftConfiguration from "../../components/AircraftConfiguration/AircraftConfiguration"
import AircraftConfigurationElements from "../../components/AircraftConfigurationElements/AircraftConfigurationElements"
import AircraftFuel from "../../components/AircraftFuel/AircraftFuel"
import WeightsReport from "../../components/WeightsReport/WeightsReport"
import EnvelopeDiagram from "../../components/Balance/EnvelopeDiagram/EnvelopeDiagram"
import BalanceSheet from "../../components/BalanceSheet/BalanceSheet"
import BalanceSequence from "../../components/BalanceSequence/BalanceSequence"

// Utils
import { interpolateMoment } from "../../utils/calculations"

const FUEL_STEP = 5

const safeArm = (moment, weight) => (weight > 0 ? moment / weight : 0)

const computeCogHoistSequence = ({
  aircraftType,
  emptyEquipped,
  hoistStepsConfigurationElements,
  takeoffFuelGroups,
  landingFuelGroups,
}) => {
  let cogLongitudinalPoints = []
  let cogLateralPoints = []

  // Empty Equipped
  cogLongitudinalPoints.push({ arm: emptyEquipped.moments.longitudinal / emptyEquipped.weight, weight: emptyEquipped.weight })
  cogLateralPoints.push({ arm: emptyEquipped.moments.lateral / emptyEquipped.weight, weight: emptyEquipped.weight })

  


  return {
    cogLongitudinalPoints,
    cogLateralPoints,
  }
}

const computeCog = ({
  aircraftType,
  zeroFuelWeight,
  zeroFuelMoments,
  takeoffFuelGroups,
  landingFuelGroups,
}) => {
  const fuelMomentsGroups = aircraftType.fuelMoments.groups

  // Static fuel tables per group (never mutated)
  const groups = takeoffFuelGroups.map(({ abbreviatedName, value }) => {
    const rows =
      fuelMomentsGroups.find(
        (group) => group.abbreviatedName === abbreviatedName,
      )?.rows ?? []
    return {
      abbreviatedName,
      initialValue: Math.max(0, value),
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

  // Takeoff points, from full fuel down to 0
  const cogLongitudinalPoints = []
  const cogLateralPoints = []
  let remaining = groups.map((group) => group.initialValue)

  const pushPoint = () => {
    let weight = zeroFuelWeight
    let longitudinal = zeroFuelMoments.longitudinal
    let lateral = zeroFuelMoments.lateral

    groups.forEach((group, i) => {
      weight += remaining[i]
      longitudinal += interpolateMoment(group.longitudinal, remaining[i])
      lateral += interpolateMoment(group.lateral, remaining[i])
    })

    cogLongitudinalPoints.push({ arm: safeArm(longitudinal, weight), weight })
    cogLateralPoints.push({ arm: safeArm(lateral, weight), weight })
  }

  pushPoint() // Takeoff point with full fuel
  while (remaining.some((value) => value > 0)) {
    remaining = remaining.map((value) => Math.max(0, value - FUEL_STEP))
    pushPoint()
  }

  // Landing point
  const landingMoment = {
    longitudinal: zeroFuelMoments.longitudinal,
    lateral: zeroFuelMoments.lateral,
  }

  for (const group of landingFuelGroups) {
    const fuelGroup = groups.find(
      (grp) => grp.abbreviatedName === group.abbreviatedName,
    )
    if (!fuelGroup) continue
    landingMoment.longitudinal += interpolateMoment(
      fuelGroup.longitudinal,
      group.value,
    )
    landingMoment.lateral += interpolateMoment(fuelGroup.lateral, group.value)
  }

  const landingWeight =
    zeroFuelWeight +
    landingFuelGroups.reduce((sum, group) => sum + group.value, 0)

  return {
    cogLongitudinalPoints,
    cogLateralPoints,
    landingCog: {
      weight: landingWeight,
      longitudinal: {
        arm: safeArm(landingMoment.longitudinal, landingWeight),
        weight: landingWeight,
      },
      lateral: {
        arm: safeArm(landingMoment.lateral, landingWeight),
        weight: landingWeight,
      },
    },
  }
}

const WeightBalancePage = () => {
  // Hooks
  const { data: aircraftTypes } = useGetAllAircraftTypes({ enabled: true })

  // Store
  const dispatch = useDispatch()

  const selectedAircraft = useSelector(
    (state) => state.settings.selectedAircraft,
  )

  const emptyEquipped = useSelector(
    (state) => state.weightBalance.emptyEquipped,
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

  const hoistStepsConfigurationElements = useSelector(
    (state) => state.weightBalance.hoistStepsConfigurationElements,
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
  const cog = useMemo(() => {
    if (!aircraftType) return null
    return computeCog({
      aircraftType,
      zeroFuelWeight,
      zeroFuelMoments,
      takeoffFuelGroups,
      landingFuelGroups,
    })
  }, [
    aircraftType,
    zeroFuelWeight,
    zeroFuelMoments,
    takeoffFuelGroups,
    landingFuelGroups,
  ])

  /** 
   * Compute the center of gravity sequence for the hoist steps.
   * This is derived from the aircraft type, empty equipped weight,
   * hoist steps configuration elements, and fuel groups.
   */
    const cogHoistSequence = useMemo(() => {
    if (!aircraftType) return null

    return computeCogHoistSequence({
      aircraftType,
      emptyEquipped,
      hoistStepsConfigurationElements,
      takeoffFuelGroups,
      landingFuelGroups,
    })
  }, [
    aircraftType,
    emptyEquipped,
    hoistStepsConfigurationElements,
    takeoffFuelGroups,
    landingFuelGroups,
  ])

  // Sync derived arms to the store (outside render)
  useEffect(() => {
    if (!cog) return

    dispatch(
      updateTakeoffArm({
        arm: {
          longitudinal: cog.cogLongitudinalPoints[0].arm,
          lateral: cog.cogLateralPoints[0].arm,
        },
      }),
    )
    dispatch(
      updateLandingArm({
        arm: {
          longitudinal: cog.landingCog.longitudinal.arm,
          lateral: cog.landingCog.lateral.arm,
        },
      }),
    )
  }, [cog, dispatch])



  if (!selectedConfiguration || !cog) {
    return null
  }

  const { cogLongitudinalPoints, cogLateralPoints, landingCog } = cog

  const zzz=cogHoistSequence
  console.log("ZZZ",zzz)

  return (
    <section className="container__weightBalancePage">
      <div className="container__weightBalancePage--configurationAndFuel">
        <AircraftConfigurationElements />
        <AircraftFuel aircraftType={selectedAircraft?.aircraftType} />
        <WeightsReport />
      </div>

      <div className="container__weightBalancePage--configuration">
        <AircraftConfiguration configuration={selectedConfiguration} />
      </div>

      <div className="container__weightBalancePage--envelopes">
        {/** Longitudinal Envelope */}
        <EnvelopeDiagram
          aircraftType={aircraftType}
          envelope={envelope}
          direction="longitudinal"
          takeoffCog={cogLongitudinalPoints[0]}
          points={cogLongitudinalPoints}
          landingCog={landingCog.longitudinal}
        />

        {/** Lateral Envelope */}
        <EnvelopeDiagram
          aircraftType={aircraftType}
          envelope={envelope}
          direction="lateral"
          takeoffCog={cogLateralPoints[0]}
          points={cogLateralPoints}
          landingCog={landingCog.lateral}
        />
      </div>

      <div className="container__weightBalancePage--sequence">
        <BalanceSequence />
      </div>

      <div className="container__weightBalancePage--balanceSheet">
        <BalanceSheet />
      </div>
    </section>
  )
}

export default WeightBalancePage
