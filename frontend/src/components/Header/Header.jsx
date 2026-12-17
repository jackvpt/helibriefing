// 🎨 Styles
import "./Header.scss"

// React
import React from "react"
import { Link } from "react-router-dom"
import { useSelector } from "react-redux"

// 🖼️ Image
import logo from "../../assets/images/helibriefing-logo-white.svg"

// FontAwesome
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"

import { faCircleUser } from "@fortawesome/free-solid-svg-icons"

/**
 * Renders the main navigation header of the application.
 *
 * This component displays the application's logo and a navigation menu with links to the "View" and "Create" pages.
 *
 * @category Components
 * @component
 * @returns {React.Component} A React component displaying the header with navigation links.
 */
const Header = () => {
  // Store
  const user = useSelector((state) => state.user)

  return (
    <header>
      <div>
        <Link to="/">
          <img className="header--logo" src={logo} alt="Helibriefing"></img>
        </Link>
      </div>
      <div className="header--user">
        {user.fullName}
        <FontAwesomeIcon className="header--user--icon" icon={faCircleUser} size="2x" />
      </div>
    </header>
  )
}

export default Header
