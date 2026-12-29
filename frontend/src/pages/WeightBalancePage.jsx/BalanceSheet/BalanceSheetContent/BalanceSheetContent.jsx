// React
import { formatNumber, numberDecimals } from "../../../../utils/formatNumber"

const BalanceSheetContent = ({ data,units, Row, Container }) => {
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

  const formatValue = (value) => {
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
        weight={aircraft.weight}
        momentLongitudinal={aircraft.moments.longitudinal}
        momentLateral={aircraft.moments.lateral}
      />

      {/* Configuration */}
      <Row
        category="row"
        item="Configuration"
        weight={configuration.weight.value}
        momentLongitudinal={configuration.moments.longitudinal}
        momentLateral={configuration.moments.lateral}
      />

      {/* Empty equipped row */}
      <Row
        category="total"
        item="Empty equipped"
        weight={emptyEquipped.weight}
        momentLongitudinal={emptyEquipped.moments.longitudinal}
        momentLateral={emptyEquipped.moments.lateral}
      />

      {/* Bottom line */}
      <Row />

      {/* Elements rows */}
      {elements.map((element, index) => (
        <Row
          key={index}
          category="row"
          item={element.name}
          weight={element.weight}
          momentLongitudinal={element.moments.longitudinal}
          armLongitudinal={element.arm.longitudinal}
          momentLateral={element.moments.lateral}
          armLateral={element.arm.lateral}
        />
      ))}

      {/* Payload row */}
      <Row
        category="total"
        item="Payload"
        weight={payload.weight}
        momentLongitudinal={payload.moments.longitudinal}
        momentLateral={payload.moments.lateral}
        type="total"
      />

      {/* Bottom line */}
      {payload.weight > 0 && <Row />}

      {/* Zero fuel row */}
      <Row
        category="total"
        item="Zero fuel"
        weight={zeroFuel.weight}
        momentLongitudinal={zeroFuel.moments.longitudinal}
        armLongitudinal={formatValue(zeroFuel.arm.longitudinal)}
        momentLateral={zeroFuel.moments.lateral}
        armLateral={formatValue(zeroFuel.arm.lateral)}
        type="total"
      />

      {/* Bottom line */}
      {zeroFuel.weight > 0 && <Row />}

      {/* Fuel start row */}
      <Row
        category="row"
        item={selectedTrip === 0 ? "Take-off fuel" : "Trip start fuel"}
        weight={fuel.startTotal}
        type="total"
      />

      {/* Bottom line */}
      {fuel.startTotal > 0 && <Row />}

      {/* Trip start row */}
      <Row
        category="total"
        item={selectedTrip === 0 ? "Take-off" : "Trip start"}
        weight={start.weight}
        momentLongitudinal={start.moments.longitudinal}
        armLongitudinal={formatValue(start.arm.longitudinal)}
        momentLateral={start.moments.lateral}
        armLateral={formatValue(start.arm.lateral)}
        type="total"
      />

      {/* Bottom line */}
      {start.weight > 0 && <Row />}

      {/* Fuel end row */}
      <Row
        category="row"
        item={selectedTrip === nbTrips - 1 ? "Landing fuel" : "Trip end fuel"}
        weight={fuel.endTotal}
        type="total"
      />

      {/* Bottom line */}
      {fuel.endTotal > 0 && <Row />}

      {/* Trip end row */}
      <Row
        category="total"
        item={selectedTrip === nbTrips - 1 ? "Landing" : "Trip end"}
        weight={end.weight}
        momentLongitudinal={end.moments.longitudinal}
        armLongitudinal={formatValue(end.arm.longitudinal)}
        momentLateral={end.moments.lateral}
        armLateral={formatValue(end.arm.lateral)}
        type="total"
      />
    </Container>
  )
}

export default BalanceSheetContent
