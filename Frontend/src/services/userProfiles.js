import {
  collection,
  doc,
  getDocs,
  updateDoc,
  deleteDoc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";

const usersCol = () => collection(db, "users");
const userDoc = (userId) => doc(db, "users", userId);

// Users List
export const fetchAllUsers = async () => {
  const snapshot = await getDocs(usersCol());
  return snapshot.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  }));
};

// User profile
export const fetchUserProfile = async (userId) => {
  if (!userId) return null;
  const snap = await getDoc(userDoc(userId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};

// Adding new user
export const addUser = async (userId, { email, name }) => {
  if (!userId) {
    throw new Error("Missing userId.");
  }

  const trimmedName = (name ?? "").trim();
  if (!trimmedName) {
    throw new Error("User name is required.");
  }

  await setDoc(doc(db, "users", userId), {
    email: email ?? "",
    name: trimmedName,
    admin: false,
    blocked: false,
    createdAt: serverTimestamp(),
  });
};

// changing roles
export const setAdminRole = async (userId, isAdmin) => {
  if (!userId) throw new Error("Brak userId.");
  await updateDoc(userDoc(userId), {
    admin: Boolean(isAdmin),
  });
};

// unblocking and blocking
export const setUserBlocked = async (userId, isBlocked) => {
  if (!userId) throw new Error("Brak userId.");
  await updateDoc(userDoc(userId), {
    blocked: Boolean(isBlocked),
  });
};

export const deleteUserProfile = async (userId) => {
  if (!userId) throw new Error("Brak userId.");
  await deleteDoc(userDoc(userId));
};