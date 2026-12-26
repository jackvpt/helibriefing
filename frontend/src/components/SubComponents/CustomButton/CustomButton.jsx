// 🎨 Styles
import "./CustomButton.scss"

const CustomButton = ({
  label = "",
  loading = false,
  disabled = false,
  onClick,
}) => {
  return (
    <button
      type="button"
      className="container__customButton"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      onClick={onClick}
    >
      {loading ? (
        <span className="container__customButton--spinner" aria-hidden="true" />
      ) : (
        label
      )}
    </button>
  )
}

export default CustomButton
