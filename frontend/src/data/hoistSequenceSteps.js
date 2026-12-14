// Local data (source of truth)
export const sequenceSteps = [
  ["Seat 2 RF", "HHO on skid"],
  ["Seat 4.5 OVH", "Hoist", "outboard"],
  ["Seat 5 OVH", "Hoist", "outboard"],
  ["Cargo 4", "Hoist", "outboard"],
  ["Cargo Aft", "Hoist", "outboard"],
  ["Cargo 4.5 OVH", "Hoist", "outboard"],
  ["Seat 3 RF", "Hoist", "outboard"],
  ["outboard", "Hoist", "Seat 3 RF"],
  ["outboard", "Hoist", "Cargo 4.5 OVH"],
  ["outboard", "Hoist", "Cargo Aft"],
  ["outboard", "Hoist", "Cargo 4"],
  ["outboard", "Hoist", "Seat 5 OVH"],
  ["outboard", "Hoist", "Seat 4.5 OVH"],
  ["HHO on skid", "Seat 2 RF"],
]

// Flat list of elementary moves, one move = one change of position.
// Example: { origin: "Seat 4.5", destinations: ["Hoist", "out"] }
// becomes { from: "Seat 4.5", to: "Hoist" } then { from: "Hoist", to: "out" }.
// `stepIndex` keeps the link with the original step.
export const sequenceStepsToMoves = (sequenceSteps) =>
  sequenceSteps.flatMap((step) => {
    const chain = step
    return chain
      .slice(0, -1)
      .map((from, i) => ({ sequenceIndex: sequenceSteps.indexOf(step), from, to: chain[i + 1] }))
  })
