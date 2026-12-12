
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";

import { auth, db } from "../firebase/config";

function requireAdminSession() {
  if (!auth.currentUser) {
    throw new Error("Administrator login is required.");
  }
}

function validateGameScores(scores) {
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
    )
  ) {
    throw new Error(
      "Each game score must be a whole number between 0 and 5."
    );
  }

  return {
    matching: scores.matching,
    gap: scores.gap,
    spelling: scores.spelling,
  };
}

function getResultReference(studentUid, dateKey) {
  if (
    !studentUid ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)
  ) {
    throw new Error("Invalid student or challenge date.");
  }

  return doc(
    db,
    "challengeResults",
    `${studentUid}_${dateKey}`
  );
}

async function getStudentResults(studentUid) {
  requireAdminSession();

  if (!studentUid) {
    throw new Error("Student ID is required.");
  }

  const resultsQuery = query(
    collection(db, "challengeResults"),
    where("uid", "==", studentUid)
  );

  const snapshot = await getDocs(resultsQuery);

  return snapshot.docs;
}

// Edit a completed day's three game scores.
export async function updateStudentDailyScore(
  studentUid,
  dateKey,
  scores
) {
  requireAdminSession();

  const gameScores = validateGameScores(scores);

  const total =
    gameScores.matching +
    gameScores.gap +
    gameScores.spelling;

  const reference = getResultReference(
    studentUid,
    dateKey
  );

  await updateDoc(reference, {
    score: total,
    gameScores,
  });

  return {
    score: total,
    gameScores,
  };
}

// Set a daily score to zero but preserve completion.
export async function resetStudentDailyScore(
  studentUid,
  dateKey
) {
  return updateStudentDailyScore(
    studentUid,
    dateKey,
    {
      matching: 0,
      gap: 0,
      spelling: 0,
    }
  );
}

// Delete one completed result.
// The student can attempt that scheduled day again.
export async function resetStudentDailyProgress(
  studentUid,
  dateKey
) {
  requireAdminSession();

  const reference = getResultReference(
    studentUid,
    dateKey
  );

  await deleteDoc(reference);
}

// Reset all scores but keep completed challenge records.
export async function resetAllStudentScores(studentUid) {
  const results = await getStudentResults(studentUid);

  for (let start = 0; start < results.length; start += 450) {
    const batch = writeBatch(db);
    const group = results.slice(start, start + 450);

    group.forEach((result) => {
      batch.update(result.ref, {
        score: 0,
        gameScores: {
          matching: 0,
          gap: 0,
          spelling: 0,
        },
      });
    });

    await batch.commit();
  }

  return results.length;
}

// Delete every completed challenge record for a student.
export async function resetAllStudentProgress(studentUid) {
  const results = await getStudentResults(studentUid);

  for (let start = 0; start < results.length; start += 450) {
    const batch = writeBatch(db);
    const group = results.slice(start, start + 450);

    group.forEach((result) => {
      batch.delete(result.ref);
    });

    await batch.commit();
  }

  return results.length;
}
