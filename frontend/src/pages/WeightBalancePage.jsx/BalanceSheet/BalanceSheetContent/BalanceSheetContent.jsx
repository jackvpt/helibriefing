// React
import { formatNumber, numberDecimals } from "../../../../utils/formatNumber"

const BalanceSheetContent = ({ data, units, Row, Container }) => {
  const {
    selectedTrip,
    nbTrips,
    aircraft,
    configuration,
    emptyEquipped,
    elements,
    payload,
    zeroFuel,
    fuel,
    start,
    end,
  } = data

  const formattedValue = (value) => {
    return formatNumber(value, numberDecimals(units.length))
  }

  return (
    <Container>
      {/* Header row */}
      <Row
        category="header"
        item="Item"
        weight="Weight"
        momentLongitudinal="Moment long."
        armLongitudinal="Arm Long."
        momentLateral="Moment lat."
        armLateral="Arm lat."
        type="header"
      />

      {/* Bottom line */}
      <Row />

      {/* Aircraft */}
      <Row
        category="row"
        item="Aircraft"
        weight={formattedValue(aircraft.weight)}
        momentLongitudinal={formattedValue(aircraft.moments.longitudinal)}
        momentLateral={formattedValue(aircraft.moments.lateral)}
      />

      {/* Configuration */}
      <Row
        category="row"
        item="Configuration"
        weight={formattedValue(configuration.weight.value)}
        momentLongitudinal={formattedValue(configuration.moments.longitudinal)}
        momentLateral={formattedValue(configuration.moments.lateral)}
      />

      {/* Empty equipped row */}
      <Row
        category="total"
        item="Empty equipped"
        weight={formattedValue(emptyEquipped.weight)}
        momentLongitudinal={formattedValue(emptyEquipped.moments.longitudinal)}
        momentLateral={formattedValue(emptyEquipped.moments.lateral)}
      />

      {/* Bottom line */}
      <Row />

      {/* Elements rows */}
      {elements.map((element, index) => {
        return (
          element.weight > 0 && (
            <Row
              key={index}
              category="row"
              item={element.name}
              weight={formattedValue(element.weight)}
              momentLongitudinal={formattedValue(element.moments.longitudinal)}
              armLongitudinal={formattedValue(element.arm.longitudinal)}
              momentLateral={formattedValue(element.moments.lateral)}
              armLateral={formattedValue(element.arm.lateral)}
            />
          )
        )
      })}

      {/* Payload row */}
      {payload.weight > 0 && (
        <>
          <Row
            category="total"
            item="Payload"
            weight={formattedValue(payload.weight)}
            momentLongitudinal={formattedValue(payload.moments.longitudinal)}
            momentLateral={formattedValue(payload.moments.lateral)}
            type="total"
          />
          {/* Bottom line */}
          <Row />
        </>
      )}

      {/* Zero fuel row */}
      {payload.weight > 0 && (
        <>
          <Row
            category="total"
            item="Zero fuel"
            weight={formattedValue(zeroFuel.weight)}
            momentLongitudinal={formattedValue(zeroFuel.moments.longitudinal)}
            armLongitudinal={formattedValue(zeroFuel.arm.longitudinal)}
            momentLateral={formattedValue(zeroFuel.moments.lateral)}
            armLateral={formattedValue(zeroFuel.arm.lateral)}
            type="total"
          />
          {/* Bottom line */}
          <Row />
        </>
      )}

      {/* Fuel start row */}
      {payload.weight > 0 && (
        <>
          <Row
            category="row"
            item={selectedTrip === 0 ? "Take-off fuel" : "Trip start fuel"}
            weight={formattedValue(fuel.startTotal)}
            type="total"
          />
          {/* Bottom line */}
          <Row />
        </>
      )}

      {/* Trip start row */}
      {payload.weight > 0 && (
        <>
          <Row
            category="total"
            item={selectedTrip === 0 ? "Take-off" : "Trip start"}
            weight={formattedValue(start.weight)}
            momentLongitudinal={formattedValue(start.moments.longitudinal)}
            armLongitudinal={formattedValue(start.arm.longitudinal)}
            momentLateral={formattedValue(start.moments.lateral)}
            armLateral={formattedValue(start.arm.lateral)}
            type="total"
          />
          {/* Bottom line */}
          <Row />
        </>
      )}

      {/* Fuel end row */}
      {payload.weight > 0 && (
        <>
          <Row
            category="row"
            item={
              selectedTrip === nbTrips - 1 ? "Landing fuel" : "Trip end fuel"
            }
            weight={formattedValue(fuel.endTotal)}
            type="total"
          />
          {/* Bottom line */}
          <Row />
        </>
      )}

      {/* Trip end row */}
      {payload.weight > 0 && (
        <Row
          category="total"
          item={selectedTrip === nbTrips - 1 ? "Landing" : "Trip end"}
          weight={formattedValue(end.weight)}
          momentLongitudinal={formattedValue(end.moments.longitudinal)}
          armLongitudinal={formattedValue(end.arm.longitudinal)}
          momentLateral={formattedValue(end.moments.lateral)}
          armLateral={formattedValue(end.arm.lateral)}
          type="total"
        />
      )}
    </Container>
  )
}

export default BalanceSheetContent
