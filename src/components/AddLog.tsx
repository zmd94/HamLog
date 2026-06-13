import React, { useState, useEffect, useRef } from "react";
import { Band, Mode, QSO, UserSettings } from "../types";
import { BANDS, MODES } from "../constants";
import { Save, Clock, ArrowLeft, Zap, Calendar, ArrowRight, ChevronDown, MapPin } from "lucide-react";
import { cn } from "../lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { DatePickerModal, TimePickerModal } from "./ui/CustomPickers";
import { SelectionModal } from "./ui/SelectionModal";
import { getMaidenhead } from "../lib/location";

import { translations } from "../translations";

interface AddLogProps {
  onSave: (log: Omit<QSO, "id">) => void;
  onCancel: () => void;
  settings: UserSettings;
  logs: QSO[];
  onUpdateLog: (log: QSO) => void;
  showToast: (msg: string, type?: any) => void;
  onUpdateSettings: (settings: UserSettings) => void;
  initialLogId?: string | null;
  userCallsign: string;
}

const SectionHeader = ({ title }: { title: string }) => (
  <div className="flex items-center gap-4 my-1">
    <div className="h-[1px] flex-1 bg-slate-100 dark:bg-slate-800" />
    <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] whitespace-nowrap">{title}</span>
    <div className="h-[1px] flex-1 bg-slate-100 dark:bg-slate-800" />
  </div>
);

const InputFieldSource = ({ label, value, onChange, placeholder, type = "text", fullWidth = true, hidden = false, Icon, onIconClick, onLongPressIcon, iconSize = 18 }: any) => {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isLongPress = useRef(false);

  if (hidden) return null;

  const handlePointerDown = () => {
    isLongPress.current = false;
    timerRef.current = setTimeout(() => {
      isLongPress.current = true;
      if (onLongPressIcon) onLongPressIcon();
    }, 600); // 600ms for long press
  };

  const handlePointerUp = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (!isLongPress.current) {
      if (onIconClick) onIconClick();
    }
  };

  const handlePointerCancel = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  return (
    <div className={cn("bg-slate-50 dark:bg-slate-800/50 py-2 px-4 rounded-2xl border border-slate-200/60 dark:border-slate-700/50 transition-all flex items-center justify-between relative", fullWidth ? "w-full" : "flex-1")}>
      <div className="flex-1">
        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 block">{label}</label>
        <div className="relative">
          <input
            type={type}
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={cn(
              "w-full bg-transparent border-none p-0 text-base font-black uppercase focus:outline-none placeholder:text-slate-300 dark:placeholder:text-slate-600",
              "text-slate-900 dark:text-white"
            )}
          />
        </div>
      </div>
      {Icon && (
        <motion.button 
          whileTap={{ scale: 0.9 }}
          type="button"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          className="p-1.5 -mr-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 active:bg-slate-300 dark:active:bg-slate-600 transition-colors self-end mb-0.5 touch-none"
        >
          <Icon size={iconSize} className={cn("text-slate-400 dark:text-slate-500", Icon === MapPin && "text-blue-500 dark:text-blue-400")} />
        </motion.button>
      )}
    </div>
  );
};

