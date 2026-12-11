export interface StudentCouncilCandidate {
  readonly id: string;
  readonly name: string;
}

/** Owner-supplied public preview only; independent of official ballot records. */
export const studentCouncilCandidates: readonly StudentCouncilCandidate[] = Object.freeze([
  { id: "aiko", name: "Aiko" },
  { id: "eduardo", name: "Eduardo" },
  { id: "violeta", name: "Violeta" },
  { id: "stella", name: "Stella" },
  { id: "charley", name: "Charley" },
  { id: "quin", name: "Quin" },
  { id: "gram", name: "Gram" },
  { id: "laura", name: "Laura" },
  { id: "tonatiuh", name: "Tonatiuh" },
].map(candidate => Object.freeze(candidate)));
