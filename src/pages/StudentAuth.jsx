
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { BookOpen, Lock, Mail, User, ArrowLeft } from "lucide-react";

import { useStudentAuth } from "../context/StudentAuthContext";

export default function StudentAuth({ mode = "login" }) {
  const isRegister = mode === "register";

  const navigate = useNavigate();
  const location = useLocation();

  const {
    studentUser,
    login,
    register,
    resetPassword,
  } = useStudentAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const destination =
    location.state?.from?.pathname || "/calendar";

  useEffect(() => {
    if (studentUser) {
      navigate("/calendar", { replace: true });
    }
  }, [studentUser, navigate]);

  function getErrorMessage(error) {
    switch (error.code) {
      case "auth/email-already-in-use":
        return "This email already has an account. Please log in.";

      case "auth/invalid-email":
        return "Please enter a valid email address.";

      case "auth/weak-password":
        return "Your password must contain at least 6 characters.";

      case "auth/invalid-credential":
        return "Your email or password is incorrect.";

      case "auth/too-many-requests":
        return "Too many attempts. Please try again later.";

      default:
        return error.message || "Something went wrong.";
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    if (isRegister && !name.trim()) {
      setError("Please enter your name.");
      return;
    }

    if (password.length < 6) {
      setError("Your password must contain at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      if (isRegister) {
        await register(name, email, password);
      } else {
        await login(email, password);
      }

      navigate(destination, { replace: true });
    } catch (error) {
      console.error("Student authentication error:", error);
      setError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  async function handlePasswordReset() {
    setError("");
    setMessage("");

    if (!email.trim()) {
      setError("Enter your email address first.");
      return;
    }

    try {
      await resetPassword(email);
      setMessage(
        "Password reset instructions have been sent to your email."
      );
    } catch (error) {
      setError(getErrorMessage(error));
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 px-5 py-12">

      <div className="w-full max-w-md rounded-[2rem] bg-white p-8 shadow-xl shadow-indigo-100 sm:p-10">

        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 font-bold text-indigo-600"
        >
          <ArrowLeft size={18} />
          Back Home
        </Link>

        <div className="mb-7 text-center">

          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
            <BookOpen size={32} />
          </div>

          <h1 className="text-3xl font-black text-indigo-950">
            {isRegister ? "Create Your Account" : "Welcome Back"}
          </h1>

          <p className="mt-3 text-slate-500">
            {isRegister
              ? "Join MY WORDS AND NUMBERS and begin your daily word adventure."
              : "Log in to continue your vocabulary adventure."}
          </p>

        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {isRegister && (
            <div>
              <label className="mb-2 block font-bold text-slate-700">
                Student Name
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4">
                <User size={19} className="text-slate-400" />

                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter your name"
                  autoComplete="name"
                  required
                  className="w-full py-4 outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="mb-2 block font-bold text-slate-700">
              Email Address
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4">
              <Mail size={19} className="text-slate-400" />

              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email"
                autoComplete="email"
                required
                className="w-full py-4 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block font-bold text-slate-700">
              Password
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4">
              <Lock size={19} className="text-slate-400" />

              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                autoComplete={
                  isRegister ? "new-password" : "current-password"
                }
                required
                className="w-full py-4 outline-none"
              />
            </div>
          </div>

          {!isRegister && (
            <div className="text-right">
              <button
                type="button"
                onClick={handlePasswordReset}
                className="text-sm font-bold text-indigo-600 hover:underline"
              >
                Forgot password?
              </button>
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-600"
            >
              {error}
            </p>
          )}

          {message && (
            <p
              role="status"
              className="rounded-xl bg-green-50 p-3 text-sm font-semibold text-green-700"
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-indigo-600 py-4 font-black text-white transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading
              ? "Please wait..."
              : isRegister
                ? "Create Account"
                : "Log In"}
          </button>

        </form>

        <div className="mt-7 text-center text-sm text-slate-600">

          {isRegister ? (
            <>
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-black text-indigo-600 hover:underline"
              >
                Log in
              </Link>
            </>
          ) : (
            <>
              New to My Words And Numbers?{" "}
              <Link
                to="/register"
                className="font-black text-indigo-600 hover:underline"
              >
                Create an account
              </Link>
            </>
          )}

        </div>

      </div>
    </main>
  );
}
