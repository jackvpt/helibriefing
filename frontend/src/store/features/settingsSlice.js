// 🏪 Redux store
import { createSlice } from "@reduxjs/toolkit"

/**
 * Initial state of the settings slice.
 */
const initialState = {
  // Currently selected aircraft
  selectedAircraft: {
    aircraftType: null,
    registration: null,
    configuration: null,
    cogEnvelope: "standard",
    units: null,
  },

  // Customization settings
  customization: {
    customWeight: 85,
  },
}

/**
 * Redux slice for UI settings.
 */
const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {
    /**
     * Set the selected aircraft type.
     * @param {import("@reduxjs/toolkit").PayloadAction<string|null>} action
     */
    setSelectedAircraftType: (state, action) => {
      state.selectedAircraft.aircraftType = action.payload
      state.selectedAircraft.registration = null
      state.selectedAircraft.configuration = null
    },

    /**
     * Set the selected aircraft registration.
     * @param {import("@reduxjs/toolkit").PayloadAction<string|null>} action
     */
    setSelectedAircraftRegistration: (state, action) => {
      state.selectedAircraft.registration = action.payload
      state.selectedAircraft.configuration = null
    },

    /**
     * Set the selected aircraft configuration.
     * @param {import("@reduxjs/toolkit").PayloadAction<string|null>} action
     */
    setSelectedAircraftConfiguration: (state, action) => {
      state.selectedAircraft.configuration = action.payload
    },

    /**
     * Set the units for the selected aircraft.
     * @param {import("@reduxjs/toolkit").PayloadAction<string|null>} action
     */
    setSelectedAircraftUnits: (state, action) => {
      state.selectedAircraft.units = action.payload
    },

    /**
     * Set the cog envelope for the selected aircraft.
     * @param {import("@reduxjs/toolkit").PayloadAction<string>} action
     */
    setCogEnvelope: (state, action) => {
      state.selectedAircraft.cogEnvelope = action.payload
    },

    /**
     * Set the custom weight for elements.
     * @param {import("@reduxjs/toolkit").PayloadAction<number>} action
     */
    setCustomWeight: (state, action) => {
      state.customization.customWeight = action.payload
    },
  },
})

// Export actions for dispatch
export const {
  setSelectedAircraftType,
  setSelectedAircraftRegistration,
  setSelectedAircraftConfiguration,
  setSelectedAircraftUnits,
  setCogEnvelope,
  setCustomWeight,
} = settingsSlice.actions

export default settingsSlice.reducer
