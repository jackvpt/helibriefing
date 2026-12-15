// Styles
import CustomSwitch from "../../../components/SubComponents/CustomSwitch/CustomSwitch"
import "./AircraftOptions.scss"

const AircraftOptions = ({ options }) => {
  console.log(options)
  return (
    <div className="container__aircraftOptions">
      <h2>OPTIONS</h2>
      {options.map((option) => (
        <div className="container__aircraftOptions--option">
          <CustomSwitch
            value={option.value}
            onChange={(newValue) => console.log(newValue)}
            rightLabel={option.name}
          />
        </div>
      ))}
    </div>
  )
}

export default AircraftOptions
