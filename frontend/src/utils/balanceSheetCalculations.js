// #region
// ============================================================
//  BALANCE SHEET DATA
// ============================================================
import { getFuelMoments } from "./calculations"
import { sequenceStepsToMoves } from "../data/hoistSequenceSteps"

export const getBalanceSheetData = (weightBalance) => {
  const { selectedTrip, trips, aircraft, configuration,emptyEquipped } = weightBalance
  const trip = trips[selectedTrip]

  const { configurationElements: payload, zeroFuel, fuel, start, end } = trip

  const elements = payload.elements
  const fuelMomentsTable = aircraft.fuelMoments

  // Sum fuel moments
  const sumFuelMoments = (groups) =>
    groups.reduce(
      (acc, { abbreviatedName, value }) => {
        const moments = getFuelMoments(fuelMomentsTable, abbreviatedName, value)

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
    configuration,
    zeroFuel,
    fuel,
    start: calculateTripPoint(start.weight, fuel.startGroups),
    end: calculateTripPoint(end.weight, fuel.endGroups),
  }
}
// #endregion

// #region
// ============================================================
//  TRIP COG CALCULATIONS
// ============================================================
const FUEL_STEP = 1

const safeArm = (moment, weight) => (weight > 0 ? moment / weight : 0)
const safeMoment = (arm, weight) => (arm && weight > 0 ? arm * weight : 0)

export const computeTripsCog = ({
  emptyEquipped,
  aircraftType,
  trips,
  hoistSequences,
}) => {
  let cogLongitudinalPoints = []
  let cogLateralPoints = []
  let startTripsPoints = []
  let endTripsPoints = []
  let hoistMovesPoints = []

  for (const [index, trip] of trips.entries()) {
    const isLastTrip = index === trips.length - 1

    // Get payload weight and moments
    const payloadWeight = trip.configurationElements.weight
    const payloadMoments = trip.configurationElements.moments

    let fuelWeight = trip.fuel.startTotal

    let fuelGroups = trip.fuel.startGroups

    let startPointFound = false
    let endPointFound = false

    const endfuel = isLastTrip ? 0 : trip.fuel.endTotal

    while (fuelWeight >= endfuel) {
      let fuelMoments = { longitudinal: 0, lateral: 0 }

      fuelGroups.map(({ abbreviatedName, value }) => {
        const fuelGroupsMoments = getFuelMoments(
          aircraftType.fuelMoments.groups,
          abbreviatedName,
          value,
        )

        fuelMoments.longitudinal += fuelGroupsMoments.longitudinal
        fuelMoments.lateral += fuelGroupsMoments.lateral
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
      if (fuelWeight >= trip.fuel.startTotal && !startPointFound) {
        startTripsPoints.push(calculatedCog)
        startPointFound = true
      }

      // Get fuel weight and moments at the end of the trip
      if (fuelWeight <= trip.fuel.endTotal && !endPointFound) {
        endTripsPoints.push(calculatedCog)
        endPointFound = true
      }

      // Decrement fuel weight and update fuel groups for the next iteration
      fuelWeight -= FUEL_STEP
      fuelGroups = fuelGroups.map(({ abbreviatedName, value }) => ({
        abbreviatedName,
        value: Math.max(0, value - FUEL_STEP / fuelGroups.length),
      }))
    }

    const hoistSequence = hoistSequences?.find(
      (sequence) => sequence.tripBefore === index && sequence.active,
    )

    // Hoist Sequence
    if (hoistSequence) {
      const sequenceMoves = sequenceStepsToMoves(hoistSequence.sequenceSteps)
      const fuelStep =
        (trips[index].fuel.endTotal - trips[index + 1].fuel.startTotal) /
        sequenceMoves.length

      const elements = structuredClone(trip.configurationElements.elements)
      const findElement = (name) => elements.find((el) => el.name === name)

      for (const { sequenceIndex, from, to } of sequenceMoves) {
        const elementFrom = findElement(from)
        const elementTo = findElement(to)

        let weight = 0

        // Decrement fuel weight and update fuel groups for the next iteration
        fuelWeight -= fuelStep
        fuelGroups = fuelGroups.map(({ abbreviatedName, value }) => ({
          abbreviatedName,
          value: Math.max(0, value - fuelStep / fuelGroups.length),
        }))

        // Case from element
        if (elementFrom) {
          weight = elementFrom.weight ?? 0
          elementFrom.weight = 0
          elementFrom.moments = {
            longitudinal: 0,
            lateral: 0,
          }

          // Case from element to element
          if (elementTo) {
            elementTo.weight = weight

            elementTo.moments = {
              longitudinal: safeMoment(
                elementTo?.arm.longitudinal,
                elementTo?.weight ?? 0,
              ),
              lateral: safeMoment(
                elementTo?.arm.lateral,
                elementTo?.weight ?? 0,
              ),
            }
          }
        }

        // Case from outboard
        if (from === "outboard") {
          // Get the weight of the last element in the sequence step from the next trip's configuration
          weight =
            trips[index + 1].configurationElements.elements.find(
              (el) =>
                el.name ===
                hoistSequence.sequenceSteps[sequenceIndex][
                  hoistSequence.sequenceSteps[sequenceIndex].length - 1
                ],
            )?.weight ?? 0

          // Case from outboard to element
          if (elementTo) {
            elementTo.weight = weight
            elementTo.moments = {
              longitudinal: safeMoment(
                elementTo?.arm.longitudinal,
                elementTo?.weight ?? 0,
              ),
              lateral: safeMoment(
                elementTo?.arm.lateral,
                elementTo?.weight ?? 0,
              ),
            }
          }
        }

        let fuelMoments = { longitudinal: 0, lateral: 0 }

        fuelGroups.map(({ abbreviatedName, value }) => {
          const fuelGroupsMoments = getFuelMoments(
            aircraftType.fuelMoments.groups,
            abbreviatedName,
            value,
          )

          fuelMoments.longitudinal += fuelGroupsMoments.longitudinal
          fuelMoments.lateral += fuelGroupsMoments.lateral
        })

        const sequenceMoveElementsWeight = elements.reduce(
          (sum, el) => sum + (el.weight ?? 0),
          0,
        )

        const sequenceMoveElementsMoments = {
          longitudinal: elements.reduce(
            (sum, el) => sum + (el.moments?.longitudinal ?? 0),
            0,
          ),
          lateral: elements.reduce(
            (sum, el) => sum + (el.moments?.lateral ?? 0),
            0,
          ),
        }

        const sequenceMoveWeight =
          sequenceMoveElementsWeight + fuelWeight + emptyEquipped.weight
        const sequenceMoveMoments = {
          longitudinal:
            sequenceMoveElementsMoments.longitudinal +
            fuelMoments.longitudinal +
            emptyEquipped.moments.longitudinal,
          lateral:
            sequenceMoveElementsMoments.lateral +
            fuelMoments.lateral +
            emptyEquipped.moments.lateral,
        }

        const calculatedCog = {
          sequenceMoveWeight,
          arm: {
            longitudinal: safeArm(
              sequenceMoveMoments.longitudinal,
              sequenceMoveWeight,
            ),
            lateral: safeArm(sequenceMoveMoments.lateral, sequenceMoveWeight),
          },
        }

        hoistMovesPoints.push({
          from,
          to,
          elementWeight: weight,
          arm: calculatedCog.arm,
          weight: sequenceMoveWeight,
        })

        cogLongitudinalPoints.push({
          arm: calculatedCog.arm.longitudinal,
          weight: sequenceMoveWeight,
        })
        cogLateralPoints.push({
          arm: calculatedCog.arm.lateral,
          weight: sequenceMoveWeight,
        })
      }
    }
  }

  return {
    cogLongitudinalPoints,
    cogLateralPoints,
    startTripsPoints,
    endTripsPoints,
    hoistMovesPoints,
  }
}

// #endregion
