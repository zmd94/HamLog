export type Band = "160m" | "80m" | "40m" | "30m" | "20m" | "17m" | "15m" | "12m" | "10m" | "6m" | "2m" | "70cm";
export type Mode = "SSB" | "CW" | "FT8" | "FT4" | "RTTY" | "AM" | "FM" | "PSK31";

export interface QSO {
  id: string;
  callsign: string;
  timestamp: string;
  date: string;
  timeStart: string;
  timeEnd: string;
  frequency?: string;
  power?: string;
  band: Band;
  mode: Mode;
  myQth?: string;
  utcOffset: string;
  rstSent: string;
  rstRcvd: string;
  handle?: string;
  location?: string;
  comment?: string;
  myCall: string;
  qslPse?: boolean;
  qslTnx?: boolean;
  source?: 'MANUAL' | 'IMPORT';
}

export interface UserSettings {
  language: 'en' | 'ms';
  isLanguageSynced: boolean;
  timeFormat: '12h' | '24h';
  dateFormat: 'DD/MM/YYYY' | 'YYYY-MM-DD';
  locationFormat: 'Coordinate' | 'Grid Square';
  showSolarStatus: boolean;
  showContestInfo: boolean;
  utcOffset: string;
  autoFill: boolean;
  autoTimeConversion: boolean;
  multiSelectEnabled: boolean;
  locateButtonEnabled: boolean;
  internetPermissionGranted: boolean;
  systemUpdateInterval?: 'EVERY DAY' | 'EVERY WEEK' | 'EVERY MONTH';
  visibleFields: {
    power: boolean;
    myQth: boolean;
    handle: boolean;
    qth: boolean;
    comment: boolean;
  };
}

export type View = "dashboard" | "logs" | "stats" | "settings" | "add" | "export" | "contests";

export type UserVersion = "FREE" | "PREMIUM";

export interface AppState {
  logs: QSO[];
  userCallsign: string;
  avatarUrl?: string;
  theme: "light" | "dark";
  userVersion: UserVersion;
}
