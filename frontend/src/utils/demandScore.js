// Same formula as the backend (DemandScore.java).
// Each part is compared with the founder's reservation target and stops at the target.
export const WEIGHTS = { paid: 70, wouldBuy: 20, interested: 10 }

const part = (count, target) => (target > 0 ? Math.min(1, count / target) : 0)

export function demandScoreParts(paid, wouldBuy, interested, target) {
  const p = WEIGHTS.paid * part(paid, target)
  const w = WEIGHTS.wouldBuy * part(wouldBuy, target)
  const i = WEIGHTS.interested * part(interested, target)
  return {
    paid: p,
    wouldBuy: w,
    interested: i,
    total: Math.round(p + w + i),
    // Fewer than 10 signals in total is an early signal, not proof
    early: paid + wouldBuy + interested < 10,
  }
}