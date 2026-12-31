// 🎨 Styles
import "./AircraftPage.scss"

// React
import { useSelector } from "react-redux"

// Hooks
import { useGetCompanyByName } from "../../hooks/useCompanies"
import { useGetAllAircrafts } from "../../hooks/useAircrafts"

// Components
import AircraftCard from "./AircraftCard/AircraftCard"

const AircraftPage = () => {
  // Store
  const userRole = useSelector((state) => state.user.role)
  const userCompany = useSelector((state) => state.user.company)

  // Hooks
  const { data: company } = useGetCompanyByName(userCompany)
  const { data: allAircrafts } = useGetAllAircrafts()

  const ownedAircrafts = company?.ownedAircraft ?? []

  const aircrafts =
    userRole === "super-admin"
      ? (allAircrafts ?? [])
      : (allAircrafts?.filter((aircraft) =>
          ownedAircrafts.some(
            (owned) =>
              owned.registration?.toUpperCase() ===
              aircraft.registration?.toUpperCase(),
          ),
        ) ?? [])

  const groupedAircrafts = aircrafts.reduce((groups, aircraft) => {
    const type = aircraft.aircraftType?.trim().toUpperCase() || "AUTRE"
    if (!groups[type]) {
      groups[type] = []
    }
    groups[type].push(aircraft)
    return groups
  }, {})

  return (
    <section className="container__aircraftPage">
      {aircrafts.length > 0 ? (
        Object.entries(groupedAircrafts)
          .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
          .map(([type, group]) => (
            <div key={type} className="container__aircraftPage--group">
              <h2>{type}</h2>
              <div className="container__aircraftPage--group--aircrafts">
                {group.map((aircraft) => (
                  <AircraftCard key={aircraft.id} aircraft={aircraft} />
                ))}
              </div>
            </div>
          ))
      ) : (
        <p>No aircraft found.</p>
      )}
    </section>
  )
}

export default AircraftPage
