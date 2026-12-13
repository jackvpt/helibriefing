// Special location used for people who are outside the helicopter
const OUT = "out"

// Local data (source of truth)
// Each step describes a chain of positions: origin -> destinations[0] -> destinations[1]...
export const sequenceSteps = [
  { origin: "Seat 2 RF", destinations: ["HHO on skid"] },
  { origin: "Seat 4.5 OVH", destinations: ["Hoist", OUT] },
  { origin: "Seat 5 OVH", destinations: ["Hoist", OUT] },
  { origin: "Cargo 4", destinations: ["Hoist", OUT] },
  { origin: "Cargo Aft", destinations: ["Hoist", OUT] },
  { origin: "Cargo 4.5 OVH", destinations: ["Hoist", OUT] },
  { origin: "Seat 3 RF", destinations: ["Hoist", OUT] },
  { origin: OUT, destinations: ["Hoist", "Seat 3 RF"] },
  { origin: OUT, destinations: ["Hoist", "Cargo 4.5 OVH"] },
  { origin: OUT, destinations: ["Hoist", "Cargo Aft"] },
  { origin: OUT, destinations: ["Hoist", "Cargo 4"] },
  { origin: OUT, destinations: ["Hoist", "Seat 5 OVH"] },
  { origin: OUT, destinations: ["Hoist", "Seat 4.5 OVH"] },
  { origin: "HHO on skid", destinations: ["Seat 2 RF"] },
]

// Flat list of elementary moves, one move = one change of position.
// Example: { origin: "Seat 4.5", destinations: ["Hoist", "out"] }
// becomes { from: "Seat 4.5", to: "Hoist" } then { from: "Hoist", to: "out" }.
// `stepIndex` keeps the link with the original step.
export const sequenceStepsToMoves = (sequenceSteps) =>
  sequenceSteps.flatMap((step, stepIndex) => {
    const chain = [step.origin, ...step.destinations]
    return chain
      .slice(0, -1)
      .map((from, i) => ({ stepIndex, from, to: chain[i + 1] }))
  })
