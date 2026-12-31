
import { Link, useNavigate } from "react-router-dom";
import { CalendarDays, Sparkles, LogOut } from "lucide-react";

import { useStudentAuth } from "../../context/StudentAuthContext";

export default function Navbar() {
  const { studentUser, logout } = useStudentAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logout();
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Unable to log out:", error);
    }
  }

  return (
    <header className="relative z-20 w-full">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 md:px-10">

        <Link to="/" className="flex items-center gap-3">
          <div className="rounded-2xl bg-indigo-600 p-3 text-white shadow-md">
            <p className="font-bold">WN</p>
          </div>

          <div>
            <span className="block text-2xl font-black tracking-tight text-indigo-950">
              MY WORDS AND NUMBERS
            </span>

            <span className="block text-xs font-bold tracking-widest text-indigo-500">
              FIVE WORDS CHALLENGE
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-3">

          <span className="hidden items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-indigo-700 shadow-sm md:flex">
            <Sparkles size={17} />
            Little steps. Lasting words.
          </span>

          {studentUser ? (
            <>
              <Link
                to="/calendar"
                className="flex items-center gap-2 rounded-full bg-indigo-600 px-5 py-3 font-bold text-white shadow-md hover:bg-indigo-700"
              >
                <CalendarDays size={18} />
                My Calendar
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-full border border-indigo-200 px-4 py-3 font-bold text-indigo-700 hover:bg-indigo-50"
              >
                <LogOut size={18} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full border border-indigo-200 px-4 py-3 font-bold text-indigo-700 hover:bg-indigo-50"
              >
                Log In
              </Link>

              <Link
                to="/register"
                className="rounded-full bg-indigo-600 px-5 py-3 font-bold text-white shadow-md hover:bg-indigo-700"
              >
                Sign In
              </Link>
            </>
          )}

        </div>
      </nav>
    </header>
  );
}
