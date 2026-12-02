import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./firebase";

const googleProvider = new GoogleAuthProvider();

export class AccountBlockedError extends Error {
  constructor() {
    super("Your account is blocked.");
    this.name = "AccountBlockedError";
    this.code = "account-blocked";
  }
}

let loginInProgress = false;
export const isLoginInProgress = () => loginInProgress;

async function ensureUserProfile(user, name = "") {
  const userRef = doc(db, "users", user.uid);
  const snap = await getDoc(userRef);

  if (!snap.exists()) {
    const [userName = ""] = (user.displayName || "").split(" ");
    const data = {
      email: user.email ?? "",
      name: name || userName,
      admin: false,
      blocked: false,
    };
    await setDoc(userRef, { ...data, createdAt: serverTimestamp() });
    return data;
  }

  const data = snap.data();
  if (data.blocked === true) return data;

  await setDoc(
    userRef,
    { email: user.email ?? data.email ?? "" },
    { merge: true }
  );
  return data;
}

async function runLogin(signInFn) {
  loginInProgress = true;
  try {
    const result = await signInFn();
    const profile = await ensureUserProfile(result.user);

    if (profile.blocked === true) {
      await signOut(auth);
      throw new AccountBlockedError();
    }
    return result.user;
  } finally {
    loginInProgress = false;
  }
}

export const loginWithEmailPass = (email, password) =>
  runLogin(() => signInWithEmailAndPassword(auth, email, password));

export const loginWithGoogle = () =>
  runLogin(() => signInWithPopup(auth, googleProvider));

export const registerWithEmailPass = async (email, password, name) => {
  const result = await createUserWithEmailAndPassword(auth, email, password);
  await ensureUserProfile(result.user, name);
  return result.user;
};

export const logout = () => signOut(auth);