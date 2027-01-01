// 🎨 Styles
import "./Footer.scss"

// 🛠️ Redux
import { useSelector } from "react-redux"

// 🌐 Language support
import { useTranslation } from "react-i18next"

const Footer = () => {
  // 🌐 Language support
  const { t } = useTranslation()

  const selectedAircraft = useSelector(
    (state) => state.settings.selectedAircraft,
  )

  return (
    <footer>
      <div className="container__footer--item">
        {selectedAircraft?.registration
          ? `${selectedAircraft.aircraftType} | ${selectedAircraft.registration}`
          : t("aircraft.noAircraftSelected")}
      </div>
      <div className="container__footer--separator"/>
      <div className="container__footer--item">
        {selectedAircraft?.configuration
          ? `${selectedAircraft.configuration}`
          : t("aircraft.noConfigurationSelected")}
      </div>
    </footer>
  )
}

export default Footer
