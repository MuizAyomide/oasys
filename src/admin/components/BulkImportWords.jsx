
import { useState } from "react";
import Papa from "papaparse";
import {
  AlertCircle,
  FileSpreadsheet,
  Upload,
  X,
} from "lucide-react";

import {
  bulkImportWords,
} from "../../services/adminWordService";

const requiredColumns = [
  "word",
  "meaning",
  "example",
  "gapSentence",
];

export default function BulkImportWords({
  onComplete,
  onClose,
}) {
  const [fileName, setFileName] = useState("");
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [importing, setImporting] = useState(false);

  function handleFile(event) {
    const file = event.target.files?.[0];

    setRows([]);
    setError("");
    setFileName(file?.name || "");

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setError("Please choose a CSV file.");
      return;
    }

    Papa.parse(file, {
      header: true,
      skipEmptyLines: "greedy",
      transformHeader: (header) => header.trim(),

      complete: ({ data, errors, meta }) => {
        if (errors.length) {
          setError(
            `CSV parsing error: ${errors[0].message}`
          );
          return;
        }

        const missing = requiredColumns.filter(
          (column) => !meta.fields?.includes(column)
        );

        if (missing.length) {
          setError(
            `Missing columns: ${missing.join(", ")}`
          );
          return;
        }

        if (data.length === 0 || data.length > 300) {
          setError(
            "The CSV must contain between 1 and 300 words."
          );
          return;
        }

        setRows(data);
      },

      error: (err) => {
        setError(err.message || "Unable to read CSV.");
      },
    });
  }

  async function handleImport() {
    if (!rows.length || importing) return;

    setImporting(true);
    setError("");

    try {
      const result = await bulkImportWords(rows);

      await onComplete(result);
    } catch (err) {
      setError(err.message || "Import failed.");
    } finally {
      setImporting(false);
    }
  }

  return (
    <section className="rounded-3xl border border-indigo-100 bg-white p-6 shadow-lg shadow-indigo-100/50 sm:p-8">
      <div className="mb-6 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black text-indigo-950">
            Bulk Import Words
          </h2>

          <p className="mt-2 text-slate-600">
            Upload up to 300 vocabulary words from a CSV file.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          disabled={importing}
          aria-label="Close bulk import"
          className="rounded-xl bg-slate-100 p-3 text-slate-600"
        >
          <X size={20} />
        </button>
      </div>

      <label className="flex cursor-pointer flex-col items-center gap-4 rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50 p-9 text-center">
        <FileSpreadsheet
          size={42}
          className="text-indigo-600"
        />

        <span className="font-black text-indigo-950">
          Choose Your Vocabulary CSV
        </span>

        <span className="text-sm text-slate-500">
          {fileName || "Maximum 300 words per import"}
        </span>

        <input
          type="file"
          accept=".csv,text/csv"
          onChange={handleFile}
          disabled={importing}
          className="w-full max-w-xs text-sm"
        />
      </label>

      {rows.length > 0 && (
        <div className="mt-5 rounded-xl bg-emerald-50 p-4 text-emerald-800">
          <strong>{rows.length} rows loaded.</strong>
          <p className="mt-1 text-sm">
            Review the preview below before importing.
          </p>
        </div>
      )}

      {rows.length > 0 && (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[500px] text-left text-sm">
            <thead className="bg-slate-100">
              <tr>
                <th className="p-3">Word</th>
                <th className="p-3">Meaning</th>
                <th className="p-3">Synonyms</th>
                <th className="p-3">Difficulty</th>
              </tr>
            </thead>

            <tbody>
              {rows.slice(0, 10).map((row, index) => (
                <tr key={index} className="border-b">
                  <td className="p-3 font-bold">{row.word}</td>
                  <td className="p-3">{row.meaning}</td>
                  <td className="p-3">{row.synonyms || "—"}</td>
                  <td className="p-3">
                    {row.difficulty || "easy"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {rows.length > 10 && (
            <p className="mt-2 text-sm text-slate-500">
              Showing the first 10 of {rows.length} rows.
            </p>
          )}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-3 rounded-xl bg-rose-50 p-4 text-sm text-rose-700"
        >
          <AlertCircle size={20} className="shrink-0" />
          <p className="whitespace-pre-line">{error}</p>
        </div>
      )}

      <button
        type="button"
        onClick={handleImport}
        disabled={!rows.length || importing}
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-indigo-600 px-7 py-4 font-extrabold text-white hover:bg-indigo-700 disabled:opacity-40"
      >
        <Upload size={20} />
        {importing
          ? "Importing..."
          : `Import ${rows.length} Words`}
      </button>
    </section>
  );
}
