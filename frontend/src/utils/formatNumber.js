/**
 * Converts a Date object to a custom string format.
 *
 * @param {Date} value - The date to format.
 * @returns {string|null} The formatted date string or null if invalid.
 */
export const dateToCustomYYMMDDHHMM = (value) => {
  if (!value) return null

  const date = value instanceof Date ? value : new Date(value)
  if (isNaN(date)) return null

  const day = String(date.getDate()).padStart(2, "0")
  const month = String(date.getMonth() + 1).padStart(2, "0") // Janvier = 0
  const year = String(date.getFullYear()).slice(-2)
  const hours = String(date.getHours()).padStart(2, "0")
  const minutes = String(date.getMinutes()).padStart(2, "0")

  return `${year}-${month}-${day} ${hours}${minutes}`
}

/**
 * Formats a Date object to a custom string format (DD/MM/YYYY).
 *
 * @param {Date} value - The date to format.
 * @returns {string|null} The formatted date string or null if invalid.
 */
export const dateToCustomDDMMYYYY = (value) => {
  if (!value) return null

  const date = value instanceof Date ? value : new Date(value)
  if (isNaN(date)) return null

  const day = String(date.getDate()).padStart(2, "0")
  const month = String(date.getMonth() + 1).padStart(2, "0") // Janvier = 0
  const year = date.getFullYear()

  return `${day}/${month}/${year}`
}

/**
 * Converts a Date object to a custom string format (MM/YY).
 *
 * @param {Date} value - The date to format.
 * @returns {string|null} The formatted date string or null if invalid.
 */
export const dateToCustomMMYY = (value) => {
  if (!value) return null
  const date = value instanceof Date ? value : new Date(value)
  if (isNaN(date)) return null

  const month = String(date.getMonth() + 1).padStart(2, "0") // Janvier = 0
  const year = date.getFullYear().toString().slice(-2)
  return `${month}/${year}`
}

/**
 * Formats a Date object to a custom string format (DD MMMM YYYY).
 *
 * @param {Date} value - The date to format.
 * @returns {string|null} The formatted date string or null if invalid.
 */
export const dateToCustomDDMMMMYYYY = (value) => {
  if (!value) return null
  const date = value instanceof Date ? value : new Date(value)
  if (isNaN(date)) return null

  const day = String(date.getDate()).padStart(2, "0")
  const month = date.toLocaleString("fr-FR", { month: "long" })
  const year = date.getFullYear()
  return `${day} ${month} ${year}`
}

export const formatNumber = (value, decimals = 0) => {
  if (value === null || value === undefined || String(value).trim() === "")
    return ""
  const number = Number(value)
  return Number.isNaN(number)
    ? ""
    : number
        .toLocaleString("en-US", {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })
        .replace(/,/g, " ")
}

export const numberDecimals = (unit) => {
  switch (unit) {
    case "meters":
    case "kg":
      return 3
    case "millimeters":
      return 0
    default:
      return 0
  }
}
