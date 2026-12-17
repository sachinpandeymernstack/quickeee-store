import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Moon, Palette, Sun } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useTheme } from "@/context/ThemeContext";

export function ThemeSwitcher() {
  const { activeTheme, themes, setTheme } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <>
      <motion.button
        type="button"
        whileTap={{ scale: 0.92 }}
        onClick={() => setOpen(true)}
        aria-label={`Change color theme (current: ${activeTheme.name})`}
        title="Change Theme"
        className="relative inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:border-primary/50 hover:bg-secondary/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
      >
        <Palette className="size-4 text-primary" />
        <span
          className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-card"
          style={{ backgroundColor: activeTheme.vars["--theme-primary"] }}
        />
      </motion.button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Palette className="size-5 text-primary" />
              Choose Store Theme
            </DialogTitle>
          </DialogHeader>

          <p className="text-xs text-muted-foreground">
            Switch palettes anytime. Your preference is saved automatically.
          </p>

          <div className="mt-1 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {themes.map((theme) => {
              const isSelected = theme.id === activeTheme.id;
              return (
                <motion.button
                  key={theme.id}
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    setTheme(theme.id);
                    setOpen(false);
                  }}
                  className={`flex flex-col gap-2.5 rounded-xl border p-3.5 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    isSelected
                      ? "border-primary bg-accent shadow-xs"
                      : "border-border bg-card hover:border-foreground/25 hover:bg-secondary/50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {theme.swatches.map((hex, i) => (
                        <span
                          key={i}
                          className="size-4 rounded-full border border-black/15 shadow-2xs"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>

                    {isSelected ? (
                      <span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Check className="size-3" />
                      </span>
                    ) : theme.isDark ? (
                      <Moon className="size-3.5 text-muted-foreground" />
                    ) : (
                      <Sun className="size-3.5 text-muted-foreground" />
                    )}
                  </div>

                  <div>
                    <p className="font-display text-sm font-bold text-foreground">
                      {theme.name}
                    </p>
                    <p className="text-[11px] text-muted-foreground">{theme.tagline}</p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
