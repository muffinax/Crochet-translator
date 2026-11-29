"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  fetchPatterns,
  addPattern,
  updatePattern,
  deletePattern,
  MAX_PATTERNS_PER_USER,
} from "../services/patterns";
import { useUserProfile } from "./UserProfileContext";

const PatternsContext = createContext(null);
export default PatternsContext;

export const PatternsProvider = ({ children }) => {
  const { user, isAdmin, loading: userLoading } = useUserProfile();
  const [patterns, setPatterns] = useState([]);
  const [loadingPatterns, setLoadingPatterns] = useState(false);

  const loadPatterns = useCallback(async () => {
    if (!user?.uid || isAdmin) {
      setPatterns([]);
      return;
    }

    setLoadingPatterns(true);
    try {
      const data = await fetchPatterns(user.uid);
      setPatterns(data);
    } catch (err) {
      if (err?.code !== "permission-denied") {
        console.error("Failed to load patterns:", err);
      }
      setPatterns([]);
    } finally {
      setLoadingPatterns(false);
    }
  }, [user?.uid, isAdmin]);

  useEffect(() => {
    if (userLoading) return;
    loadPatterns();
  }, [userLoading, loadPatterns]);

  const addNewPattern = async ({ title, instructionText, file }) => {
    if (!user?.uid) {
      throw new Error("You have to be logged in to save pattern");
    }
    const created = await addPattern(user.uid, { title, instructionText, file });
    setPatterns((prev) => [...prev, created]);
    return created;
  };

  const editPattern = async (patternId, changes) => {
    await updatePattern(patternId, changes);
    setPatterns((prev) =>
      prev.map((item) => (item.id === patternId ? { ...item, ...changes } : item))
    );
  };

  const removePattern = async (pattern) => {
    await deletePattern(pattern);
    setPatterns((prev) => prev.filter((item) => item.id !== pattern.id));
  };

  const remainingSlots = Math.max(0, MAX_PATTERNS_PER_USER - patterns.length);
  const canAddPattern = remainingSlots > 0;

  return (
    <PatternsContext.Provider
      value={{
        patterns,
        loadingPatterns,
        canAddPattern,
        remainingSlots,
        maxPatterns: MAX_PATTERNS_PER_USER,
        refreshPatterns: loadPatterns,
        addNewPattern,
        editPattern,
        removePattern,
      }}
    >
      {children}
    </PatternsContext.Provider>
  );
};

export const usePatterns = () => {
  const ctx = useContext(PatternsContext);
  if (!ctx) {
    throw new Error("usePatterns have to be inside PatternsProvider.");
  }
  return ctx;
};