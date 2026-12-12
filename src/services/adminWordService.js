
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";

import { db } from "../firebase/config";

const wordsRef = collection(db, "vocabulary");

export function normalizeWord(value) {
  return String(value || "")
    .trim()
    .replace(/\s+/g, " ");
}

export function validateWord(data) {
  const word = normalizeWord(data.word);
  const meaning = normalizeWord(data.meaning);
  const synonyms = String(data.synonyms || "").split(",").map((item) => normalizeWord(item)).filter(Boolean).join(", ");
  const example = normalizeWord(data.example);
  const gapSentence = normalizeWord(data.gapSentence);
  const spellingHint = normalizeWord(data.spellingHint);
  const pronunciation = normalizeWord(data.pronunciation);

  if (!word || !meaning || !example || !gapSentence) {
    throw new Error(
      "Word, meaning, example and gap sentence are required."
    );
  }

  if (
    word.length > 80 ||
    meaning.length > 500 ||
    synonyms.length > 500 ||
    example.length > 500 ||
    gapSentence.length > 500 ||
    spellingHint.length > 120 ||
    pronunciation.length > 120
  ) {
    throw new Error("One or more fields exceed their length limit.");
  }

  if (!/_{2,}/.test(gapSentence)) {
    throw new Error(
      "The gap sentence must contain ___ where the word is missing."
    );
  }

  if (gapSentence.match(/_{2,}/g)?.length !== 1) {
    throw new Error(
      "The gap sentence must contain exactly one blank."
    );
  }

  if (!["easy", "medium", "hard"].includes(data.difficulty)) {
    throw new Error("Select a valid difficulty level.");
  }

  return {
    word,
    meaning,
    synonyms,
    example,
    gapSentence,
    spellingHint,
    pronunciation,
    difficulty: data.difficulty,
    active: data.active !== false,
    normalizedWord: word.toLocaleLowerCase("en"),
  };
}

export async function getAllWords() {
  const snapshot = await getDocs(wordsRef);

  const words = snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  }));

  return words.sort((a, b) =>
    String(a.word || "").localeCompare(String(b.word || ""))
  );
}

async function ensureNoDuplicate(word, excludeId = null) {
  // Development-stage duplicate check.
  // A server-enforced uniqueness system can be added if
  // multiple admins need simultaneous editing.
  const allWords = await getAllWords();

  const duplicate = allWords.find(
    (item) =>
      item.id !== excludeId &&
      normalizeWord(item.word).toLocaleLowerCase("en") ===
        word.toLocaleLowerCase("en")
  );

  if (duplicate) {
    throw new Error(`"${word}" already exists in your vocabulary.`);
  }
}

export async function createWord(data) {
  const validated = validateWord(data);

  await ensureNoDuplicate(validated.word);

  const reference = await addDoc(wordsRef, {
    ...validated,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return reference.id;
}

export async function updateWord(wordId, data) {
  if (!wordId) throw new Error("Missing word ID.");

  const validated = validateWord(data);

  await ensureNoDuplicate(validated.word, wordId);

  await updateDoc(doc(db, "vocabulary", wordId), {
    ...validated,
    updatedAt: serverTimestamp(),
  });
}

export async function setWordActive(wordId, active) {
  await updateDoc(doc(db, "vocabulary", wordId), {
    active: Boolean(active),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteWordPermanently(wordId) {
  if (!wordId) throw new Error("Missing word ID.");

  // Don't remove words referenced by existing schedules.
  const assignments = query(
    collection(db, "dailyChallenges"),
    where("wordIds", "array-contains", wordId)
  );

  const snapshot = await getDocs(assignments);

  if (!snapshot.empty) {
    throw new Error(
      "This word has been assigned to a daily challenge. Archive it instead."
    );
  }

  await deleteDoc(doc(db, "vocabulary", wordId));
}

export async function bulkImportWords(rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error("No vocabulary words were provided.");
  }

  if (rows.length > 300) {
    throw new Error("Upload a maximum of 300 words at once.");
  }

  const existingWords = await getAllWords();

  const knownWords = new Set(
    existingWords.map((item) =>
      normalizeWord(item.word).toLocaleLowerCase("en")
    )
  );

  const prepared = [];
  const problems = [];

  rows.forEach((row, index) => {
    const rowNumber = index + 2;

    try {
      const candidate = validateWord({
        word: row.word,
        meaning: row.meaning,
        synonyms: row.synonyms || "",
        example: row.example,
        gapSentence: row.gapSentence,
        spellingHint: row.spellingHint || "",
        pronunciation: row.pronunciation || "",
        difficulty: row.difficulty || "easy",
        active:
          String(row.active ?? "true")
            .trim()
            .toLowerCase() !== "false",
      });

      const key = candidate.normalizedWord;

      if (knownWords.has(key)) {
        problems.push(
          `Row ${rowNumber}: "${candidate.word}" already exists or is duplicated.`
        );
        return;
      }

      knownWords.add(key);
      prepared.push(candidate);
    } catch (error) {
      problems.push(`Row ${rowNumber}: ${error.message}`);
    }
  });

  if (problems.length > 0) {
    throw new Error(
      `Import stopped. Fix these issues:\n` +
      problems.slice(0, 15).join("\n") +
      (problems.length > 15
        ? `\n...and ${problems.length - 15} more.`
        : "")
    );
  }

  // Small batches are practical for the web client.
  // 300 words will be saved in three batches of 100.
  let imported = 0;

  for (let start = 0; start < prepared.length; start += 100) {
    const chunk = prepared.slice(start, start + 100);
    const batch = writeBatch(db);

    chunk.forEach((word) => {
      const reference = doc(collection(db, "vocabulary"));

      batch.set(reference, {
        ...word,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    try {
      await batch.commit();
      imported += chunk.length;
    } catch (error) {
      throw new Error(
        `${imported} words were saved before the import stopped. ` +
        `Original error: ${error.message}. ` +
        `Refresh Manage Words before retrying.`,
        { cause: error }
      );
    }
  }

  return {
    imported,
    total: rows.length,
  };
}
