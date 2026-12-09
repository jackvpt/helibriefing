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

/**
 * Initial state of the weight & balance slice.
 * Totals are not stored: they are derived with selectors.
 */
const initialState = {
  /** @type {Aircraft | null} */
  aircraft: { weight: 0, moments: { longitudinal: 0, lateral: 0 } },

  /** @type {Object} */
  configuration: { weight: 0, moments: { longitudinal: 0, lateral: 0 } },

  /** @type {Object} */
  emptyEquipped: { weight: 0, moments: { longitudinal: 0, lateral: 0 } },

  // Index of the currently selected trip.
  selectedTrip: 0,

  trips: [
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
      startWeight: 0,
      endWeight: 0,
    },
  ],

  /** @type {Array<Object>} Configuration elements for hoist steps. */
  hoistStepsConfigurationElements: [
    {
      elements: [],
      weight: 0,
      moments: { longitudinal: 0, lateral: 0 },
    },
  ],

  /** @type {Object} Fuel burnt during the hoisting sequence. */
  hoistSequenceFuel: {
    fuelBurntBefore: 50,
    fuelBurntDuring: 40,
  },

  /** @type {Object} */
  zeroFuel: {
    weight: 0,
    arm: { longitudinal: 0, lateral: 0 },
    moments: { longitudinal: 0, lateral: 0 },
  },

  /** @type {Object} Fuel weights for takeoff and landing. */
  fuel: {
    takeoffGroups: [],
    takeoffTotal: 0,
    landingGroups: [],
    landingTotal: 0,
  },

  /** @type {Object} */
  takeoff: {
    weight: 0,
    arm: { longitudinal: 0, lateral: 0 },
    moments: { longitudinal: 0, lateral: 0 },
  },

  /** @type {Object} */
  landing: {
    weight: 0,
    arm: { longitudinal: 0, lateral: 0 },
    moments: { longitudinal: 0, lateral: 0 },
  },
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
      recomputeTotals(state)
    },

    /**
     * Set the selected trip.
     * @param {import("@reduxjs/toolkit").PayloadAction<number>} action
     */
    setSelectedTrip: (state, action) => {
      state.selectedTrip = action.payload
    },

    /** Adds a new trip to the trips array, initializing it with configuration elements. */
    addTrip: (state) => {
      const referenceTrip = state.trips[0]

      const resetGroups = (groups) =>
        groups.map(({ abbreviatedName }) => ({ abbreviatedName, value: 0 }))

      state.trips.push({
        configurationElements: {
          ...referenceTrip.configurationElements,
          weight: 0,
          moments: { longitudinal: 0, lateral: 0 },
        },
        fuel: {
          startGroups: resetGroups(referenceTrip.fuel.startGroups),
          startTotal: 0,
          endGroups: resetGroups(referenceTrip.fuel.endGroups),
          endTotal: 0,
        },
      })
    },

    /** Deletes a trip at the specified index. */
    deleteTrip: (state, action) => {
      const index = action.payload
      if (index >= 0 && index < state.trips.length) {
        state.trips.splice(index, 1)
      }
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

    updateTakeoffArm: (state, action) => {
      const { arm } = action.payload
      state.takeoff.arm = {
        longitudinal: Math.floor(arm.longitudinal) || 0,
        lateral: Math.floor(arm.lateral) || 0,
      }
      state.takeoff.moments = {
        longitudinal: Math.floor(arm.longitudinal * state.takeoff.weight),
        lateral: Math.floor(arm.lateral * state.takeoff.weight),
      }
    },

    updateLandingArm: (state, action) => {
      const { arm } = action.payload
      state.landing.arm = {
        longitudinal: Math.floor(arm.longitudinal) || 0,
        lateral: Math.floor(arm.lateral) || 0,
      }
      state.landing.moments = {
        longitudinal: Math.floor(arm.longitudinal * state.landing.weight),
        lateral: Math.floor(arm.lateral * state.landing.weight),
      }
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
  state.trips[selectedTrip].configurationElements.weight =
    state.trips[0].configurationElements.elements.reduce(
      (sum, element) => sum + (Number(element.weight) || 0),
      0,
    )

  state.trips[selectedTrip].configurationElements.moments =
    state.trips[selectedTrip].configurationElements.elements.reduce(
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
  state.zeroFuel.weight =
    state.emptyEquipped.weight +
    state.trips[selectedTrip].configurationElements.elements.reduce(
      (sum, element) => sum + (Number(element.weight) || 0),
      0,
    )

  state.zeroFuel.moments = {
    longitudinal:
      state.emptyEquipped.moments.longitudinal +
      state.trips[selectedTrip].configurationElements.moments.longitudinal,
    lateral:
      state.emptyEquipped.moments.lateral +
      state.trips[selectedTrip].configurationElements.moments.lateral,
  }

  state.zeroFuel.arm = {
    longitudinal:
      Math.floor(state.zeroFuel.moments.longitudinal / state.zeroFuel.weight) ||
      0,
    lateral:
      Math.floor(state.zeroFuel.moments.lateral / state.zeroFuel.weight) || 0,
  }

  // Start trip weight
  state.trips[selectedTrip].startWeight = state.zeroFuel.weight + state.trips[selectedTrip].fuel.startTotal

  // End trip weight
  state.trips[selectedTrip].endWeight = state.zeroFuel.weight + state.trips[selectedTrip].fuel.endTotal
}

// Export actions for dispatch
export const {
  resetAircraft,
  setAircraft,
  resetConfigurationElements,
  setConfiguration,
  setConfigurationElements,
  setSelectedTrip,
  addTrip,
  deleteTrip,
  updateConfigurationElementWeight,
  setHoistStepsConfigurationElements,
  setHoistSequenceFuel,
  setFuelGroups,
  updateFuelGroups,
  updateTakeoffArm,
  updateLandingArm,
} = weightBalanceSlice.actions

export default weightBalanceSlice.reducer
