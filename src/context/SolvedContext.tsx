import React, { createContext, useContext } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";

interface SolvedContextType {
  solved: string[];
  toggleSolved: (id: string) => void;
  isSolved: (id: string) => boolean;
}

const SolvedContext = createContext<SolvedContextType | null>(null);

export function SolvedProvider({ children }: { children: React.ReactNode }) {
  const [solved, setSolved] = useLocalStorage<string[]>("solved_problems", []);

  const toggleSolved = (id: string) => {
    setSolved((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const isSolved = (id: string) => solved.includes(id);

  return (
    <SolvedContext.Provider value={{ solved, toggleSolved, isSolved }}>
      {children}
    </SolvedContext.Provider>
  );
}

export function useSolved() {
  const ctx = useContext(SolvedContext);
  if (!ctx) throw new Error("useSolved must be used inside SolvedProvider");
  return ctx;
}
