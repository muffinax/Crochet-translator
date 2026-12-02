import {
    collection,
    doc,
    getDocs,
    query,
    where,
    addDoc,
    updateDoc,
    deleteDoc,
    serverTimestamp,
    Timestamp,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { db, storage } from "./firebase";

const patternsCol = () => collection(db, "patterns");
const patternDoc = (patternId) => doc(db, "patterns", patternId);

export const MAX_PATTERNS_PER_USER = 10;

export const fetchPatterns = async (userId) => {
    if (!userId) return [];
        const q = query(patternsCol(), where("userId", "==", userId));
        const snapshot = await getDocs(q);

    // Changing Firestore objects for js
    return snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
    }));
};

export const canAddMorePatterns = async (userId) => {
    const existing = await fetchPatterns(userId);
    return existing.length < MAX_PATTERNS_PER_USER;
};

export const addPattern = async (userId, { title, instructionText, file }) => {
    if (!userId) throw new Error("No userId — user have to be logged in.");

    const currentPatterns = await fetchPatterns(userId);
    if (currentPatterns.length >= MAX_PATTERNS_PER_USER) {
        throw new Error("Reached instruction limit");
    }

    const patternId = crypto.randomUUID();
    let imageUrl = "";
    let imagePath = "";

    // adding file to storage
    if (file) {
        imagePath = `user_patterns/${userId}/${patternId}/${file.name}`;
        const storageRef = ref(storage, imagePath);
        await uploadBytes(storageRef, file);
        imageUrl = await getDownloadURL(storageRef);
    }

    const docRef = await addDoc(patternsCol(), {
        userId,
        title,
        instructionText,
        imageUrl,
        imagePath,
        createdAt: serverTimestamp(),
    });

    return {
        id: docRef.id,
        userId,
        title,
        instructionText,
        imageUrl,
        imagePath,
        createdAt: Timestamp.now(),
    };
};

export const updatePattern = async (patternId, changes) => {
    await updateDoc(patternDoc(patternId), changes);
};

export const deletePattern = async (pattern) => {
    if (pattern.imagePath) {
        await deleteObject(ref(storage, pattern.imagePath));
    }
    await deleteDoc(patternDoc(pattern.id));
};

export const fetchUserPatternThumbnails = async (userId) => {
    if (!userId) return [];

    const patterns = await fetchPatterns(userId);

    return patterns.map((pattern) => ({
        id: pattern.id,
        title: pattern.title || "No title",
        thumbnailUrl: pattern.imageUrl || "",
        imagePath: pattern.imagePath || "",
    }));
};