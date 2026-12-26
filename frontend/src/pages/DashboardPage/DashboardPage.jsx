// 🎨 Styles
import "./DashboardPage.scss"

// Hooks
import { useGetCompanyByName } from "../../hooks/useCompanies"

// Store
import { useSelector } from "react-redux"

const Dashboard = () => {
  // Store
  const userCompany = useSelector((state) => state.user.company)

  // Hooks
  const { data: company } = useGetCompanyByName(userCompany)

  const logoSrc = company?.logoSrc ?? ""

  return (
    <section className="container__dashboard">
      <img
        className="container__dashboard--companyLogo"
        src={logoSrc}
        alt={`Picture of ${company?.name ?? "company"}`}
        onError={(e) => {
          e.currentTarget.onerror = null
          e.currentTarget.src = "/"
        }}
      />
    </section>
  )
}

export default Dashboard
