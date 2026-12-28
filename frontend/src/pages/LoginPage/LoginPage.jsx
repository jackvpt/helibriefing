// 🎨 Styles
import "./LoginPage.scss"

// 📦 React imports
import { useState } from "react"

// 🔗 Hooks
import { useLogin } from "../../hooks/useLogin"

// Custom functions
import { messageConverter } from "../../utils/messageConverter"

import CustomTextField from "../../components/SubComponents/CustomTextField/CustomTextField"
import CustomButton from "../../components/SubComponents/CustomButton/CustomButton"
import CustomCheckBox from "../../components/SubComponents/CustomCheckBox/CustomCheckBox"

const Login = () => {
  const { mutate: loginMutation, error } = useLogin()

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: true,
  })
  const [submitted, setSubmitted] = useState(false)

  const handleFormChange = (e) => {
    const { id, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [id]: type === "checkbox" ? checked : value,
    }))
  }

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  const emailError = submitted && !isValidEmail(formData.email)
  const passwordError = submitted && !formData.password

  const handleSubmit = (e) => {
    e.preventDefault()
    setSubmitted(true)
    if (!isValidEmail(formData.email) || !formData.password) return

    loginMutation({
      email: formData.email,
      password: formData.password,
      remember: formData.rememberMe,
    })
  }

  return (
    <section className="container__login">
      <form
        className="container__login--form"
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="container__login--form--fields">
          <CustomTextField
            id="email"
            label="Email"
            type="email"
            value={formData.email}
            onChange={handleFormChange}
            error={emailError}
            helperText={emailError ? "Invalid email" : ""}
            clearField={false}
          />

          <CustomTextField
            id="password"
            label="Password"
            type={"password"}
            value={formData.password}
            onChange={handleFormChange}
            error={passwordError}
            helperText={passwordError ? "Password required" : ""}
            clearField={false}
          />
        </div>

        <div className="container__login--error">
          {error && <p>{messageConverter(error.message)}</p>}
        </div>
        <div className="container__login--form--checkbox">
          <CustomCheckBox
            id="rememberMe"
            checked={formData.rememberMe}
            onChange={handleFormChange}
            label="Remember me"
          />

          <CustomButton
            label="Connection"
            onClick={handleSubmit}
          ></CustomButton>
        </div>
      </form>
    </section>
  )
}

export default Login
