
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  where,
  serverTimestamp,
} from "firebase/firestore";

import {
  ensureStudent,
  studentDb,
} from "../firebase/studentFirebase";

function validateDateKey(dateKey) {
  return (
    typeof dateKey === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(dateKey)
  );
}

function validateScores(scores) {
  if (!scores || typeof scores !== "object") {
    throw new Error("Invalid challenge scores.");
  }

  const values = [
    scores.matching,
    scores.gap,
    scores.spelling,
  ];

  if (
    values.some(
      (value) =>
        !Number.isInteger(value) ||
        value < 0 ||
        value > 5
    ) ||
    !Number.isInteger(scores.total) ||
    scores.total < 0 ||
    scores.total > 15 ||
    values.reduce((sum, value) => sum + value, 0) !==
      scores.total
  ) {
    throw new Error("Invalid challenge score.");
  }
}

export async function getStudentResult(dateKey) {
  if (!validateDateKey(dateKey)) {
    throw new Error("Invalid challenge date.");
  }

  const user = await ensureStudent();

  const reference = doc(
    studentDb,
    "challengeResults",
    `${user.uid}_${dateKey}`
  );

  const snapshot = await getDoc(reference);

  return snapshot.exists() ? snapshot.data() : null;
}

export async function getStudentProgress() {
  const user = await ensureStudent();

  const resultsQuery = query(
    collection(studentDb, "challengeResults"),
    where("uid", "==", user.uid)
  );

  const snapshot = await getDocs(resultsQuery);
  const progress = {};

  snapshot.docs.forEach((document) => {
    const result = document.data();

    if (
      result.uid === user.uid &&
      result.completed === true &&
      validateDateKey(result.dateKey)
    ) {
      progress[result.dateKey] = {
        completed: true,
        score: result.score,
        gameScores: result.gameScores,
        completedAt:
          result.completedAt?.toDate?.()?.toISOString() || null,
      };
    }
  });

  return progress;
}

export async function saveStudentResult(dateKey, scores) {
  if (!validateDateKey(dateKey)) {
    throw new Error("Invalid challenge date.");
  }

  validateScores(scores);

  const user = await ensureStudent();

  const reference = doc(
    studentDb,
    "challengeResults",
    `${user.uid}_${dateKey}`
  );

  const previous = await getDoc(reference);

  // A student cannot complete the same date twice.
  if (previous.exists()) {
    return previous.data();
  }

  const result = {
    uid: user.uid,
    dateKey,
    completed: true,
    score: scores.total,
    gameScores: {
      matching: scores.matching,
      gap: scores.gap,
      spelling: scores.spelling,
    },
    completedAt: serverTimestamp(),
  };

  await setDoc(reference, result);

  const saved = await getDoc(reference);

  if (!saved.exists()) {
    throw new Error("Your challenge result could not be saved.");
  }

  return saved.data();
}
