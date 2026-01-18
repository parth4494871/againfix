
export interface GroundingSource {
  uri: string;
  title: string;
}

export interface VerificationResult {
  verdict: 'REAL' | 'FAKE' | 'UNVERIFIED' | 'MISLEADING';
  confidence: number;
  explanation: string;
  sources: GroundingSource[];
  analysisTime: string;
}

export enum LoadingState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  SEARCHING = 'SEARCHING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}
