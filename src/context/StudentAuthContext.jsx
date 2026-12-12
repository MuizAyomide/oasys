
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
} from "firebase/auth";

import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";

import {
  studentAuth,
  studentDb,
  prepareStudentAuth,
} from "../firebase/studentFirebase";

const StudentAuthContext = createContext(null);

async function ensureStudentProfile(user) {
  const profileRef = doc(
    studentDb,
    "users",
    user.uid
  );

  const profileSnapshot = await getDoc(profileRef);

  if (!profileSnapshot.exists()) {
    await setDoc(profileRef, {
      uid: user.uid,
      displayName: user.displayName || "",
      email: user.email || "",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
}

export function StudentAuthProvider({ children }) {
  const [studentUser, setStudentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    let active = true;

    async function initializeAuth() {
      try {
        await prepareStudentAuth();

        const unsubscribe = onAuthStateChanged(
          studentAuth,
          async (user) => {
            if (!active) return;

            setLoading(true);
            setAuthError("");

            if (!user) {
              setStudentUser(null);
              setLoading(false);
              return;
            }

            // Old anonymous accounts are not used
            // by the new email registration system.
            if (user.isAnonymous) {
              await signOut(studentAuth);

              if (active) {
                setStudentUser(null);
                setLoading(false);
              }

              return;
            }

            try {
              await ensureStudentProfile(user);

              if (active) {
                setStudentUser(user);
              }
            } catch (error) {
              console.error(
                "Student profile error:",
                error
              );

              if (active) {
                setStudentUser(user);
                setAuthError(
                  "Unable to load your student profile."
                );
              }
            } finally {
              if (active) {
                setLoading(false);
              }
            }
          }
        );

        if (!active) unsubscribe();

        return unsubscribe;
      } catch (error) {
        console.error(
          "Student authentication initialization failed:",
          error
        );

        if (active) {
          setAuthError(
            "Unable to initialize student authentication."
          );
          setLoading(false);
        }
      }
    }

    let unsubscribe;

    initializeAuth().then((cleanup) => {
      unsubscribe = cleanup;
    });

    return () => {
      active = false;
      if (unsubscribe) unsubscribe();
    };
  }, []);

  async function register(name, email, password) {
    const credentials =
      await createUserWithEmailAndPassword(
        studentAuth,
        email.trim().toLowerCase(),
        password
      );

    await updateProfile(credentials.user, {
      displayName: name.trim(),
    });

    await setDoc(
      doc(studentDb, "users", credentials.user.uid),
      {
        uid: credentials.user.uid,
        displayName: name.trim(),
        email: credentials.user.email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }
    );

    setStudentUser(credentials.user);

    return credentials.user;
  }

  async function login(email, password) {
    const credentials =
      await signInWithEmailAndPassword(
        studentAuth,
        email.trim().toLowerCase(),
        password
      );

    await ensureStudentProfile(credentials.user);

    setStudentUser(credentials.user);

    return credentials.user;
  }

  async function resetPassword(email) {
    await sendPasswordResetEmail(
      studentAuth,
      email.trim().toLowerCase()
    );
  }

  async function logout() {
    await signOut(studentAuth);
    setStudentUser(null);
  }

  return (
    <StudentAuthContext.Provider
      value={{
        studentUser,
        loading,
        authError,
        register,
        login,
        logout,
        resetPassword,
      }}
    >
      {children}
    </StudentAuthContext.Provider>
  );
}

 
// Context hook is exported alongside its provider by design.
// eslint-disable-next-line react-refresh/only-export-components
export function useStudentAuth() {
  const context = useContext(StudentAuthContext);

  if (!context) {
    throw new Error(
      "useStudentAuth must be used inside StudentAuthProvider"
    );
  }

  return context;
}
