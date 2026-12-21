// 🏪 Redux store
import { createSlice } from "@reduxjs/toolkit"

/**
 * @typedef {Object} Arm
 * @property {number} x - Longitudinal arm.
 * @property {number} y - Lateral arm.
 */

/**
 * @typedef {Object} Moment
 * @property {number} longitudinal - Longitudinal moment (arm.x * weight).
 * @property {number} lateral - Lateral moment (arm.y * weight).
 */

/**
 * @typedef {Object} Aircraft
 * @property {number} weight - Empty weight of the aircraft.
 * @property {Arm} arm - Aircraft arms.
 * @property {Moment} moment - Aircraft moments.
 */

const createInitialTrips = () => [
  {
    configurationElements: {
      elements: [],
      weight: 0,
      moments: { longitudinal: 0, lateral: 0 },
    },
    fuel: {
      startGroups: [],
      startTotal: 0,
      endGroups: [],
      endTotal: 0,
    },
    start: {
      weight: 0,
      arm: { longitudinal: 0, lateral: 0 },
      moments: { longitudinal: 0, lateral: 0 },
    },
    end: {
      weight: 0,
      arm: { longitudinal: 0, lateral: 0 },
      moments: { longitudinal: 0, lateral: 0 },
    },
    zeroFuel: {
      weight: 0,
      arm: { longitudinal: 0, lateral: 0 },
      moments: { longitudinal: 0, lateral: 0 },
    },
  },
]

/**
 * Initial state of the weight & balance slice.
 * Totals are not stored: they are derived with selectors.
 */
const initialState = {
  /** @type {Aircraft | null} */
  aircraft: {
    weight: 0,
    moments: { longitudinal: 0, lateral: 0 },
    fuelMoments: {},
  },

  /** @type {Object} */
  configuration: {
    weight: 0,
    moments: { longitudinal: 0, lateral: 0 },
    hoistSequence: [],
  },

  /** @type {Object} */
  emptyEquipped: { weight: 0, moments: { longitudinal: 0, lateral: 0 } },

  // Index of the currently selected trip.
  selectedTrip: 0,

  trips: createInitialTrips(),

  // Array of hoist sequences, each representing a step in the hoisting process.
  hoistSequences: [],

  /** @type {Array<Object>} Configuration elements for hoist steps. */
  hoistStepsConfigurationElements: [
    {
      elements: [],
      weight: 0,
      moments: { longitudinal: 0, lateral: 0 },
    },
  ],
}

/**
 * Computes a moment from an arm and a weight.
 * @param {Arm | undefined} arm
 * @param {number} weight
 * @returns {Moment}
 */
const computeMoment = (arm, weight) => ({
  longitudinal: (arm?.longitudinal || 0) * weight,
  lateral: (arm?.lateral || 0) * weight,
})

