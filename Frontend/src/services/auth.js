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

async function ensureUserProfile(user, name = "") {
  const userRef = doc(db, "users", user.uid);
  const snap = await getDoc(userRef);

  if (!snap.exists()) {
    const [userName = "", ...rest] = (user.displayName || "").split(" ");
    await setDoc(userRef, {
      email: user.email ?? "",
      name: name || userName,
      admin: false,
      blocked: false,
      createdAt: serverTimestamp(),
    });
  } else {
    await setDoc(
      userRef,
      { email: user.email ?? snap.data().email ?? "" },
      { merge: true }
    );
  }
}

export const loginWithEmailPass = async (email, password) => {
    const result = await signInWithEmailAndPassword(auth, email, password);
    await ensureUserProfile(result.user);
    return result.user;
};

export const loginWithGoogle = async () => {
    const result = await signInWithPopup(auth, googleProvider);
    await ensureUserProfile(result.user);
    return result.user;
};

export const registerWithEmailPass = async (email, password) => {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    await ensureUserProfile(result.user);
    return result.user;
};

export const logout = () => signOut(auth);