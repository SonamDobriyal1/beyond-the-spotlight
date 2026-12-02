import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  updateDoc,
  type Timestamp,
} from "firebase/firestore";
import { getFirebaseDb } from "./firebase";
import type { DialQuestion, DialQuestionInput } from "./types";

const COLLECTION = "questions";

/** Limits of the ESP32-C3 + 128x64 OLED questionnaire device */
export const DEVICE_LIMITS = {
  maxQuestions: 30,
  minPointers: 2,
  maxPointers: 4,
  maxQuestionLength: 230,
  /** Longer pointers still save, but are cut off on the OLED */
  maxPointerLength: 39,
  pointerFitsOled: 25,
} as const;

type QuestionDoc = {
  text: string;
  dialPointers: string[];
  order?: number;
  active?: boolean;
  createdBy: string;
  createdAt?: Timestamp | number;
  updatedAt?: Timestamp | number;
};

function toMillis(value: Timestamp | number | undefined): number {
  if (typeof value === "number") return value;
  if (value && typeof value.toMillis === "function") return value.toMillis();
  return Date.now();
}

/** Same order the device uses: `order`, then oldest first. */
function compareQuestions(a: DialQuestion, b: DialQuestion): number {
  return a.order - b.order || a.createdAt - b.createdAt;
}

function cleanPointers(pointers: string[]): string[] {
  return pointers.map((p) => p.trim()).filter(Boolean);
}

export function validateQuestion(input: DialQuestionInput): string | null {
  const text = input.text.trim();
  const pointers = cleanPointers(input.dialPointers);

  if (!text) return "Question text is required.";
  if (text.length > DEVICE_LIMITS.maxQuestionLength) {
    return `Keep the question under ${DEVICE_LIMITS.maxQuestionLength} characters so the device can show all of it.`;
  }
  if (pointers.length < DEVICE_LIMITS.minPointers) {
    return "Add at least two dial pointers / options.";
  }
  if (pointers.length > DEVICE_LIMITS.maxPointers) {
    return `The device shows at most ${DEVICE_LIMITS.maxPointers} pointers.`;
  }
  const long = pointers.find((p) => p.length > DEVICE_LIMITS.maxPointerLength);
  if (long) {
    return `"${long}" is too long. Keep pointers under ${DEVICE_LIMITS.maxPointerLength} characters.`;
  }
  if (!Number.isInteger(input.order) || input.order < 1) {
    return "Order must be a whole number of 1 or more.";
  }
  return null;
}

export async function listQuestions(): Promise<DialQuestion[]> {
  const db = getFirebaseDb();
  // Sorted on the client so documents created before `order` existed still appear.
  const snap = await getDocs(collection(db, COLLECTION));

  return snap.docs
    .map((item) => {
      const data = item.data() as QuestionDoc;
      return {
        id: item.id,
        text: data.text,
        dialPointers: data.dialPointers || [],
        order: typeof data.order === "number" ? data.order : 1000,
        active: data.active !== false,
        createdBy: data.createdBy || "",
        createdAt: toMillis(data.createdAt),
        updatedAt: toMillis(data.updatedAt),
      };
    })
    .sort(compareQuestions);
}

export function nextOrder(questions: DialQuestion[]): number {
  const known = questions.map((q) => q.order).filter((o) => o < 1000);
  return known.length ? Math.max(...known) + 1 : 1;
}

export async function createQuestion(
  input: DialQuestionInput,
  createdBy: string,
): Promise<string> {
  const db = getFirebaseDb();
  const ref = await addDoc(collection(db, COLLECTION), {
    text: input.text.trim(),
    dialPointers: cleanPointers(input.dialPointers),
    order: input.order,
    active: input.active,
    createdBy,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateQuestion(
  id: string,
  input: DialQuestionInput,
): Promise<void> {
  const db = getFirebaseDb();
  await updateDoc(doc(db, COLLECTION, id), {
    text: input.text.trim(),
    dialPointers: cleanPointers(input.dialPointers),
    order: input.order,
    active: input.active,
    updatedAt: serverTimestamp(),
  });
}

export async function setQuestionActive(id: string, active: boolean): Promise<void> {
  const db = getFirebaseDb();
  await updateDoc(doc(db, COLLECTION, id), {
    active,
    updatedAt: serverTimestamp(),
  });
}

/** Swaps the `order` of two questions, used by the move up / down buttons. */
export async function swapQuestionOrder(a: DialQuestion, b: DialQuestion): Promise<void> {
  const db = getFirebaseDb();
  await Promise.all([
    updateDoc(doc(db, COLLECTION, a.id), { order: b.order, updatedAt: serverTimestamp() }),
    updateDoc(doc(db, COLLECTION, b.id), { order: a.order, updatedAt: serverTimestamp() }),
  ]);
}

export async function deleteQuestion(id: string): Promise<void> {
  const db = getFirebaseDb();
  await deleteDoc(doc(db, COLLECTION, id));
}
