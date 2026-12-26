// 🎨 Styles
import "./AircraftPage.scss"

// React
import { useSelector } from "react-redux"

// Hooks
import { useGetCompanyByName } from "../../hooks/useCompanies"
import { useGetAllAircrafts } from "../../hooks/useAircrafts"

// Components
import AircraftCard from "../../components/AircraftCard/AircraftCard"

const AircraftPage = () => {
  // Store
  const userCompany = useSelector((state) => state.user.company)

  // Hooks
  const { data: company } = useGetCompanyByName(userCompany)
  const { data: allAircrafts } = useGetAllAircrafts()

  const ownedAircrafts = company?.ownedAircraft ?? []

  const companyAircrafts =
    allAircrafts?.filter((aircraft) =>
      ownedAircrafts.some(
        (owned) =>
          owned.registration?.toUpperCase() ===
          aircraft.registration?.toUpperCase(),
      ),
    ) ?? []

  return (
    <section className="container__aircraftPage">
      {companyAircrafts.length > 0 ? (
        companyAircrafts.map((aircraft) => (
          <AircraftCard key={aircraft.id} aircraft={aircraft} />
        ))
      ) : (
        <p>No aircraft found.</p>
      )}
    </section>
  )
}

export default AircraftPage
