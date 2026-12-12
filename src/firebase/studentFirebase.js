
// import { initializeApp, getApps } from "firebase/app";
// import {
//   getAuth,
//   signInAnonymously,
//   browserLocalPersistence,
//   setPersistence,
//   authStateReady,
// } from "firebase/auth";
// import { getFirestore } from "firebase/firestore";

// import { firebaseConfig } from "./config";

// const existing = getApps().find(
//   (app) => app.name === "oasys-student"
// );

// const studentApp =
//   existing || initializeApp(firebaseConfig, "oasys-student");

// export const studentAuth = getAuth(studentApp);
// export const studentDb = getFirestore(studentApp);

// let signInPromise = null;

// export async function ensureStudent() {
//   if (!signInPromise) {
//     signInPromise = (async () => {
//       await setPersistence(studentAuth, browserLocalPersistence);
//       await authStateReady(studentAuth);

//       if (studentAuth.currentUser?.isAnonymous) {
//         return studentAuth.currentUser;
//       }

//       if (studentAuth.currentUser) {
//         throw new Error(
//           "This student session is not anonymous."
//         );
//       }

//       const credential = await signInAnonymously(studentAuth);
//       return credential.user;
//     })().catch((error) => {
//       signInPromise = null;
//       throw error;
//     });
//   }

//   return signInPromise;
// }


// import { initializeApp, getApps } from "firebase/app";
// import {
//   getAuth,
//   signInAnonymously,
//   browserLocalPersistence,
//   setPersistence,
// } from "firebase/auth";
// import { getFirestore } from "firebase/firestore";

// import { firebaseConfig } from "./config";

// const existing = getApps().find(
//   (app) => app.name === "oasys-student"
// );

// const studentApp =
//   existing || initializeApp(firebaseConfig, "oasys-student");

// export const studentAuth = getAuth(studentApp);
// export const studentDb = getFirestore(studentApp);

// let signInPromise = null;

// export async function ensureStudent() {
//   if (!signInPromise) {
//     signInPromise = (async () => {
//       await setPersistence(studentAuth, browserLocalPersistence);
//       await studentAuth.authStateReady();

//       if (studentAuth.currentUser?.isAnonymous) {
//         return studentAuth.currentUser;
//       }

//       if (studentAuth.currentUser) {
//         throw new Error(
//           "This student session is not anonymous."
//         );
//       }

//       const credential = await signInAnonymously(studentAuth);
//       return credential.user;
//     })().catch((error) => {
//       signInPromise = null;
//       throw error;
//     });
//   }

//   return signInPromise;
// }


import { initializeApp, getApps } from "firebase/app";
import {
  getAuth,
  browserLocalPersistence,
  setPersistence,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";

import { firebaseConfig } from "./config";

const existing = getApps().find(
  (app) => app.name === "oasys-student"
);

const studentApp =
  existing || initializeApp(firebaseConfig, "oasys-student");

export const studentAuth = getAuth(studentApp);
export const studentDb = getFirestore(studentApp);

let persistencePromise = null;

export async function prepareStudentAuth() {
  if (!persistencePromise) {
    persistencePromise = (async () => {
      await setPersistence(
        studentAuth,
        browserLocalPersistence
      );

      await studentAuth.authStateReady();
    })().catch((error) => {
      persistencePromise = null;
      throw error;
    });
  }

  await persistencePromise;
}

export async function ensureStudent() {
  await prepareStudentAuth();

  const user = studentAuth.currentUser;

  if (!user || user.isAnonymous) {
    throw new Error(
      "Please log in with your email before continuing."
    );
  }

  return user;
}
