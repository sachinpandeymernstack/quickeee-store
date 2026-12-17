export interface StoreTheme {
  id: string;
  name: string;
  tagline: string;
  isDark: boolean;
  swatches: [string, string, string, string];
  vars: {
    "--theme-background": string;
    "--theme-foreground": string;
    "--theme-card": string;
    "--theme-card-foreground": string;
    "--theme-popover": string;
    "--theme-popover-foreground": string;
    "--theme-primary": string;
    "--theme-primary-foreground": string;
    "--theme-secondary": string;
    "--theme-secondary-foreground": string;
    "--theme-muted": string;
    "--theme-muted-foreground": string;
    "--theme-accent": string;
    "--theme-accent-foreground": string;
    "--theme-border": string;
    "--theme-input": string;
    "--theme-ring": string;
  };
}

export const STORE_THEMES: StoreTheme[] = [
  {
    id: "cranberry",
    name: "Cranberry Classic",
    tagline: "Crisp white & cranberry red",
    isDark: false,
    swatches: ["#E23744", "#2D2D2D", "#FFFFFF", "#F4F4F2"],
    vars: {
      "--theme-background": "#ffffff",
      "--theme-foreground": "#2d2d2d",
      "--theme-card": "#ffffff",
      "--theme-card-foreground": "#2d2d2d",
      "--theme-popover": "#ffffff",
      "--theme-popover-foreground": "#2d2d2d",
      "--theme-primary": "#e23744",
      "--theme-primary-foreground": "#ffffff",
      "--theme-secondary": "#f4f4f2",
      "--theme-secondary-foreground": "#2d2d2d",
      "--theme-muted": "#f4f4f2",
      "--theme-muted-foreground": "#6b6b6b",
      "--theme-accent": "#fdf2f3",
      "--theme-accent-foreground": "#e23744",
      "--theme-border": "#e6e6e3",
      "--theme-input": "#e6e6e3",
      "--theme-ring": "#e23744",
    },
  },
  {
    id: "amber-dark",
    name: "Midnight Amber",
    tagline: "Dark studio & warm tangerine",
    isDark: true,
    swatches: ["#FC8D32", "#0D0D0D", "#1A1A1A", "#999999"],
    vars: {
      "--theme-background": "#0d0d0d",
      "--theme-foreground": "#ffffff",
      "--theme-card": "#1a1a1a",
      "--theme-card-foreground": "#ffffff",
      "--theme-popover": "#1a1a1a",
      "--theme-popover-foreground": "#ffffff",
      "--theme-primary": "#fc8d32",
      "--theme-primary-foreground": "#0d0d0d",
      "--theme-secondary": "#242424",
      "--theme-secondary-foreground": "#ffffff",
      "--theme-muted": "#242424",
      "--theme-muted-foreground": "#999999",
      "--theme-accent": "#2c1e12",
      "--theme-accent-foreground": "#fc8d32",
      "--theme-border": "#2b2b2b",
      "--theme-input": "#2b2b2b",
      "--theme-ring": "#fc8d32",
    },
  },
  {
    id: "cobalt-amber",
    name: "Cobalt & Slate",
    tagline: "Ocean blue & deep navy ink",
    isDark: false,
    swatches: ["#1472B8", "#FF9F00", "#222E3D", "#F4F4F4"],
    vars: {
      "--theme-background": "#ffffff",
      "--theme-foreground": "#222e3d",
      "--theme-card": "#ffffff",
      "--theme-card-foreground": "#222e3d",
      "--theme-popover": "#ffffff",
      "--theme-popover-foreground": "#222e3d",
      "--theme-primary": "#1472b8",
      "--theme-primary-foreground": "#ffffff",
      "--theme-secondary": "#f4f4f4",
      "--theme-secondary-foreground": "#222e3d",
      "--theme-muted": "#f4f4f4",
      "--theme-muted-foreground": "#5c6b7a",
      "--theme-accent": "#eaf3fb",
      "--theme-accent-foreground": "#1472b8",
      "--theme-border": "#e2e7ed",
      "--theme-input": "#e2e7ed",
      "--theme-ring": "#1472b8",
    },
  },
  {
    id: "sunset-flame",
    name: "Sunset Flame",
    tagline: "Electric flame & slate",
    isDark: false,
    swatches: ["#F24E1E", "#FF8C2E", "#F72585", "#232B38"],
    vars: {
      "--theme-background": "#ffffff",
      "--theme-foreground": "#232b38",
      "--theme-card": "#ffffff",
      "--theme-card-foreground": "#232b38",
      "--theme-popover": "#ffffff",
      "--theme-popover-foreground": "#232b38",
      "--theme-primary": "#f24e1e",
      "--theme-primary-foreground": "#ffffff",
      "--theme-secondary": "#f7f5f4",
      "--theme-secondary-foreground": "#232b38",
      "--theme-muted": "#f7f5f4",
      "--theme-muted-foreground": "#646d7a",
      "--theme-accent": "#fff0eb",
      "--theme-accent-foreground": "#f24e1e",
      "--theme-border": "#ebe6e4",
      "--theme-input": "#ebe6e4",
      "--theme-ring": "#f24e1e",
    },
  },
  {
    id: "emerald-mint",
    name: "Emerald Mint",
    tagline: "Fresh emerald & clean ink",
    isDark: false,
    swatches: ["#059669", "#18181B", "#FFFFFF", "#ECFDF5"],
    vars: {
      "--theme-background": "#ffffff",
      "--theme-foreground": "#18181b",
      "--theme-card": "#ffffff",
      "--theme-card-foreground": "#18181b",
      "--theme-popover": "#ffffff",
      "--theme-popover-foreground": "#18181b",
      "--theme-primary": "#059669",
      "--theme-primary-foreground": "#ffffff",
      "--theme-secondary": "#f4f5f4",
      "--theme-secondary-foreground": "#18181b",
      "--theme-muted": "#f4f5f4",
      "--theme-muted-foreground": "#636866",
      "--theme-accent": "#ecfdf5",
      "--theme-accent-foreground": "#059669",
      "--theme-border": "#e4e7e5",
      "--theme-input": "#e4e7e5",
      "--theme-ring": "#059669",
    },
  },
  {
    id: "royal-violet",
    name: "Royal Violet",
    tagline: "Vibrant violet & deep indigo",
    isDark: false,
    swatches: ["#7C3AED", "#1E1B4B", "#FFFFFF", "#F5F3FF"],
    vars: {
      "--theme-background": "#ffffff",
      "--theme-foreground": "#1e1b4b",
      "--theme-card": "#ffffff",
      "--theme-card-foreground": "#1e1b4b",
      "--theme-popover": "#ffffff",
      "--theme-popover-foreground": "#1e1b4b",
      "--theme-primary": "#7c3aed",
      "--theme-primary-foreground": "#ffffff",
      "--theme-secondary": "#f5f4f8",
      "--theme-secondary-foreground": "#1e1b4b",
      "--theme-muted": "#f5f4f8",
      "--theme-muted-foreground": "#636080",
      "--theme-accent": "#f5f3ff",
      "--theme-accent-foreground": "#7c3aed",
      "--theme-border": "#e6e4ef",
      "--theme-input": "#e6e4ef",
      "--theme-ring": "#7c3aed",
    },
  },
];
