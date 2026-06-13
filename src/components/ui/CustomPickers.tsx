import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, ChevronRight, X, ChevronUp, ChevronDown } from "lucide-react";
import { cn } from "../../lib/utils";
import { translations } from "../../translations";
import { useModalRegistration } from "../../lib/modalRegistry";

interface DatePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentDate: string; // YYYY-MM-DD or DD/MM/YYYY
  onSelect: (date: Date) => void;
  format: "YYYY-MM-DD" | "DD/MM/YYYY";
  language?: "en" | "ms";
  modalId?: string;
}

export const DatePickerModal: React.FC<DatePickerModalProps> = ({ 
  isOpen, onClose, currentDate, onSelect, format, language = "en", modalId = "DatePickerModal"
}) => {
  useModalRegistration(isOpen, onClose, modalId);

  const t = translations[language];
  const parseInitialDate = () => {
    try {
      if (format === "DD/MM/YYYY") {
        const [d, m, y] = currentDate.split("/").map(Number);
        return new Date(y, m - 1, d);
      }
      return new Date(currentDate);
    } catch {
      return new Date();
    }
  };

  const [date, setDate] = useState(parseInitialDate());
  const [viewDate, setViewDate] = useState(new Date(date.getFullYear(), date.getMonth(), 1));

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const daysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
  const firstDayOfMonth = (y: number, m: number) => new Date(y, m, 1).getDay();

  const handlePrevMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  };

  const handleSelectDay = (day: number) => {
    const selected = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
    onSelect(selected);
    onClose();
  };

  const renderDays = () => {
    const days = [];
    const totalDays = daysInMonth(viewDate.getFullYear(), viewDate.getMonth());
    const startDay = firstDayOfMonth(viewDate.getFullYear(), viewDate.getMonth());

    // Adjust for Monday start if needed, but Sunday is default in JS
    for (let i = 0; i < startDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-10 w-10" />);
    }

    for (let i = 1; i <= totalDays; i++) {
      const isSelected = date.getDate() === i && 
                         date.getMonth() === viewDate.getMonth() && 
                         date.getFullYear() === viewDate.getFullYear();
      
      days.push(
        <button
          key={i}
          onClick={() => handleSelectDay(i)}
          className={cn(
            "h-10 w-10 rounded-xl flex items-center justify-center text-sm font-black transition-all",
            isSelected 
              ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30" 
              : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
          )}
        >
          {i}
        </button>
      );
    }
    return days;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="bg-white dark:bg-slate-800 w-full max-w-xs rounded-[32px] overflow-hidden flex flex-col shadow-2xl border border-slate-200 dark:border-slate-700"
          >
            <div className="p-5 flex items-center justify-between border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50">
              <h3 className="font-black uppercase tracking-widest text-[10px] text-slate-400">{t.pickers.selectDate}</h3>
              <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700">
                <X size={16} className="text-slate-400" />
              </button>
            </div>

            <div className="p-4">
              <div className="flex items-center justify-between mb-4 px-2">
                <button onClick={handlePrevMonth} className="p-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                  <ChevronLeft size={20} />
                </button>
                <div className="text-center">
                  <p className="font-black text-slate-900 dark:text-white text-sm uppercase tracking-wider">
                    {months[viewDate.getMonth()]}
                  </p>
                  <p className="text-[10px] font-bold text-slate-400">{viewDate.getFullYear()}</p>
                </div>
                <button onClick={handleNextMonth} className="p-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                  <ChevronRight size={20} />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1 mb-2">
                {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                  <div key={i} className="h-8 flex items-center justify-center text-[10px] font-black text-slate-300 dark:text-slate-600">
                    {d}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {renderDays()}
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-5 border-t border-slate-100 dark:border-slate-700 text-center font-black uppercase text-xs tracking-widest text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              {t.pickers.cancel}
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

interface TimePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTime: string;
  onSelect: (time: Date) => void;
  timeFormat: "12h" | "24h";
  language?: "en" | "ms";
  modalId?: string;
}

export const TimePickerModal: React.FC<TimePickerModalProps> = ({
  isOpen, onClose, currentTime, onSelect, timeFormat, language = "en", modalId = "TimePickerModal"
}) => {
  useModalRegistration(isOpen, onClose, modalId);

  const t = translations[language];
  const parseInitialTime = () => {
    try {
      const dt = new Date();
      if (!currentTime || currentTime === " - ") return dt;
      
      if (timeFormat === '12h') {
        const parts = currentTime.split(" ");
        if (parts.length < 2) return dt;
        const [time, ampm] = parts;
        const timeParts = time.split(":");
        if (timeParts.length < 2) return dt;
        let [h, m] = timeParts.map(Number);
        if (ampm === "PM" && h < 12) h += 12;
        if (ampm === "AM" && h === 12) h = 0;
        dt.setHours(h, m, 0, 0);
      } else {
        const timeParts = currentTime.split(":");
        if (timeParts.length < 2) return dt;
        const [h, m] = timeParts.map(Number);
        dt.setHours(h, m, 0, 0);
      }
      return dt;
    } catch (e) {
      console.error("Error parsing time:", e);
      return new Date();
    }
  };

  const initialDt = parseInitialTime();
  const [hour, setHour] = useState(initialDt.getHours());
  const [minute, setMinute] = useState(initialDt.getMinutes());
  const timerRef = React.useRef<ReturnType<typeof setInterval> | null>(null);

  const startAdjusting = (type: 'hour' | 'minute', delta: number) => {
    // Initial jump
    if (type === 'hour') setHour(h => (h + delta + 24) % 24);
    else setMinute(m => (m + delta + 60) % 60);

    // Start interval
    timerRef.current = setInterval(() => {
      if (type === 'hour') setHour(h => (h + delta + 24) % 24);
      else setMinute(m => (m + delta + 60) % 60);
    }, 100); // 100ms for continuous movement
  };

  const stopAdjusting = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const handleConfirm = () => {
    const dt = new Date();
    dt.setHours(hour, minute, 0, 0);
    onSelect(dt);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="bg-white dark:bg-slate-800 w-full max-w-sm rounded-[32px] overflow-hidden flex flex-col shadow-2xl border border-slate-200 dark:border-slate-700"
          >
            <div className="p-5 flex items-center justify-between border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50">
              <h3 className="font-black uppercase tracking-widest text-[10px] text-slate-400">{t.pickers.selectTime}</h3>
              <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700">
                <X size={16} className="text-slate-400" />
              </button>
            </div>

            <div className="p-6 flex flex-col items-center">
              <div className={cn(
                "flex items-center justify-center text-4xl font-black text-slate-900 dark:text-white",
                timeFormat === '12h' ? "gap-2" : "gap-4"
              )}>
                {/* Hour Control */}
                <div className="flex flex-col items-center gap-2">
                  <button 
                    onPointerDown={() => startAdjusting('hour', 1)}
                    onPointerUp={stopAdjusting}
                    onPointerLeave={stopAdjusting}
                    className="p-1.5 rounded-xl bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-blue-600 transition-colors"
                  >
                    <ChevronUp size={24} />
                  </button>
                  <span className="bg-slate-100 dark:bg-slate-700 px-3 py-3 rounded-2xl w-20 text-center text-3xl">
                    {timeFormat === '12h' ? (hour % 12 || 12).toString().padStart(2, '0') : hour.toString().padStart(2, '0')}
                  </span>
                  <button 
                    onPointerDown={() => startAdjusting('hour', -1)}
                    onPointerUp={stopAdjusting}
                    onPointerLeave={stopAdjusting}
                    className="p-1.5 rounded-xl bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-blue-600 transition-colors"
                  >
                    <ChevronDown size={24} />
                  </button>
                  <span className="text-[9px] uppercase tracking-widest text-slate-400 font-black">{t.pickers.hour}</span>
                </div>

                <span className="mb-8">:</span>

                {/* Minute Control */}
                <div className="flex flex-col items-center gap-2">
                  <button 
                    onPointerDown={() => startAdjusting('minute', 1)}
                    onPointerUp={stopAdjusting}
                    onPointerLeave={stopAdjusting}
                    className="p-1.5 rounded-xl bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-blue-600 transition-colors"
                  >
                    <ChevronUp size={24} />
                  </button>
                  <span className="bg-slate-100 dark:bg-slate-700 px-3 py-3 rounded-2xl w-20 text-center text-3xl">
                    {minute.toString().padStart(2, '0')}
                  </span>
                  <button 
                    onPointerDown={() => startAdjusting('minute', -1)}
                    onPointerUp={stopAdjusting}
                    onPointerLeave={stopAdjusting}
                    className="p-1.5 rounded-xl bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-blue-600 transition-colors"
                  >
                    <ChevronDown size={24} />
                  </button>
                  <span className="text-[9px] uppercase tracking-widest text-slate-400 font-black">{t.pickers.min}</span>
                </div>

                {timeFormat === '12h' && (
                  <div className="flex flex-col gap-1.5 ml-1 self-center mb-6">
                    <button 
                      onClick={() => setHour(h => h >= 12 ? h - 12 : h)}
                      className={cn(
                        "text-[10px] font-black px-2.5 py-2.5 rounded-xl border-2 transition-all",
                        hour < 12 ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/20" : "border-slate-100 dark:border-slate-800 text-slate-400 bg-slate-50/50 dark:bg-slate-800/50"
                      )}
                    >
                      AM
                    </button>
                    <button 
                      onClick={() => setHour(h => h < 12 ? h + 12 : h)}
                      className={cn(
                        "text-[10px] font-black px-2.5 py-2.5 rounded-xl border-2 transition-all",
                        hour >= 12 ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/20" : "border-slate-100 dark:border-slate-800 text-slate-400 bg-slate-50/50 dark:bg-slate-800/50"
                      )}
                    >
                      PM
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-700 flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 py-4 text-center font-black uppercase text-xs tracking-widest text-slate-400"
              >
                {t.pickers.cancel}
              </button>
              <button
                onClick={handleConfirm}
                className="flex-1 py-4 bg-blue-600 text-white font-black uppercase text-xs tracking-widest rounded-2xl shadow-lg shadow-blue-500/20"
              >
                {t.pickers.confirm}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
