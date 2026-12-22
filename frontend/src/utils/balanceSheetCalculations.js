// Utils
import { getFuelMoments } from "./calculations"

export const getBalanceSheetData = (weightBalance) => {
  const { selectedTrip, trips, aircraft, emptyEquipped } = weightBalance
  const trip = trips[selectedTrip]

  const {
    configurationElements: payload,
    zeroFuel,
    fuel,
    start,
    end,
  } = trip

  const elements = payload.elements
  const fuelMomentsTable = aircraft.fuelMoments

  // Sum fuel moments
  const sumFuelMoments = (groups) =>
    groups.reduce(
      (acc, { abbreviatedName, value }) => {
        const moments = getFuelMoments(
          fuelMomentsTable,
          abbreviatedName,
          value,
        )

        return {
          longitudinal: acc.longitudinal + (moments?.longitudinal ?? 0),
          lateral: acc.lateral + (moments?.lateral ?? 0),
        }
      },
      { longitudinal: 0, lateral: 0 },
    )

  // Calculate trip weight, moments and CG
  const calculateTripPoint = (weight, fuelGroups) => {
    const fuelMoments = sumFuelMoments(fuelGroups)

    const moments = {
      longitudinal: zeroFuel.moments.longitudinal + fuelMoments.longitudinal,
      lateral: zeroFuel.moments.lateral + fuelMoments.lateral,
    }

    const arm = {
      longitudinal: Math.floor(moments.longitudinal / weight),
      lateral: Math.floor(moments.lateral / weight),
    }

    return {
      weight,
      moments,
      arm,
    }
  }

  return {
    selectedTrip,
    nbTrips: trips.length,
    aircraft,
    emptyEquipped,
    elements,
    payload,
    zeroFuel,
    start: calculateTripPoint(start.weight, fuel.startGroups),
    end: calculateTripPoint(end.weight, fuel.endGroups),
  }
}