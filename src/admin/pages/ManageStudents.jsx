
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  Search,
  RefreshCw,
  Mail,
  Trophy,
  CalendarCheck,
  CalendarX,
  ArrowLeft,
  UserRound,
  Clock,
  TrendingUp,
} from "lucide-react";

import {
  getStudentManagementData,
} from "../../services/studentManagementService";


import {
  StudentAccountActions,
  DailyScoreActions,
} from "../components/StudentScoreActions";

import {
  formatScheduleDate,
} from "../../utils/challengeDate";

function StatCard({ title, value, description, icon: Icon }) {
  return (
    <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
      <div className="mb-4 inline-flex rounded-2xl bg-indigo-50 p-3 text-indigo-700">
        <Icon size={25} />
      </div>

      <p className="text-sm font-bold text-slate-500">
        {title}
      </p>

      <p className="mt-2 text-3xl font-black text-indigo-950">
        {value}
      </p>

      <p className="mt-2 text-sm text-slate-500">
        {description}
      </p>
    </div>
  );
}

function ProgressBar({ value }) {
  return (
    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
      <div
        className="h-full rounded-full bg-indigo-600 transition-all"
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

function StudentDetails({ student, onBack, onRefresh }) {
  return (
    <div className="space-y-7">

      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 font-bold text-indigo-600 hover:text-indigo-800"
      >
        <ArrowLeft size={19} />
        Back to Students
      </button>

      <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
              <UserRound size={32} />
            </div>

            <div>
              <h2 className="text-2xl font-black text-indigo-950">
                {student.name}
              </h2>

              <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                <Mail size={16} />
                {student.email}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-indigo-50 px-5 py-3">
            <p className="text-xs font-bold uppercase tracking-wide text-indigo-500">
              Student ID
            </p>

            <p className="mt-1 max-w-56 truncate text-sm font-bold text-indigo-950">
              {student.uid}
            </p>
          </div>

        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Points"
          value={student.totalPoints}
          description="Points earned across completed challenges."
          icon={Trophy}
        />

        <StatCard
          title="Completed Days"
          value={student.completedDays}
          description="Daily challenges completed."
          icon={CalendarCheck}
        />

        <StatCard
          title="Uncompleted Days"
          value={student.incompleteDays}
          description="Scheduled challenge days not completed."
          icon={CalendarX}
        />

        <StatCard
          title="Overall Progress"
          value={`${student.progressPercentage}%`}
          description="Completion of eligible scheduled challenges."
          icon={TrendingUp}
        />


        

      </div>
      <StudentAccountActions
  student={student}
  onRefresh={onRefresh}
/>

      <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-black text-indigo-950">
              Learning Progress
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Completed scheduled challenges since registration.
            </p>
          </div>

          <span className="text-2xl font-black text-indigo-700">
            {student.progressPercentage}%
          </span>
        </div>

        <ProgressBar value={student.progressPercentage} />

        <div className="mt-4 flex flex-wrap gap-5 text-sm font-semibold text-slate-500">
          <span>
            Completed: {student.completedDays}
          </span>

          <span>
            Scheduled: {student.scheduledDays}
          </span>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-5">
          <h3 className="text-xl font-black text-indigo-950">
            Daily Score History
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Individual results recorded for this student.
          </p>
        </div>

        {student.results.length === 0 ? (
          <div className="rounded-2xl bg-slate-50 p-8 text-center">
            <Trophy className="mx-auto mb-3 text-slate-300" size={34} />

            <p className="font-bold text-slate-600">
              No completed challenges yet.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                  <th className="px-4 py-4">Challenge Date</th>
                  <th className="px-4 py-4">Matching</th>
                  <th className="px-4 py-4">Fill the Gap</th>
                  <th className="px-4 py-4">Spell It</th>
                  <th className="px-4 py-4">Total</th>
                  <th className="px-4 py-4">Admin Actions</th>
                </tr>
              </thead>

              <tbody>
                {student.results.map((result) => (
                  <tr
                    key={result.id}
                    className="border-b border-slate-50 last:border-0"
                  >
                    <td className="px-4 py-4 font-bold text-slate-700">
                      {formatScheduleDate(result.dateKey)}
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      {result.gameScores.matching ?? 0}/5
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      {result.gameScores.gap ?? 0}/5
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      {result.gameScores.spelling ?? 0}/5
                    </td>

                    <td className="px-4 py-4">
                      <span className="rounded-full bg-indigo-50 px-3 py-1.5 font-black text-indigo-700">
                        {result.score}/15
                      </span>
                    </td>

                    <td className="px-4 py-4">
                    <DailyScoreActions
                        studentUid={student.uid}
                        result={result}
                        onRefresh={onRefresh}
                    />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-5">
          <h3 className="text-xl font-black text-indigo-950">
            Uncompleted Scheduled Challenges
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Past scheduled challenge days without a completed result.
          </p>
        </div>

        {student.incompleteDates.length === 0 ? (
          <p className="rounded-2xl bg-emerald-50 p-5 font-semibold text-emerald-700">
            There are no uncompleted scheduled challenges for this student.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {student.incompleteDates.map((date) => (
              <div
                key={date}
                className="flex items-center gap-3 rounded-2xl bg-amber-50 p-4"
              >
                <Clock className="shrink-0 text-amber-600" size={20} />

                <span className="font-bold text-amber-900">
                  {formatScheduleDate(date)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}

export default function ManageStudents() {
  const [data, setData] = useState({
    students: [],
    totalStudents: 0,
    totalPoints: 0,
    totalCompletedDays: 0,
  });

  const [search, setSearch] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadStudents = useCallback(async (refresh = false) => {
    if (refresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const result = await getStudentManagementData();
      setData(result);
    } catch (err) {
      console.error("Student management loading failed:", err);
      setError(
        err.message || "Unable to load registered students."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    // Initial data fetch is intentionally triggered when this page mounts.\n    // eslint-disable-next-line react-hooks/set-state-in-effect\n    
    loadStudents();
  }, [loadStudents]);

  const filteredStudents = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return data.students;

    return data.students.filter((student) =>
      student.name.toLowerCase().includes(term) ||
      student.email.toLowerCase().includes(term)
    );
  }, [data.students, search]);

  const selectedStudent = data.students.find(
    (student) => student.uid === selectedStudentId
  );

  if (selectedStudent) {
    return (
      <StudentDetails
  student={selectedStudent}
  onBack={() => setSelectedStudentId(null)}
  onRefresh={() => loadStudents(true)}
/>
    );
  }

  return (
    <div className="space-y-8">

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="mb-2 text-sm font-bold uppercase tracking-widest text-indigo-500">
            Student Administration
          </p>

          <h2 className="text-3xl font-black text-indigo-950">
            Manage Students
          </h2>

          <p className="mt-2 text-slate-500">
            View student accounts, scores and learning progress.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadStudents(true)}
          disabled={loading || refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white transition hover:bg-indigo-700 disabled:opacity-50"
        >
          <RefreshCw
            size={18}
            className={refreshing ? "animate-spin" : ""}
          />

          {refreshing ? "Refreshing..." : "Refresh Students"}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 p-5 font-semibold text-rose-700"
        >
          {error}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

        <StatCard
          title="Registered Students"
          value={data.totalStudents}
          description="Email accounts with student profiles."
          icon={Users}
        />

        <StatCard
          title="Points Earned"
          value={data.totalPoints}
          description="Combined points across all students."
          icon={Trophy}
        />

        <StatCard
          title="Completed Challenges"
          value={data.totalCompletedDays}
          description="Total completed daily challenges."
          icon={CalendarCheck}
        />

      </div>

      <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-xl font-black text-indigo-950">
              Registered Student Accounts
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Select a student to view their detailed progress.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 sm:w-80">
            <Search size={19} className="shrink-0 text-slate-400" />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name or email..."
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center">
            <RefreshCw
              size={30}
              className="mx-auto mb-4 animate-spin text-indigo-600"
            />

            <p className="font-bold text-slate-600">
              Loading registered students...
            </p>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="rounded-2xl bg-slate-50 px-5 py-12 text-center">
            <Users
              size={36}
              className="mx-auto mb-3 text-slate-300"
            />

            <p className="font-bold text-slate-700">
              {search
                ? "No students match your search."
                : "No registered students found."}
            </p>

            <p className="mt-2 text-sm text-slate-500">
              Student accounts will appear here after registration.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                  <th className="px-4 py-4">Student</th>
                  <th className="px-4 py-4">Total Points</th>
                  <th className="px-4 py-4">Completed Days</th>
                  <th className="px-4 py-4">Progress</th>
                  <th className="px-4 py-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredStudents.map((student) => (
                  <tr
                    key={student.uid}
                    className="border-b border-slate-50 transition hover:bg-indigo-50/40 last:border-0"
                  >
                    <td className="px-4 py-5">
                      <p className="font-bold text-indigo-950">
                        {student.name}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        {student.email}
                      </p>
                    </td>

                    <td className="px-4 py-5">
                      <span className="font-black text-indigo-700">
                        {student.totalPoints}
                      </span>
                    </td>

                    <td className="px-4 py-5 font-semibold text-slate-600">
                      {student.completedDays}
                    </td>

                    <td className="px-4 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-24">
                          <ProgressBar value={student.progressPercentage} />
                        </div>

                        <span className="text-sm font-bold text-slate-600">
                          {student.progressPercentage}%
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-5">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedStudentId(student.uid)
                        }
                        className="rounded-xl bg-indigo-50 px-4 py-2.5 text-sm font-bold text-indigo-700 transition hover:bg-indigo-100"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  );
}
