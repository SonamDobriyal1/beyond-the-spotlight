import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  type Timestamp,
} from "firebase/firestore";
import { getFirebaseDb } from "./firebase";
import type { DialQuestion, DialQuestionInput } from "./types";

const COLLECTION = "questions";

type QuestionDoc = {
  text: string;
  dialPointers: string[];
  createdBy: string;
  createdAt?: Timestamp | number;
  updatedAt?: Timestamp | number;
};

function toMillis(value: Timestamp | number | undefined): number {
  if (typeof value === "number") return value;
  if (value && typeof value.toMillis === "function") return value.toMillis();
  return Date.now();
}

export async function listQuestions(): Promise<DialQuestion[]> {
  const db = getFirebaseDb();
  const q = query(collection(db, COLLECTION), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);

  return snap.docs.map((item) => {
    const data = item.data() as QuestionDoc;
    return {
      id: item.id,
      text: data.text,
      dialPointers: data.dialPointers || [],
      createdBy: data.createdBy || "",
      createdAt: toMillis(data.createdAt),
      updatedAt: toMillis(data.updatedAt),
    };
  });
}

export async function createQuestion(
  input: DialQuestionInput,
  createdBy: string,
): Promise<string> {
  const db = getFirebaseDb();
  const ref = await addDoc(collection(db, COLLECTION), {
    text: input.text.trim(),
    dialPointers: input.dialPointers.map((p) => p.trim()).filter(Boolean),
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
    dialPointers: input.dialPointers.map((p) => p.trim()).filter(Boolean),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteQuestion(id: string): Promise<void> {
  const db = getFirebaseDb();
  await deleteDoc(doc(db, COLLECTION, id));
}
