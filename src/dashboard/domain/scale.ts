const STEPS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];
const MAX_SECTIONS = 4;

/** Splits the chart axis into round, whole steps: there is no half appointment. */
export function scale(max: number): { step: number; sections: number } {
  const step =
    STEPS.find((candidate) => max / candidate <= MAX_SECTIONS) ?? Math.ceil(max / MAX_SECTIONS);
  return { step, sections: Math.max(1, Math.ceil(max / step)) };
}
