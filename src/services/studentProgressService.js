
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

export async function getStudentResult(dateKey) {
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

    if (result.completed === true) {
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
  const user = await ensureStudent();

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
    values.reduce((sum, value) => sum + value, 0) !==
      scores.total
  ) {
    throw new Error("Invalid challenge score.");
  }

  const reference = doc(
    studentDb,
    "challengeResults",
    `${user.uid}_${dateKey}`
  );

  const previous = await getDoc(reference);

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

  return result;
}
