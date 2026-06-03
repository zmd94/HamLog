import { Band, Mode, QSO } from "./types";

export const BANDS: Band[] = ["160m", "80m", "40m", "30m", "20m", "17m", "15m", "12m", "10m", "6m", "2m", "70cm"];
export const MODES: Mode[] = ["SSB", "CW", "FT8", "FT4", "RTTY", "AM", "FM", "PSK31"];

export const INITIAL_LOGS: QSO[] = [];

export const THEME_COLORS = {
  light: {
    primary: "#1E3A8A", 
    secondary: "#14B8A6", 
    background: "#F8FAFC",
    surface: "#FFFFFF",
    accent: "#F59E0B", 
  },
  dark: {
    background: "#0F172A",
    surface: "#1E293B",
    primary: "#60A5FA",
    accent: "#22D3EE",
  }
};
