// Styles
import "./CustomCheckBox.scss"

const CustomCheckBox = ({ id, checked, onChange, label }) => {
  return (
    <label className="container__customCheckbox">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={onChange}
      />
      {label}
    </label>
  )
}

export default CustomCheckBox