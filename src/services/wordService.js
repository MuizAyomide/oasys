
import {
  collection,
  doc,
  getDoc,
  getDocs,
} from "firebase/firestore";

import {
  ensureStudent,
  studentDb,
} from "../firebase/studentFirebase";

import { fromDateKey } from "../utils/date";

export async function getDailyWords(dateKey) {
  if (!fromDateKey(dateKey)) {
    throw new Error("Invalid challenge date.");
  }

  await ensureStudent();

  const challengeSnapshot = await getDoc(
    doc(studentDb, "dailyChallenges", dateKey)
  );

  if (!challengeSnapshot.exists()) {
    throw new Error(
      "No words are scheduled for this date yet."
    );
  }

  const wordIds = challengeSnapshot.data().wordIds;

  if (
    !Array.isArray(wordIds) ||
    wordIds.length !== 5 ||
    new Set(wordIds).size !== 5
  ) {
    throw new Error(
      "This daily challenge needs exactly five different words."
    );
  }

  const snapshots = await Promise.all(
    wordIds.map((id) =>
      getDoc(doc(studentDb, "vocabulary", id))
    )
  );

  if (snapshots.some((snapshot) => !snapshot.exists())) {
    throw new Error(
      "An assigned vocabulary word is missing."
    );
  }

  const words = snapshots.map((snapshot) => ({
    id: snapshot.id,
    ...snapshot.data(),
  }));

  // Admin-managed questions.
  // Read them once, then match by word ID and game type.
  const quizSnapshot = await getDocs(
    collection(studentDb, "quizQuestions")
  );

  const questions = quizSnapshot.docs
    .map((snapshot) => ({
      id: snapshot.id,
      ...snapshot.data(),
    }))
    .sort((a, b) => a.id.localeCompare(b.id));

  return words.map((word) => ({
    ...word,
    managedQuestions: {
      matching: questions.find(
        (item) =>
          item.wordId === word.id &&
          item.gameType === "matching"
      ) || null,

      gap: questions.find(
        (item) =>
          item.wordId === word.id &&
          item.gameType === "gap"
      ) || null,
    },
  }));
}
