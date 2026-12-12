
import {
  collection,
  getDocs,
} from "firebase/firestore";

import { db } from "../firebase/config";
import { getOasysDateKey } from "../utils/challengeDate";

function timestampToDateKey(timestamp) {
  if (!timestamp?.toDate) return null;

  return getOasysDateKey(timestamp.toDate());
}

export async function getStudentManagementData() {
  const [usersSnapshot, resultsSnapshot, schedulesSnapshot] =
    await Promise.all([
      getDocs(collection(db, "users")),
      getDocs(collection(db, "challengeResults")),
      getDocs(collection(db, "dailyChallenges")),
    ]);

  const today = getOasysDateKey();

  const schedules = schedulesSnapshot.docs
    .map((document) => ({
      dateKey: document.data().dateKey || document.id,
    }))
    .filter((item) => /^\d{4}-\d{2}-\d{2}$/.test(item.dateKey))
    .map((item) => item.dateKey)
    .sort();

  const resultsByStudent = new Map();

  resultsSnapshot.docs.forEach((document) => {
    const result = document.data();

    if (
      !result.uid ||
      result.completed !== true ||
      !/^\d{4}-\d{2}-\d{2}$/.test(result.dateKey || "")
    ) {
      return;
    }

    const current = resultsByStudent.get(result.uid) || [];

    current.push({
      id: document.id,
      dateKey: result.dateKey,
      score: Number(result.score) || 0,
      gameScores: result.gameScores || {
        matching: 0,
        gap: 0,
        spelling: 0,
      },
      completedAt: result.completedAt || null,
    });

    resultsByStudent.set(result.uid, current);
  });

  const students = usersSnapshot.docs.map((document) => {
    const profile = document.data();
    const uid = document.id;

    const results = (
      resultsByStudent.get(uid) || []
    ).sort((a, b) => b.dateKey.localeCompare(a.dateKey));

    const completedDates = new Set(
      results.map((result) => result.dateKey)
    );

    const registrationDate =
      timestampToDateKey(profile.createdAt);

    // Count scheduled challenges from registration
    // through today. Future dates are not missed challenges.
    const eligibleSchedules = schedules.filter(
      (dateKey) =>
        dateKey <= today &&
        (!registrationDate || dateKey >= registrationDate)
    );

    const completedEligible = eligibleSchedules.filter(
      (dateKey) => completedDates.has(dateKey)
    );

    const incompleteDates = eligibleSchedules.filter(
      (dateKey) => !completedDates.has(dateKey)
    );

    const totalPoints = results.reduce(
      (sum, result) => sum + result.score,
      0
    );

    const completedDays = results.length;

    const progressPercentage =
      eligibleSchedules.length > 0
        ? Math.round(
            (completedEligible.length /
              eligibleSchedules.length) *
              100
          )
        : 0;

    return {
      uid,
      name: profile.displayName || "Unnamed Student",
      email: profile.email || "",
      createdAt: profile.createdAt || null,
      totalPoints,
      completedDays,
      scheduledDays: eligibleSchedules.length,
      incompleteDays: incompleteDates.length,
      progressPercentage,
      results,
      incompleteDates,
    };
  });

  students.sort((a, b) => a.name.localeCompare(b.name));

  return {
    students,
    totalStudents: students.length,
    totalPoints: students.reduce(
      (sum, student) => sum + student.totalPoints,
      0
    ),
    totalCompletedDays: students.reduce(
      (sum, student) => sum + student.completedDays,
      0
    ),
  };
}
