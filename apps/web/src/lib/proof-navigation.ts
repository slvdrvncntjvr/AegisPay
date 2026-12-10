export const proofPaths = ['authorization', 'refusal', 'recovery'] as const;
export const proofBoundaries = ['intent', 'noir', 'velo', 'evidence'] as const;
export type ProofPath = (typeof proofPaths)[number];

export function defaultProofStep(path: ProofPath) {
  return path === 'refusal' ? 1 : 3;
}

export const savedProofViews = proofPaths.flatMap(path =>
  proofBoundaries.map((boundary, step) => ({ path, boundary, step, slug: `${path}-${boundary}` })),
);
