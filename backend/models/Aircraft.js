/** Import mongoose */
const mongoose = require("mongoose")

const aircraftSchema = mongoose.Schema(
  {
    registration: {
      type: String,
      required: true,
      unique: true, // one document per registration
    },
    aircraftType: {
      type: String,
      required: true,
    },
    avatarUrl: { type: String, default: null },
    emptyWeight: {
      unit: {
        type: String,
        enum: ["kg", "lbs"],
        required: true,
        default: "kg",
      },
      value: {
        type: Number,
        required: true,
        min: [0, "Weight cannot be negative"],
      },
      weighingDate: { type: Date, default: null },
    },
    emptyCog: {
      unit: {
        type: String,
        enum: ["millimeters", "centimeters", "meters"],
        default: "meters",
      },
      longitudinal: { type: Number, required: true },
      lateral: { type: Number, required: true },
    },
    acceptedConfigurations: [
      {
        name: { type: String, required: true },
        weight: {
          unit: {
            type: String,
            enum: ["kg", "lbs"],
            default: "kg",
          },
          value: { type: Number, default: 0 },
        },
        moments: {
          unit: {
            type: String,
            enum: ["millimeters", "centimeters", "meters"],
            default: "meters",
          },
          longitudinal: { type: Number, required: true },
          lateral: { type: Number, required: true },
        },
      },
    ],
  },
  { timestamps: true }, // createdAt / updatedAt
)

/** Model methods converts Schema in usable model */
module.exports = mongoose.model("Aircraft", aircraftSchema)
