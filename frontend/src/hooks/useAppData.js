// 🪝 Hooks
import { useGetAllAircraftTypes } from "./useAircraftTypes"
import { useGetAllCompanies } from "./useCompanies"
import { useGetAllAircrafts } from "./useAircrafts"
import { useGetAllConfigurations } from "./useConfigurations"

/**
 * useAppData
 * ------------------------------------------------------------------
 * Centralizes every data fetch AppInitializer depends on.
 * `enabled` should reflect confirmed auth — none of these should
 * fire with an unconfirmed/invalid token.
 */
export const useAppData = ({ enabled = true } = {}) => {
  const companies = useGetAllCompanies({ enabled })
  const aircraftTypes = useGetAllAircraftTypes({ enabled })
  const aircrafts = useGetAllAircrafts({ enabled })
    const  configurations  = useGetAllConfigurations({ enabled })
  

  return { companies, aircraftTypes, aircrafts, configurations }
}
