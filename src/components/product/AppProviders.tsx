"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { MotionConfig } from "motion/react";
import { ToastProvider } from "@/components/material/ToastProvider";
import { CommandSearchModal } from "@/components/product/CommandSearchModal";

interface CommandSearchContextValue {
  openSearch: () => void;
  closeSearch: () => void;
}

const CommandSearchContext = createContext<CommandSearchContextValue>({
  openSearch: () => {},
  closeSearch: () => {},
});

export function useCommandSearch() {
  return useContext(CommandSearchContext);
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false);

  const openSearch = useCallback(() => setSearchOpen(true), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <CommandSearchContext.Provider value={{ openSearch, closeSearch }}>
          {children}
          <CommandSearchModal open={searchOpen} onClose={closeSearch} />
        </CommandSearchContext.Provider>
      </ToastProvider>
    </MotionConfig>
  );
}
