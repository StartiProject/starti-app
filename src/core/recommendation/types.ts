/** Espelha os records `RecommendationResponse` e `TrailResponse` da API (`GET /api/recommendation`). */
export interface TrailReason {
  dimensionId: string;
  name: string;
  score: number;
}

export interface RecommendedTrail {
  id: string;
  name: string;
  description: string;
  /** De 0 a 100. */
  affinity: number;
  reasons: TrailReason[];
}

export interface RecommendedTrails {
  diagnosticId: string;
  createdAt: string;
  balanced: boolean;
  trails: RecommendedTrail[];
}

/**
 * `ready`: os campos da recomendação vêm preenchidos. `pending`: o Worker ainda calcula; só `previous` (que pode
 * ser nulo). A trilha atual (`chosenTrail*`) vem nos dois casos.
 */
export interface Recommendation {
  status: 'ready' | 'pending';
  diagnosticId: string | null;
  createdAt: string | null;
  balanced: boolean | null;
  trails: RecommendedTrail[] | null;
  previous: RecommendedTrails | null;
  chosenTrailId: string | null;
  chosenTrailName: string | null;
  chosenTrailOutdated: boolean;
}
