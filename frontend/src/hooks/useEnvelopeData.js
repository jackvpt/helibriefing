// src/hooks/useEnvelopeData.js
import { useMemo } from "react"
import { useSelector } from "react-redux"

import { computeTripsCog } from "../utils/balanceSheetCalculations"
import { useGetConfigurationsByAircraftType } from "./useConfigurations"
import { useGetAllAircraftTypes } from "./useAircraftTypes"

const useEnvelopeData = () => {
  const { data: aircraftTypes } = useGetAllAircraftTypes({ enabled: true })

  const selectedAircraft = useSelector(
    (state) => state.settings.selectedAircraft,
  )
  const emptyEquipped = useSelector(
    (state) => state.weightBalance.emptyEquipped,
  )
  const trips = useSelector((state) => state.weightBalance.trips)
  const hoistSequences = useSelector(
    (state) => state.weightBalance.hoistSequences,
  )

  const { data: configurationsByType } = useGetConfigurationsByAircraftType(
    selectedAircraft?.aircraftType,
  )

  const cogEnvelope = selectedAircraft?.cogEnvelope || "standard"

  const aircraftType = aircraftTypes?.find(
    (type) => type.name === selectedAircraft?.aircraftType,
  )

  const hasConfiguration = configurationsByType?.some(
    (configuration) => configuration.name === selectedAircraft?.configuration,
  )

  return useMemo(() => {
    if (!aircraftType || !hasConfiguration) return null

    const isStandard = cogEnvelope === "standard"

    return {
      aircraftType,
      envelope: isStandard
        ? aircraftType.standardEnvelope
        : aircraftType.extendedEnvelopes.find((e) => e.name === cogEnvelope),
      extraEnvelope: isStandard ? null : aircraftType.standardEnvelope,
      ...computeTripsCog({
        aircraftType,
        emptyEquipped,
        trips,
        hoistSequences,
      }),
    }
  }, [
    aircraftType,
    hasConfiguration,
    cogEnvelope,
    emptyEquipped,
    trips,
    hoistSequences,
  ])
}

export default useEnvelopeData