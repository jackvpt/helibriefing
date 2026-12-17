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