const weightBalanceSlice = createSlice({
  name: "weightBalance",
  initialState,
  reducers: {
    /** Resets the aircraft. */
    resetAircraft: (state) => {
      state.aircraft = { weight: 0, moments: { longitudinal: 0, lateral: 0 } }
      recomputeTotals(state)
    },

    /** @param {{ weight: number, arm: Arm }} action.payload */
    setAircraft: (state, action) => {
      const { weight, arm } = action.payload
      state.aircraft.weight = weight
      state.aircraft.moments = computeMoment(arm, weight)
      recomputeTotals(state)
    },

    /** Resets the configuration elements to an empty array. */
    resetConfigurationElements: (state) => {
      state.trips[0].configurationElements = {
        elements: [],
        weight: 0,
        moments: { longitudinal: 0, lateral: 0 },
      }
      recomputeTotals(state)
    },

    /** Set the configuration weight and arm. */
    setConfiguration: (state, action) => {
      state.configuration.weight = action.payload.weight
      state.configuration.moments = action.payload.moments
      state.configuration.hoistSequence = action.payload.hoistSequence || []
      state.selectedTrip = 0

      console.log(state.trips)
      const [initialTrip] = createInitialTrips()
      state.trips = [
        {
          ...initialTrip,
          fuel: {
            ...initialTrip.fuel,
            startGroups: state.trips[0].fuel.startGroups,
            endGroups: state.trips[0].fuel.endGroups,
          },
        },
      ]
      state.hoistSequences = []
      recomputeTotals(state)
    },

    /**
     * Set the selected trip.
     * @param {import("@reduxjs/toolkit").PayloadAction<number>} action
     */
    setSelectedTrip: (state, action) => {
      state.selectedTrip = action.payload
    },

    toggleHoistSequence: (state, action) => {
      const index = action.payload
      state.hoistSequences[index].active = !state.hoistSequences[index].active
    },

    /** Adds a new trip to the trips array, initializing it with configuration elements. */
    addTrip: (state) => {
      const referenceTrip = state.trips[0]

      const resetElements = referenceTrip.configurationElements.elements.map(
        (element) => ({
          ...element,
          weight: 0,
          moments: { longitudinal: 0, lateral: 0 },
        }),
      )

      const resetGroups = (groups) =>
        groups.map(({ abbreviatedName }) => ({ abbreviatedName, value: 0 }))

      state.trips.push({
        configurationElements: {
          elements: resetElements,
          weight: 0,
          moments: { longitudinal: 0, lateral: 0 },
        },
        fuel: {
          startGroups: state.trips[state.trips.length - 1].fuel.endGroups,
          startTotal: state.trips[state.trips.length - 1].fuel.endTotal,
          endGroups: resetGroups(referenceTrip.fuel.endGroups),
          endTotal: 0,
        },
        zeroFuel: {
          weight: 0,
          arm: { longitudinal: 0, lateral: 0 },
          moments: { longitudinal: 0, lateral: 0 },
        },
        start: { weight: 0, moments: { longitudinal: 0, lateral: 0 } },
        end: { weight: 0, moments: { longitudinal: 0, lateral: 0 } },
      })

      // Add hoist sequence if not existing
      if (
        !state.hoistSequences.find(
          (sequence) => sequence.tripBefore === state.selectedTrip,
        )
      ) {
        state.hoistSequences.push({
          active: false,
          tripBefore: state.selectedTrip,
          sequenceSteps: state.configuration.hoistSequence,
        })
      }

      recomputeTotals(state)
      state.selectedTrip = state.trips.length - 1
    },

    /** Deletes a trip at the specified index. */
    deleteTrip: (state, action) => {
      const index = action.payload
      if (index >= 0 && index < state.trips.length) {
        state.trips.splice(index, 1)
      }

      // Delete hoist sequence
      state.hoistSequences = state.hoistSequences
        .filter((sequence) => sequence.tripBefore !== index - 1)
        .sort((a, b) => a.tripBefore - b.tripBefore)
        .map((sequence, i) => ({ ...sequence, tripBefore: i }))

      state.selectedTrip = Math.min(state.selectedTrip, state.trips.length - 1)
    },

    /** @param {Array<Object>} action.payload - Plain objects, not class instances. */
    setConfigurationElements: (state, action) => {
      state.trips[0].configurationElements.elements = action.payload
      recomputeTotals(state)
    },

    /** @param {{ displayCode: string, weight: number|null }} action.payload */
    updateConfigurationElementWeight: (state, action) => {
      const { tripIndex, displayCode, weight } = action.payload
      if (displayCode === "allItems") {
        state.trips[tripIndex].configurationElements.elements.forEach(
          (element) => {
            element.weight = 0
            element.moments = computeMoment(element.arm, 0)
          },
        )
        recomputeTotals(state)
        return
      }

      const element = state.trips[
        tripIndex
      ].configurationElements.elements.find(
        (el) => el.displayCode === displayCode,
      )
      if (element) {
        // Normalize null / invalid values to 0
        const w = Number(weight) || 0
        element.weight = w
        element.moments = computeMoment(element.arm, w)
      }
      recomputeTotals(state)
    },

    setHoistStepsConfigurationElements: (state, action) => {
      state.hoistStepsConfigurationElements = action.payload
      recomputeTotals(state)
    },

    setHoistSequenceFuel: (state, action) => {
      state.hoistSequenceFuel = action.payload
      recomputeTotals(state)
    },

    /** @param {Array<Object>} action.payload */
    setFuelGroups: (state, action) => {
      const fuelGroups = action.payload

      state.trips[0].fuel.startGroups = fuelGroups.map((group) => ({
        abbreviatedName: group.abbreviatedName,
        value: 0,
      }))
      state.trips[0].fuel.endGroups = fuelGroups.map((group) => ({
        abbreviatedName: group.abbreviatedName,
        value: 0,
      }))

      // Get fuel moments table
      state.aircraft.fuelMoments = action.payload
    },

    /** @param {{ phase: string, group: Object, value: number }} action.payload */
    updateFuelGroups: (state, action) => {
      const { selectedTrip, phase, group, value } = action.payload
      const groupsKey = phase === "start" ? "startGroups" : "endGroups"
      const totalKey = phase === "start" ? "startTotal" : "endTotal"
      const target = state.trips[selectedTrip].fuel[groupsKey].find(
        (grp) => grp.abbreviatedName === group,
      )

      if (!target) return

      target.value = Number(value) || 0

      state.trips[selectedTrip].fuel[totalKey] = state.trips[selectedTrip].fuel[
        groupsKey
      ].reduce((sum, grp) => sum + (grp.value || 0), 0)
      recomputeTotals(state)
    },
  },
})

