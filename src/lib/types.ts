export type UserRole = "user" | "admin";

export interface DialQuestion {
  id: string;
  text: string;
  /** Labels / pointers placed around the reflection dial */
  dialPointers: string[];
  createdAt: number;
  updatedAt: number;
  createdBy: string;
}

export type DialQuestionInput = {
  text: string;
  dialPointers: string[];
};