export const AddLog: React.FC<AddLogProps> = ({ onSave, onCancel, settings, logs, onUpdateLog, showToast, onUpdateSettings, initialLogId, userCallsign }) => {
  const t = translations[settings.language || 'en'];
  const formatTime = (dt: Date) => {
    const hours = dt.getHours();
    const minutes = dt.getMinutes();
    if (settings.timeFormat === '24h') {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    } else {
      const ampm = hours >= 12 ? 'PM' : 'AM';
      const h12 = hours % 12 || 12;
      return `${h12.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')} ${ampm}`;
    }
  };

  const formatDate = (dt: Date) => {
    const y = dt.getFullYear();
    const m = (dt.getMonth() + 1).toString().padStart(2, '0');
    const d = dt.getDate().toString().padStart(2, '0');
    if (settings.dateFormat === 'DD/MM/YYYY') {
      return `${d}/${m}/${y}`;
    }
    return `${y}-${m}-${d}`;
  };

  const [callsign, setCallsign] = useState("");
  const [date, setDate] = useState(() => formatDate(new Date()));
  const [timeStart, setTimeStart] = useState(() => formatTime(new Date()));
  const [timeEnd, setTimeEnd] = useState(() => formatTime(new Date()));
  const [frequency, setFrequency] = useState("");
  const [power, setPower] = useState("");
  const [band, setBand] = useState<Band>("40m");
  const [mode, setMode] = useState<Mode>("SSB");
  const [rstSent, setRstSent] = useState("59");
  const [rstRcvd, setRstRcvd] = useState("59");
  const [myQth, setMyQth] = useState("");
  const [handle, setHandle] = useState("");
  const [location, setLocation] = useState("");
  const [comment, setComment] = useState("");
  const [qslPse, setQslPse] = useState(false);
  const [qslTnx, setQslTnx] = useState(false);
  const [utcOffset, setUtcOffset] = useState(settings.utcOffset || "+00:00");
  const [showUtcSelector, setShowUtcSelector] = useState(false);
  const [showBandSelector, setShowBandSelector] = useState(false);
  const [showModeSelector, setShowModeSelector] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimeStartPicker, setShowTimeStartPicker] = useState(false);
  const [showTimeEndPicker, setShowTimeEndPicker] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  const handleGetLocation = () => {
    if (!settings.locateButtonEnabled) return;
    
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        if (settings.locationFormat === "Grid Square") {
          const grid = getMaidenhead(latitude, longitude);
          setMyQth(grid);
        } else {
          setMyQth(`${latitude.toFixed(4)},${longitude.toFixed(4)}`);
        }
        setIsLocating(false);
        showToast("Location updated successfully");
      },
      (error) => {
        setIsLocating(false);
        showToast("Error getting location. Check permissions.", "error");
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );
  };

  // Navigation state
  const [currentId, setCurrentId] = useState<string | null>(initialLogId || null);
  
  // Filter logs for the current date in state
  const sessionLogs = logs.filter(l => l.date === date).sort((a, b) => b.id.localeCompare(a.id));
  const currentIndex = sessionLogs.findIndex(l => l.id === currentId);

  // Auto-fill logic
  useEffect(() => {
    if (!initialLogId && settings.autoFill && callsign.length >= 3) {
      const match = logs.find(l => l.callsign.toUpperCase() === callsign.toUpperCase());
      if (match) {
        if (!handle) setHandle(match.handle === " - " ? "" : match.handle || "");
        if (!location) setLocation(match.location === " - " ? "" : match.location || "");
      }
    }
  }, [callsign, settings.autoFill, initialLogId, logs]);

  useEffect(() => {
    if (currentId) {
      const currentLog = logs.find(l => l.id === currentId);
      if (currentLog) {
        setCallsign(currentLog.callsign);
        setDate(currentLog.date);
        setTimeStart(currentLog.timeStart);
        setTimeEnd(currentLog.timeEnd === " - " ? "" : currentLog.timeEnd);
        setFrequency(currentLog.frequency);
        setPower(currentLog.power === " - " ? "" : currentLog.power);
        setBand(currentLog.band);
        setMode(currentLog.mode);
        setRstSent(currentLog.rstSent);
        setRstRcvd(currentLog.rstRcvd);
        setMyQth(currentLog.myQth === " - " ? "" : currentLog.myQth);
        setUtcOffset(currentLog.utcOffset);
        setHandle(currentLog.handle === " - " ? "" : currentLog.handle);
        setLocation(currentLog.location === " - " ? "" : currentLog.location);
        setComment(currentLog.comment === " - " ? "" : currentLog.comment || "");
        setQslPse(currentLog.qslPse || false);
        setQslTnx(currentLog.qslTnx || false);
      }
    } else {
      setCallsign("");
      setHandle("");
      setLocation("");
      setComment("");
    }
  }, [currentId, logs]);

  const updateToCurrentDate = () => setDate(formatDate(new Date()));
  const updateToCurrentTimeStart = () => setTimeStart(formatTime(new Date()));
  const updateToCurrentTimeEnd = () => setTimeEnd(formatTime(new Date()));

  const utcOffsets = [
    "-12:00", "-11:00", "-10:00", "-09:00", "-08:00", "-07:00", "-06:00", "-05:00", 
    "-04:00", "-03:00", "-02:00", "-01:00", "+00:00", "+01:00", "+02:00", "+03:00", 
    "+04:00", "+05:00", "+06:00", "+07:00", "+08:00", "+09:00", "+10:00", "+11:00", "+12:00"
  ];

  const validateDateTime = (): boolean => {
    const expectedDateFormat = settings.dateFormat === 'DD/MM/YYYY' ? 'DD/MM/YYYY' : 'YYYY-MM-DD';
    let dateIsValid = false;
    if (settings.dateFormat === 'DD/MM/YYYY') {
      const regex = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/;
      dateIsValid = regex.test(date);
    } else {
      const regex = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/;
      dateIsValid = regex.test(date);
    }

    if (!dateIsValid) {
      showToast(`${t.toasts.invalidDateFormat}${expectedDateFormat}`, "error");
      return false;
    }

    const expectedTimeFormat = settings.timeFormat === '24h' ? 'HH:MM' : 'HH:MM AM/PM';
    let timeStartIsValid = false;
    if (settings.timeFormat === '24h') {
      const regex = /^(0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/;
      timeStartIsValid = regex.test(timeStart);
    } else {
      const regex = /^(0[1-9]|1[0-2]):[0-5][0-9]\s?(AM|PM|am|pm)$/i;
      timeStartIsValid = regex.test(timeStart);
    }

    if (!timeStartIsValid) {
      showToast(`${t.toasts.invalidTimeStartFormat}${expectedTimeFormat}`, "error");
      return false;
    }

    const cleanedTimeEnd = timeEnd.trim();
    if (cleanedTimeEnd && cleanedTimeEnd !== "-" && cleanedTimeEnd !== " - ") {
      let timeEndIsValid = false;
      if (settings.timeFormat === '24h') {
        const regex = /^(0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/;
        timeEndIsValid = regex.test(cleanedTimeEnd);
      } else {
        const regex = /^(0[1-9]|1[0-2]):[0-5][0-9]\s?(AM|PM|am|pm)$/i;
        timeEndIsValid = regex.test(cleanedTimeEnd);
      }

      if (!timeEndIsValid) {
        showToast(`${t.toasts.invalidTimeEndFormat}${expectedTimeFormat}`, "error");
        return false;
      }
    }

    // Validation for SIGNAL report SENT & RECEIVED
    const validateSignal = (val: string): boolean => {
      const cleaned = val.trim();
      if (!cleaned) return false;
      if (!/^[0-9+-]+$/.test(cleaned)) return false;
      const digitsCount = (cleaned.match(/[0-9]/g) || []).length;
      return digitsCount >= 2 && digitsCount <= 3;
    };

    if (!validateSignal(rstSent)) {
      showToast(t.toasts.invalidRstSentFormat, "error");
      return false;
    }

    if (!validateSignal(rstRcvd)) {
      showToast(t.toasts.invalidRstRcvdFormat, "error");
      return false;
    }

    // Validation for FREQUENCY based on selected BAND
    const freqValue = parseFloat(frequency);

    const bandRanges: Record<string, { min: number; max: number; label: string }> = {
      "160m": { min: 1.8, max: 2.0, label: "1.8 - 2.0 MHz" },
      "80m": { min: 3.5, max: 4.0, label: "3.5 - 4.0 MHz" },
      "40m": { min: 7.0, max: 7.3, label: "7.0 - 7.3 MHz" },
      "30m": { min: 10.1, max: 10.15, label: "10.1 - 10.15 MHz" },
      "20m": { min: 14.0, max: 14.35, label: "14.0 - 14.35 MHz" },
      "17m": { min: 18.068, max: 18.168, label: "18.068 - 18.168 MHz" },
      "15m": { min: 21.0, max: 21.45, label: "21.0 - 21.45 MHz" },
      "12m": { min: 24.89, max: 24.99, label: "24.89 - 24.99 MHz" },
      "10m": { min: 28.0, max: 29.7, label: "28.0 - 29.7 MHz" },
      "6m": { min: 50.0, max: 54.0, label: "50.0 - 54.0 MHz" },
      "2m": { min: 144.0, max: 148.0, label: "144.0 - 148.0 MHz" },
      "70cm": { min: 420.0, max: 450.0, label: "420.0 - 450.0 MHz" },
    };

    const range = bandRanges[band];

    if (isNaN(freqValue)) {
      showToast(`${t.toasts.invalidFrequencyFormat}${range ? range.label : ""}`, "error");
      return false;
    }

    if (range) {
      if (freqValue < range.min || freqValue > range.max) {
        showToast(`${t.toasts.invalidFrequencyFormat}${range.label}`, "error");
        return false;
      }
    }

    // Validation for POWER (only numbers and optional 'w' or 'W' characters allowed)
    const cleanedPower = power.trim();
    if (cleanedPower && cleanedPower !== "-" && cleanedPower !== " - ") {
      if (!/^[0-9Ww]+$/.test(cleanedPower)) {
        showToast(t.toasts.invalidPowerFormat, "error");
        return false;
      }
    }

    return true;
  };

  const validateAndFormat = () => {
    // Mandatory: DATE, TIME START, FREQUENCY, BAND, MODE, CALLSIGN
    if (!date || !timeStart || !frequency || !band || !mode || !callsign) {
      const missing = [];
      if (!date) missing.push("DATE");
      if (!timeStart) missing.push("TIME START");
      if (!frequency) missing.push("FREQUENCY");
      if (!band) missing.push("BAND");
      if (!mode) missing.push("MODE");
      if (!callsign) missing.push("CALLSIGN");
      showToast(`${t.toasts.errorFillInPrefix} ${missing.join(", ")}`, "error");
      return null;
    }

    if (!validateDateTime()) {
      return null;
    }

    return {
      callsign: callsign.toUpperCase(),
      date: date.toUpperCase(),
      timeStart: timeStart.toUpperCase(),
      timeEnd: timeEnd.trim() ? timeEnd.trim().toUpperCase() : " - ",
      frequency: frequency.toUpperCase(),
      power: power.trim() ? power.trim().toUpperCase() : " - ",
      band,
      mode,
      rstSent: rstSent.toUpperCase(),
      rstRcvd: rstRcvd.toUpperCase(),
      myQth: myQth.trim() ? myQth.trim().toUpperCase() : " - ",
      utcOffset,
      handle: handle.trim() ? handle.trim().toUpperCase() : " - ",
      location: location.trim() ? location.trim().toUpperCase() : " - ",
      comment: comment.trim() ? comment.trim().toUpperCase() : " - ",
      myCall: (userCallsign || "9M2WEB").toUpperCase(),
      qslPse,
      qslTnx,
      timestamp: new Date().toISOString()
    };
  };

  const currentLogData = () => ({
    callsign: callsign.toUpperCase(),
    date: date.toUpperCase(),
    timeStart: timeStart.toUpperCase(),
    timeEnd: timeEnd.trim() ? timeEnd.trim().toUpperCase() : " - ",
    frequency: frequency.toUpperCase(),
    power: power.trim() ? power.trim().toUpperCase() : " - ",
    band,
    mode,
    rstSent: rstSent.toUpperCase(),
    rstRcvd: rstRcvd.toUpperCase(),
    myQth: myQth.trim() ? myQth.trim().toUpperCase() : " - ",
    utcOffset,
    handle: handle.trim() ? handle.trim().toUpperCase() : " - ",
    location: location.trim() ? location.trim().toUpperCase() : " - ",
    comment: comment.trim() ? comment.trim().toUpperCase() : " - ",
    myCall: (userCallsign || "9M2WEB").toUpperCase(),
    qslPse,
    qslTnx
  });

  const saveCurrentIfChanged = () => {
    if (currentId) {
      const log = logs.find(l => l.id === currentId);
      if (log) {
        const data = currentLogData();
        const hasChanges = Object.keys(data).some(key => (data as any)[key] !== (log as any)[key]);
        if (hasChanges) {
          if (!date || !timeStart || !frequency || !band || !mode || !callsign) {
            const missing = [];
            if (!date) missing.push("DATE");
            if (!timeStart) missing.push("TIME START");
            if (!frequency) missing.push("FREQUENCY");
            if (!band) missing.push("BAND");
            if (!mode) missing.push("MODE");
            if (!callsign) missing.push("CALLSIGN");
            showToast(`${t.toasts.errorFillInPrefix} ${missing.join(", ")}`, "error");
            return "invalid";
          }
          if (!validateDateTime()) {
            return "invalid";
          }
          onUpdateLog({ ...log, ...data } as QSO);
          showToast(t.toasts.saveSuccess, "success");
          return "saved";
        }
      }
    }
    return "no_change";
  };

  const handlePrevious = () => {
    const saveRes = saveCurrentIfChanged();
    if (saveRes === "invalid") return;
    if (currentIndex < sessionLogs.length - 1) {
      setCurrentId(sessionLogs[currentIndex + 1].id);
    } else if (!currentId && sessionLogs.length > 0) {
      setCurrentId(sessionLogs[0].id);
    }
  };

  const handleNext = () => {
    const saveRes = saveCurrentIfChanged();
    if (saveRes === "invalid") return;
    if (currentIndex > 0) {
      setCurrentId(sessionLogs[currentIndex - 1].id);
    } else if (currentIndex === 0 || !currentId) {
      const formatted = validateAndFormat();
      if (!formatted) return;

      onSave(formatted);
      
      setCallsign("");
      setHandle("");
      setLocation("");
      setComment("");
      setTimeStart(formatTime(new Date()));
      setTimeEnd(formatTime(new Date()));
      setCurrentId(null);
      showToast(t.toasts.saveSuccess, "success");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (initialLogId) {
      // Edit mode: check for changes
      const log = logs.find(l => l.id === initialLogId);
      if (log) {
        if (!date || !timeStart || !frequency || !band || !mode || !callsign) {
          const missing = [];
          if (!date) missing.push("DATE");
          if (!timeStart) missing.push("TIME START");
          if (!frequency) missing.push("FREQUENCY");
          if (!band) missing.push("BAND");
          if (!mode) missing.push("MODE");
          if (!callsign) missing.push("CALLSIGN");
          showToast(`${t.toasts.errorFillInPrefix} ${missing.join(", ")}`, "error");
          return;
        }

        if (!validateDateTime()) {
          return;
        }

        const data = currentLogData();
        const hasChanges = Object.keys(data).some(key => (data as any)[key] !== (log as any)[key]);
        if (hasChanges) {
          onUpdateLog({ ...log, ...data } as QSO);
          showToast(t.toasts.saveSuccess, "success");
        } else {
          showToast(t.common.back, "info");
        }
      }
      onCancel();
    } else {
      const formatted = validateAndFormat();
      if (formatted) {
        onSave(formatted);
        onCancel();
      }
    }
  };

  return (
    <div className="fixed inset-0 z-[70] bg-white dark:bg-[#020617] flex flex-col h-full overflow-hidden">
      {/* Header */}
      <header className="flex items-center p-4 bg-white dark:bg-[#020617] border-b border-slate-100 dark:border-slate-800 gap-4">
        <button onClick={onCancel} className="p-2 -ml-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-m3">
           <ArrowLeft size={24} className="text-slate-900 dark:text-white" />
        </button>
        <h1 className="text-xl font-black flex-1 text-slate-900 dark:text-white tracking-tight">{initialLogId ? t.qso.edit : t.qso.recordQso}</h1>
        <button 
          onClick={handleSubmit}
          className="flex items-center gap-2 bg-blue-600 dark:bg-blue-500 text-white px-5 py-2.5 rounded-2xl font-black active:scale-95 transition-transform shadow-lg shadow-blue-500/20"
        >
          <Save size={18} />
          <span className="uppercase text-xs tracking-widest">{initialLogId ? t.qso.saveEditBtn : t.qso.saveNewBtn}</span>
        </button>
      </header>

      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 flex flex-col gap-2 pb-24 no-scrollbar">
        {/* Row 1: UTC OFFSET & DATE */}
        <div className="flex gap-2">
          <div 
            onClick={() => setShowUtcSelector(true)}
            className="flex-1 bg-slate-50 dark:bg-slate-800/50 py-2 px-4 rounded-2xl border border-slate-200/60 dark:border-slate-700/50 cursor-pointer active:scale-[0.99] transition-transform"
          >
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 block">{t.qso.localUtc}</label>
            <div className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight">
               UTC {utcOffset}
            </div>
          </div>
          <InputFieldSource 
            label={t.qso.dateLabel} 
            value={date} 
            onChange={setDate} 
            type="text" 
            fullWidth={false}
            placeholder={settings.dateFormat === 'DD/MM/YYYY' ? 'DD/MM/YYYY' : 'YYYY-MM-DD'}
            Icon={Calendar}
            onIconClick={updateToCurrentDate}
            onLongPressIcon={() => setShowDatePicker(true)}
          />
        </div>

        {/* Row 2: TIME START & TIME END */}
        <div className="flex gap-2">
          <InputFieldSource 
            label={t.qso.timeStart} 
            value={timeStart} 
            onChange={setTimeStart} 
            type="text" 
            fullWidth={false} 
            placeholder={settings.timeFormat === '12h' ? 'HH:MM AM/PM' : 'HH:MM'}
            Icon={Clock}
            onIconClick={updateToCurrentTimeStart}
            onLongPressIcon={() => setShowTimeStartPicker(true)}
          />
          <InputFieldSource 
            label={t.qso.timeEnd} 
            value={timeEnd} 
            onChange={setTimeEnd} 
            type="text" 
            fullWidth={false} 
            placeholder={settings.timeFormat === '12h' ? 'HH:MM AM/PM' : 'HH:MM'}
            Icon={Clock}
            onIconClick={updateToCurrentTimeEnd}
            onLongPressIcon={() => setShowTimeEndPicker(true)}
          />
        </div>

        {/* Row 3: Header MY STATION */}
        <SectionHeader title={t.qso.myStationSection} />

        {/* Row 4: BAND & MODE */}
        <div className="flex gap-2">
          <div 
            onClick={() => setShowBandSelector(true)}
            className="flex-1 bg-slate-50 dark:bg-slate-800/50 py-2 px-4 rounded-2xl border border-slate-200/60 dark:border-slate-700/50 cursor-pointer active:scale-[0.99] transition-transform flex items-center justify-between"
          >
            <div className="flex-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 block">BAND</label>
              <div className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight">
                {band}
              </div>
            </div>
            <ChevronDown size={18} className="text-slate-400" />
          </div>
          <div 
            onClick={() => setShowModeSelector(true)}
            className="flex-1 bg-slate-50 dark:bg-slate-800/50 py-2 px-4 rounded-2xl border border-slate-200/60 dark:border-slate-700/50 cursor-pointer active:scale-[0.99] transition-transform flex items-center justify-between"
          >
            <div className="flex-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 block">{t.qso.mode}</label>
              <div className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight">
                {mode}
              </div>
            </div>
            <ChevronDown size={18} className="text-slate-400" />
          </div>
        </div>

        {/* Row 5: FREQUENCY & POWER */}
        <div className="flex gap-2">
          <InputFieldSource label={t.qso.frequency} value={frequency} onChange={setFrequency} placeholder="" fullWidth={false} />
          <InputFieldSource label={t.qso.powerLabel} value={power} onChange={setPower} placeholder="" fullWidth={false} hidden={!initialLogId && !settings.visibleFields.power} />
        </div>

        {/* Row 6: MY QTH */}
        <InputFieldSource 
          label="MY QTH" 
          value={myQth} 
          onChange={setMyQth} 
          placeholder="" 
          hidden={!initialLogId && !settings.visibleFields.myQth} 
          Icon={settings.locateButtonEnabled ? MapPin : null}
          onIconClick={handleGetLocation}
          iconSize={22}
        />

        {/* Row 9: Header SIGNAL REPORT (RST) */}
        <SectionHeader title={t.qso.signalReportSection} />

        {/* Row 10: SENT & RECEIVED */}
        <div className="flex gap-2">
          <div className="flex-1 bg-slate-50 dark:bg-slate-800/50 py-2 px-4 rounded-2xl border border-slate-200/60 dark:border-slate-700/50">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 block">{t.qso.sentLabel}</label>
            <input 
              type="text" 
              value={rstSent}
              onChange={(e) => setRstSent(e.target.value)}
              className="w-full bg-transparent border-none p-0 text-base font-black text-left text-slate-900 dark:text-white focus:outline-none"
            />
          </div>
          <div className="flex-1 bg-slate-50 dark:bg-slate-800/50 py-2 px-4 rounded-2xl border border-slate-200/60 dark:border-slate-700/50">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 block">{t.qso.receivedLabel}</label>
            <input 
              type="text" 
              value={rstRcvd}
              onChange={(e) => setRstRcvd(e.target.value)}
              className="w-full bg-transparent border-none p-0 text-base font-black text-left text-slate-900 dark:text-white focus:outline-none"
            />
          </div>
        </div>

        {/* Row 11: NEXT & PREVIOUS Buttons */}
        {!initialLogId && (
          <div className="flex justify-center items-center gap-4 mt-1">
            {(currentIndex < sessionLogs.length - 1 || (!currentId && sessionLogs.length > 0)) && (
              <button 
                type="button"
                onClick={handlePrevious}
                className="px-6 py-3 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center gap-3 text-slate-600 dark:text-slate-400 font-black active:scale-95 transition-transform uppercase text-xs tracking-[0.2em] shadow-sm"
              >
                <ArrowLeft size={18} />
                {t.qso.prevBtn}
              </button>
            )}
            <button 
               type="button"
               onClick={handleNext}
               className="px-8 py-3 bg-blue-50 dark:bg-blue-900/10 rounded-2xl flex items-center gap-3 text-blue-600 dark:text-blue-400 font-black active:scale-95 transition-transform uppercase text-xs tracking-[0.2em] shadow-sm"
            >
               {t.qso.nextBtn}
               <ArrowRight size={18} />
            </button>
          </div>
        )}

        {/* Row 12: Header CONTACT STATION */}
        <SectionHeader title={t.qso.contactStationSection} />

        {/* Row 12: CALLSIGN */}
        <InputFieldSource label={t.qso.callsign} value={callsign} onChange={setCallsign} placeholder="" />

        {/* Row 13: HANDLE */}
        <InputFieldSource label="HANDLE" value={handle} onChange={setHandle} placeholder="" hidden={!initialLogId && !settings.visibleFields.handle} />

        {/* Row 14: QTH (mapped to location) */}
        <InputFieldSource label="QTH" value={location} onChange={setLocation} placeholder="" hidden={!initialLogId && !settings.visibleFields.qth} />

        {/* Row 15: COMMENT */}
        {(!initialLogId && !settings.visibleFields.comment) ? null : (
          <div className="bg-slate-50 dark:bg-slate-800/50 py-2 px-4 rounded-2xl border border-slate-200/60 dark:border-slate-700/50">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 block">{t.qso.notes.toUpperCase()}</label>
            <textarea
              placeholder=""
              rows={2}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full bg-transparent border-none p-0 text-base font-black text-slate-900 dark:text-white placeholder:text-slate-300 dark:placeholder:text-slate-600 focus:outline-none resize-none leading-tight uppercase"
            />
          </div>
        )}

        {/* Row 16: QSL INFO (Edit mode only) */}
        {initialLogId && (
          <>
            <SectionHeader title="QSL" />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setQslPse(!qslPse)}
                className={cn(
                  "flex-1 py-4 rounded-2xl font-black uppercase text-xs tracking-widest transition-all border-2 flex items-center justify-center gap-3",
                  qslPse 
                    ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/20" 
                    : "bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400"
                )}
              >
                <div className={cn("w-5 h-5 rounded border-2 flex items-center justify-center", qslPse ? "border-white" : "border-slate-300")}>
                  {qslPse && <div className="w-2.5 h-2.5 bg-white rounded-sm" />}
                </div>
                PSE
              </button>
              <button
                type="button"
                onClick={() => setQslTnx(!qslTnx)}
                className={cn(
                  "flex-1 py-4 rounded-2xl font-black uppercase text-xs tracking-widest transition-all border-2 flex items-center justify-center gap-3",
                  qslTnx 
                    ? "bg-teal-600 border-teal-600 text-white shadow-lg shadow-teal-500/20" 
                    : "bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400"
                )}
              >
                <div className={cn("w-5 h-5 rounded border-2 flex items-center justify-center", qslTnx ? "border-white" : "border-slate-300")}>
                  {qslTnx && <div className="w-2.5 h-2.5 bg-white rounded-sm" />}
                </div>
                TNX
              </button>
            </div>
          </>
        )}

      </form>

      {/* Selector Modals */}
      <SelectionModal 
        isOpen={showUtcSelector}
        onClose={() => setShowUtcSelector(false)}
        title={t.qso.selectLocalUtc}
        options={utcOffsets.map(o => ({ label: `UTC ${o}`, value: o }))}
        selectedValue={utcOffset}
        onSelect={(val) => {
          setUtcOffset(val);
          onUpdateSettings({ ...settings, utcOffset: val });
        }}
        renderLabel={(label) => label}
      />

      <SelectionModal 
        isOpen={showBandSelector}
        onClose={() => setShowBandSelector(false)}
        title={t.qso.selectBand}
        options={BANDS as any}
        selectedValue={band}
        onSelect={(val) => setBand(val)}
      />

      <SelectionModal 
        isOpen={showModeSelector}
        onClose={() => setShowModeSelector(false)}
        title={t.qso.selectMode}
        options={MODES as any}
        selectedValue={mode}
        onSelect={(val) => setMode(val)}
      />

      {/* Custom Pickers */}
      <DatePickerModal 
        isOpen={showDatePicker}
        onClose={() => setShowDatePicker(false)}
        currentDate={date}
        onSelect={(dt) => setDate(formatDate(dt))}
        format={settings.dateFormat === 'DD/MM/YYYY' ? 'DD/MM/YYYY' : 'YYYY-MM-DD'}
        language={settings.language}
        modalId="AddLogDatePicker"
      />

      <TimePickerModal 
        isOpen={showTimeStartPicker}
        onClose={() => setShowTimeStartPicker(false)}
        currentTime={timeStart}
        onSelect={(dt) => setTimeStart(formatTime(dt))}
        timeFormat={settings.timeFormat || '24h'}
        language={settings.language}
        modalId="TimeStartPicker"
      />

      <TimePickerModal 
        isOpen={showTimeEndPicker}
        onClose={() => setShowTimeEndPicker(false)}
        currentTime={timeEnd || formatTime(new Date())}
        onSelect={(dt) => setTimeEnd(formatTime(dt))}
        timeFormat={settings.timeFormat || '24h'}
        language={settings.language}
        modalId="TimeEndPicker"
      />
    </div>
  );
};
