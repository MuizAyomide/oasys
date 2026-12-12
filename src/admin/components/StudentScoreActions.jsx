
import { useState } from "react";
import {
  Pencil,
  Save,
  X,
  RotateCcw,
  Trash2,
  AlertTriangle,
} from "lucide-react";

import {
  updateStudentDailyScore,
  resetStudentDailyScore,
  resetStudentDailyProgress,
  resetAllStudentScores,
  resetAllStudentProgress,
} from "../../services/adminStudentService";

export function StudentAccountActions({
  student,
  onRefresh,
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function performAction(action, confirmation) {
    if (busy) return;

    const confirmed = window.confirm(confirmation);

    if (!confirmed) return;

    setBusy(true);
    setError("");
    setMessage("");

    try {
      await action();

      setMessage("Student records updated successfully.");

      await onRefresh();
    } catch (err) {
      console.error("Student management action failed:", err);

      setError(
        err.message || "Unable to update student records."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-3xl border border-rose-100 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-start gap-3">
        <div className="rounded-xl bg-rose-50 p-3 text-rose-600">
          <AlertTriangle size={22} />
        </div>

        <div>
          <h3 className="text-xl font-black text-slate-900">
            Student Score and Progress Controls
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            These actions affect {student.name}'s saved challenge records.
          </p>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700"
        >
          {error}
        </p>
      )}

      {message && (
        <p
          role="status"
          className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-700"
        >
          {message}
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-2">

        <button
          type="button"
          disabled={busy}
          onClick={() =>
            performAction(
              () => resetAllStudentScores(student.uid),
              `Reset all scores for ${student.name} to zero? Their completed challenge days will remain recorded.`
            )
          }
          className="flex items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 font-bold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
        >
          <RotateCcw size={18} />
          Reset All Scores
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={() =>
            performAction(
              () => resetAllStudentProgress(student.uid),
              `Delete ALL challenge results for ${student.name}? Their score history and completed-day records will be permanently removed. This cannot be undone.`
            )
          }
          className="flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
        >
          <Trash2 size={18} />
          Reset All Progress
        </button>

      </div>

      {busy && (
        <p className="mt-4 text-sm font-semibold text-indigo-600">
          Updating student records...
        </p>
      )}
    </section>
  );
}

export function DailyScoreActions({
  studentUid,
  result,
  onRefresh,
}) {
  const [editing, setEditing] = useState(false);
  const [matching, setMatching] = useState(
    String(result.gameScores?.matching ?? 0)
  );
  const [gap, setGap] = useState(
    String(result.gameScores?.gap ?? 0)
  );
  const [spelling, setSpelling] = useState(
    String(result.gameScores?.spelling ?? 0)
  );

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function parseScores() {
    const scores = {
      matching: Number(matching),
      gap: Number(gap),
      spelling: Number(spelling),
    };

    const values = Object.values(scores);

    if (
      values.some(
        (value) =>
          !Number.isInteger(value) ||
          value < 0 ||
          value > 5
      )
    ) {
      throw new Error(
        "Each game score must be a whole number from 0 to 5."
      );
    }

    return scores;
  }

  async function saveScore() {
    setBusy(true);
    setError("");

    try {
      const scores = parseScores();

      await updateStudentDailyScore(
        studentUid,
        result.dateKey,
        scores
      );

      setEditing(false);
      await onRefresh();
    } catch (err) {
      setError(err.message || "Unable to save the score.");
    } finally {
      setBusy(false);
    }
  }

  async function resetScore() {
    const confirmed = window.confirm(
      `Set ${result.dateKey}'s score to zero? The completed challenge will remain recorded.`
    );

    if (!confirmed) return;

    setBusy(true);
    setError("");

    try {
      await resetStudentDailyScore(
        studentUid,
        result.dateKey
      );

      await onRefresh();
    } catch (err) {
      setError(err.message || "Unable to reset the score.");
    } finally {
      setBusy(false);
    }
  }

  async function resetProgress() {
    const confirmed = window.confirm(
      `Delete this student's result for ${result.dateKey}? They will be able to attempt this scheduled challenge again.`
    );

    if (!confirmed) return;

    setBusy(true);
    setError("");

    try {
      await resetStudentDailyProgress(
        studentUid,
        result.dateKey
      );

      await onRefresh();
    } catch (err) {
      setError(err.message || "Unable to reset daily progress.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-w-64 space-y-2">

      {editing ? (
        <>
          <div className="grid grid-cols-3 gap-2">
            <label className="text-xs font-bold text-slate-500">
              Matching
              <input
                type="number"
                min="0"
                max="5"
                step="1"
                value={matching}
                onChange={(event) => setMatching(event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm text-slate-900"
              />
            </label>

            <label className="text-xs font-bold text-slate-500">
              Gap
              <input
                type="number"
                min="0"
                max="5"
                step="1"
                value={gap}
                onChange={(event) => setGap(event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm text-slate-900"
              />
            </label>

            <label className="text-xs font-bold text-slate-500">
              Spelling
              <input
                type="number"
                min="0"
                max="5"
                step="1"
                value={spelling}
                onChange={(event) => setSpelling(event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm text-slate-900"
              />
            </label>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={saveScore}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-50"
            >
              <Save size={14} />
              Save
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => setEditing(false)}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700"
            >
              <X size={14} />
              Cancel
            </button>
          </div>
        </>
      ) : (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => setEditing(true)}
            className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
          >
            <Pencil size={14} />
            Edit
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={resetScore}
            className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
          >
            <RotateCcw size={14} />
            Zero Score
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={resetProgress}
            className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
          >
            <Trash2 size={14} />
            Delete Day
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="text-xs font-semibold text-rose-600">
          {error}
        </p>
      )}

      {busy && (
        <p className="text-xs font-semibold text-indigo-600">
          Saving...
        </p>
      )}
    </div>
  );
}
