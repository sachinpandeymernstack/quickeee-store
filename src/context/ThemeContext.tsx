import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { STORE_THEMES, type StoreTheme } from "@/data/themes";

const THEME_STORAGE_KEY = "quickeee_theme_v1";

type SweepDirection = "top-to-bottom" | "bottom-to-top";

interface ThemeContextValue {
  activeTheme: StoreTheme;
  themes: StoreTheme[];
  setTheme: (themeId: string) => void;
  sweepDirection: SweepDirection;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getInitialThemeId(): string {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved && STORE_THEMES.some((t) => t.id === saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return STORE_THEMES[0].id;
}

function applyThemeVars(theme: StoreTheme) {
  const root = document.documentElement;
  for (const [key, value] of Object.entries(theme.vars)) {
    root.style.setProperty(key, value);
  }
  root.classList.toggle("dark", theme.isDark);
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeId, setThemeId] = useState<string>(getInitialThemeId);
  const [sweepState, setSweepState] = useState<{
    key: number;
    color: string;
    name: string;
    direction: SweepDirection;
  } | null>(null);

  const activeTheme = STORE_THEMES.find((t) => t.id === themeId) ?? STORE_THEMES[0];

  useEffect(() => {
    applyThemeVars(activeTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, activeTheme.id);
    } catch {
      // Ignore storage quota errors
    }
  }, [activeTheme]);

  const setTheme = useCallback(
    (nextId: string) => {
      if (nextId === themeId) return;
      const currentIdx = STORE_THEMES.findIndex((t) => t.id === themeId);
      const nextIdx = STORE_THEMES.findIndex((t) => t.id === nextId);
      const nextTheme = STORE_THEMES[nextIdx];
      if (!nextTheme) return;

      // Forward selection sweeps top-to-bottom; backward selection sweeps bottom-to-top
      const direction: SweepDirection =
        nextIdx > currentIdx ? "top-to-bottom" : "bottom-to-top";

      const sweepKey = Date.now();
      setSweepState({
        key: sweepKey,
        color: nextTheme.vars["--theme-primary"],
        name: nextTheme.name,
        direction,
      });

      // Swap theme variables at the peak of the curtain sweep (~460ms)
      setTimeout(() => {
        setThemeId(nextId);
      }, 460);

      // Clear overlay after the full 1.05s sweep completes
      setTimeout(() => {
        setSweepState((prev) => (prev?.key === sweepKey ? null : prev));
      }, 1100);
    },
    [themeId]
  );

  return (
    <ThemeContext.Provider
      value={{
        activeTheme,
        themes: STORE_THEMES,
        setTheme,
        sweepDirection: sweepState?.direction ?? "top-to-bottom",
      }}
    >
      {children}

      {/* Slow, Tactile Top-to-Bottom / Bottom-to-Top Theme Sweep Curtain */}
      <AnimatePresence>
        {sweepState && (
          <motion.div
            key={sweepState.key}
            aria-hidden="true"
            initial={{ scaleY: 0, opacity: 0.15 }}
            animate={{
              scaleY: [0, 1, 1, 0],
              opacity: [0.18, 0.42, 0.42, 0],
            }}
            transition={{
              duration: 1.05,
              ease: [0.22, 1, 0.36, 1],
              times: [0, 0.42, 0.58, 1],
            }}
            style={{
              backgroundColor: sweepState.color,
              transformOrigin:
                sweepState.direction === "top-to-bottom" ? "top center" : "bottom center",
            }}
            className="pointer-events-none fixed inset-0 z-[100] backdrop-blur-[2px]"
          />
        )}
      </AnimatePresence>

      {/* Centered Theme Transition Pill */}
      <AnimatePresence>
        {sweepState && (
          <motion.div
            key={`pill-${sweepState.key}`}
            aria-hidden="true"
            initial={{ opacity: 0, y: sweepState.direction === "top-to-bottom" ? -16 : 16, scale: 0.92 }}
            animate={{ opacity: [0, 1, 1, 0], y: 0, scale: 1 }}
            transition={{ duration: 0.95, times: [0, 0.25, 0.72, 1], ease: "easeOut" }}
            className="pointer-events-none fixed left-1/2 top-1/2 z-[101] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-foreground/90 px-5 py-2.5 text-xs font-bold tracking-wide text-white shadow-2xl backdrop-blur-md"
          >
            {sweepState.name}
          </motion.div>
        )}
      </AnimatePresence>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used inside <ThemeProvider>");
  }
  return ctx;
}
