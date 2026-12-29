// Models
import ConfigurationElementModel from "./ConfigurationElementModel"

/**
 * Represents a configuration with its details.
 */
export default class ConfigurationModel {
  /**
   * @param {Object} data - The configuration document returned by the API.
   * @param {string} [data._id] - The configuration id (undefined for a new one).
   * @param {string} data.name - The configuration name.
   * @param {string} data.ownedAircraft - The configuration owned aircrafts.
   */
  constructor(data = {}) {
    /** @type {string | undefined} */
    this.id = data._id

    /** @type {string} */
    this.aircraftType = data.aircraftType

    /** @type {string} */
    this.name = data.name

    /**  @type {string} */
    this.description = data.description

    /** @type {string} */
    this.units = data.units

    /** @type {Array} */
    this.elements =
      data.elements?.map((element) => new ConfigurationElementModel(element)) ||
      []

    /** @type {boolean}  */
    this.hasHoist = data.hasHoist || false

    /** @type {Array} */
    this.hoistSequence = data.hoistSequence || []

    /** @type {string} */
    this.cogEnvelope = data.cogEnvelope || "standard"

    /** @type {Object | null} */
    this.noSeatImage = data.noSeatImage || null
  }

  get avatarSrc() {
    return this.avatarUrl
      ? `${import.meta.env.VITE_API_URL}${this.avatarUrl}`
      : null
  }

  get noSeatImageSrc() {
    return this.noSeatImage.url
      ? `${import.meta.env.VITE_API_URL}${this.noSeatImage.url}`
      : null
  }
}
