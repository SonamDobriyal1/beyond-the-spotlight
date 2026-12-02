export type UserRole = "user" | "admin";

export interface DialQuestion {
  id: string;
  text: string;
  /** Labels / pointers placed around the reflection dial */
  dialPointers: string[];
  /** Position in the device questionnaire, lowest first */
  order: number;
  /** Inactive questions are kept but not sent to the device */
  active: boolean;
  createdAt: number;
  updatedAt: number;
  createdBy: string;
}

export type DialQuestionInput = {
  text: string;
  dialPointers: string[];
  order: number;
  active: boolean;
};

/** One answered question inside a device response */
export interface ResponseAnswer {
  questionId: string;
  order: number;
  question: string;
  /** 1-based position of the chosen pointer */
  score: number;
  answer: string;
}

/** Chosen on the device before answering; null for runs saved before phases existed */
export type ResponsePhase = "before" | "after";

/** A completed questionnaire uploaded by the ESP32-C3 device */
export interface DeviceResponse {
  id: string;
  deviceId: string;
  userEmail: string;
  phase: ResponsePhase | null;
  /** Shared by a Before run and the After run that repeats its questions */
  sessionId: string;
  submittedAt: number;
  questionCount: number;
  totalScore: number;
  maxScore: number;
  answers: ResponseAnswer[];
}

/** A Before run and its matching After run, either of which may be missing */
export interface SpeakingSession {
  sessionId: string;
  userEmail: string;
  before: DeviceResponse | null;
  after: DeviceResponse | null;
  /** Earliest submission in the session */
  startedAt: number;
}