/**
 * Recomputes totalWeight and totalMoment from aircraft + elements.
 * Must be called in every reducer that modifies one of them.
 * @param {Object} state - Immer draft of the slice.
 */
const recomputeTotals = (state) => {
  const { aircraft, configuration, selectedTrip } = state

  // Aircraft
  const aircraftWeight = aircraft?.weight ?? 0

  // Configuration
  const configurationWeight = configuration?.weight?.value ?? 0

  // Empty equipped
  state.emptyEquipped = {
    weight: aircraftWeight + configurationWeight,
    moments: {
      longitudinal:
        (aircraft?.moments?.longitudinal ?? 0) +
        (configuration?.moments?.longitudinal ?? 0),
      lateral:
        (aircraft?.moments?.lateral ?? 0) +
        (configuration?.moments?.lateral ?? 0),
    },
  }

  // Configuration elements
  state.trips[selectedTrip].configurationElements.weight = state.trips[
    selectedTrip
  ].configurationElements.elements.reduce(
    (sum, element) => sum + (Number(element.weight) || 0),
    0,
  )

  state.trips[selectedTrip].configurationElements.moments = state.trips[
    selectedTrip
  ].configurationElements.elements.reduce(
    (sum, element) => ({
      longitudinal: sum.longitudinal + (element.moments?.longitudinal || 0),
      lateral: sum.lateral + (element.moments?.lateral || 0),
    }),
    {
      longitudinal: 0,
      lateral: 0,
    },
  )

  // Zero fuel

  state.trips[selectedTrip].zeroFuel.weight =
    state.emptyEquipped.weight +
    state.trips[selectedTrip].configurationElements.elements.reduce(
      (sum, element) => sum + (Number(element.weight) || 0),
      0,
    )

  state.trips[selectedTrip].zeroFuel.moments = {
    longitudinal:
      state.emptyEquipped.moments.longitudinal +
      state.trips[selectedTrip].configurationElements.moments.longitudinal,
    lateral:
      state.emptyEquipped.moments.lateral +
      state.trips[selectedTrip].configurationElements.moments.lateral,
  }

  state.trips[selectedTrip].zeroFuel.arm = {
    longitudinal:
      Math.floor(
        state.trips[selectedTrip].zeroFuel.moments.longitudinal /
          state.trips[selectedTrip].zeroFuel.weight,
      ) || 0,
    lateral:
      Math.floor(
        state.trips[selectedTrip].zeroFuel.moments.lateral /
          state.trips[selectedTrip].zeroFuel.weight,
      ) || 0,
  }

  // Start trip weight
  state.trips[selectedTrip].start.weight =
    state.trips[selectedTrip].zeroFuel.weight +
    state.trips[selectedTrip].fuel.startTotal

  // End trip weight
  state.trips[selectedTrip].end.weight =
    state.trips[selectedTrip].zeroFuel.weight +
    state.trips[selectedTrip].fuel.endTotal
}

// Export actions for dispatch
export const {
  resetAircraft,
  setAircraft,
  resetConfigurationElements,
  setConfiguration,
  setConfigurationElements,
  setSelectedTrip,
  toggleHoistSequence,
  addTrip,
  deleteTrip,
  updateStartTripArms,
  updateConfigurationElementWeight,
  setHoistStepsConfigurationElements,
  setHoistSequenceFuel,
  setFuelGroups,
  updateFuelGroups,
  updateTakeoffArm,
  updateLandingArm,
} = weightBalanceSlice.actions

export default weightBalanceSlice.reducer
