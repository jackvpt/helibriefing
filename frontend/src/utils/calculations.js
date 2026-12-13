export const getFuelMoments = (
  fuelMomentsTable,
  groupAbbreviatedName,
  fuelValue,
) => {
  const table = fuelMomentsTable.find(
    (entry) => entry.abbreviatedName === groupAbbreviatedName,
  )

  const fuelMoments = {
    longitudinal: table.rows.map(({ mass, moment }) => ({
      value: mass,
      moment: moment.longitudinal,
    })),
    lateral: table.rows.map(({ mass, moment }) => ({
      value: mass,
      moment: moment.lateral,
    })),
  }

  const momentLongitudinal = interpolateMoment(
    fuelMoments.longitudinal,
    fuelValue,
  )
  const momentLateral = interpolateMoment(fuelMoments.lateral, fuelValue)

  return {
    longitudinal: momentLongitudinal,
    lateral: momentLateral,
  }
}

export const interpolateMoment = (table, value) => {
  // Origin point (0,0) is added to the table to handle the case where value is 0
  const points = [{ value: 0, moment: 0 }, ...table]

  if (value <= 0) return 0
  if (value > points[points.length - 1].value) return null // Out of bounds, return null to indicate that the value is outside the table range

  const index = points.findIndex((point) => point.value >= value)
  const highPoint = points[index]
  if (highPoint.value === value) return highPoint.moment

  const lowPoint = points[index - 1]
  const ratio = (value - lowPoint.value) / (highPoint.value - lowPoint.value)
  const result = lowPoint.moment + ratio * (highPoint.moment - lowPoint.moment)

  // Return 0 if result is NaN (e.g., when value is outside the table range)
  return result || 0
}
