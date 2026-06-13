import React, { useState, useEffect } from "react";
import { QSO, Band, Mode, UserSettings } from "../types";
import { Search, Filter, Trash2, Edit2, ChevronRight, X, Download, Calendar, CheckSquare, Square, Clock } from "lucide-react";
import { BANDS, MODES } from "../constants";
import { cn } from "../lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { DatePickerModal } from "./ui/CustomPickers";

import { translations } from "../translations";

interface LogListProps {
  logs: QSO[];
  userVersion: "FREE" | "PREMIUM";
  settings: UserSettings;
  onDeleteRequest: (id: string) => void;
  onDeleteMultipleRequest: (ids: string[]) => void;
  onEdit: (log: QSO) => void;
  onSelectionModeChange?: (isActive: boolean) => void;
  onExportRequest: (exportLogs: QSO[]) => void;
}

export const LogList: React.FC<LogListProps> = ({ 
  logs, userVersion, settings, onDeleteRequest, onDeleteMultipleRequest, onEdit, onSelectionModeChange, onExportRequest
}) => {
  const t = translations[settings.language || 'en'];
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedBands, setSelectedBands] = useState<Band[]>([]);
  const [selectedModes, setSelectedModes] = useState<Mode[]>([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isMultiSelectMode, setIsMultiSelectMode] = useState(false);
  const [isStartDatePickerOpen, setIsStartDatePickerOpen] = useState(false);
  const [isEndDatePickerOpen, setIsEndDatePickerOpen] = useState(false);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 400);

    return () => {
      clearTimeout(handler);
    };
  }, [search]);

  useEffect(() => {
    if (selectedIds.length > 0) {
      const remainingIds = selectedIds.filter(id => logs.some(log => log.id === id));
      if (remainingIds.length === 0) {
        setSelectedIds([]);
        setIsMultiSelectMode(false);
      } else if (remainingIds.length !== selectedIds.length) {
        setSelectedIds(remainingIds);
      }
    }
  }, [logs, selectedIds]);

  useEffect(() => {
    if (onSelectionModeChange) {
      onSelectionModeChange(isMultiSelectMode && selectedIds.length > 0);
    }
  }, [isMultiSelectMode, selectedIds.length, onSelectionModeChange]);

  const toggleBand = (band: Band) => {
    setSelectedBands(prev => 
      prev.includes(band) ? prev.filter(b => b !== band) : [...prev, band]
    );
  };

  const toggleMode = (mode: Mode) => {
    setSelectedModes(prev => 
      prev.includes(mode) ? prev.filter(m => m !== mode) : [...prev, mode]
    );
  };

  const toggleLogSelection = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = () => {
    if (selectedIds.length > 0) {
      onDeleteMultipleRequest(selectedIds);
    }
  };

  const cancelSelection = () => {
    setSelectedIds([]);
    setIsMultiSelectMode(false);
  };

  const handleSelectAll = () => {
    const allVisibleIds = filteredLogs.map(log => log.id);
    setSelectedIds(allVisibleIds);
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

  const parseDateForComparison = (dateStr: string) => {
    if (!dateStr) return 0;
    if (settings.dateFormat === 'DD/MM/YYYY') {
      const [d, m, y] = dateStr.split("/").map(Number);
      return new Date(y, m - 1, d).getTime();
    }
    return new Date(dateStr).getTime();
  };

  const filteredLogs = logs.filter(log => {
    const s = (debouncedSearch || "").toLowerCase();
    const matchesSearch = (log.callsign || "").toLowerCase().includes(s) || 
                         (log.myQth?.toLowerCase().includes(s) ?? false) ||
                         (log.date || "").toLowerCase().includes(s);
    
    const matchesBand = selectedBands.length === 0 || selectedBands.includes(log.band);
    const matchesMode = selectedModes.length === 0 || selectedModes.includes(log.mode);

    // Date Range filtering
    let matchesDateRange = true;
    if (startDate || endDate) {
      const logDate = parseDateForComparison(log.date);
      if (startDate) {
        matchesDateRange = matchesDateRange && (logDate >= parseDateForComparison(startDate));
      }
      if (endDate) {
        matchesDateRange = matchesDateRange && (logDate <= parseDateForComparison(endDate));
      }
    }
    
    return matchesSearch && matchesBand && matchesMode && matchesDateRange;
  });

  const isFiltering = search.length > 0 || selectedBands.length > 0 || selectedModes.length > 0 || startDate !== "" || endDate !== "";
  const displayLogs = isFiltering ? filteredLogs : filteredLogs.slice(0, 25);

  const handleExportTrigger = () => {
    const sourceLogs = selectedIds.length > 0 
      ? logs.filter(l => selectedIds.includes(l.id))
      : filteredLogs;
    onExportRequest(sourceLogs);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 pb-20">
      {/* Sticky Header with Search */}
      <div className="sticky top-0 z-20 bg-white dark:bg-slate-900/90 backdrop-blur-xl border-b border-slate-100 dark:border-slate-800 p-4 shadow-sm">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white flex-1 truncate">
              {t.nav.qsoLogsPageTitle}
            </h1>
            {userVersion === "PREMIUM" && settings.multiSelectEnabled && !isMultiSelectMode && logs.length > 0 && (
              <button 
                onClick={() => setIsMultiSelectMode(true)}
                className="text-[11px] font-black uppercase text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-3 py-1.5 rounded-xl hover:bg-blue-100 transition-colors"
              >
                SELECT
              </button>
            )}
            
            {!isMultiSelectMode && logs.length > 0 && (
              <button 
                onClick={handleExportTrigger}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                <Download size={20} />
              </button>
            )}

            {isMultiSelectMode && (
              <div className="flex items-center gap-2">
                <button 
                  onClick={handleSelectAll}
                  className="text-[11px] font-black uppercase text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-3 py-2 rounded-xl hover:bg-blue-100 transition-colors"
                >
                  ALL
                </button>
                <button 
                  onClick={cancelSelection}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            )}
            {!isMultiSelectMode && (
              <button 
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className={cn(
                  "p-2 rounded-xl transition-m3",
                  isFilterOpen || selectedBands.length > 0 || selectedModes.length > 0 || startDate || endDate
                    ? "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" 
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                )}
              >
                <div className="relative">
                  <Filter size={20} />
                  {(selectedBands.length > 0 || selectedModes.length > 0 || startDate || endDate) && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-blue-500 rounded-full border-2 border-white dark:border-slate-900" />
                  )}
                </div>
              </button>
            )}
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder={t.qso.searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl py-3 pl-10 pr-4 text-sm focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-white"
            />
          </div>

          <AnimatePresence>
            {isFilterOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden flex flex-col gap-3 pt-1"
              >
                {/* Date Range Selection */}
                <div className="flex flex-col gap-1.5">
                   <div className="flex items-center justify-between pl-1 pr-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.qso.dateRange}</span>
                    {(startDate || endDate) && (
                      <button onClick={() => { setStartDate(""); setEndDate(""); }} className="text-[10px] font-bold text-red-500 uppercase">{t.dashboard.clearFilter}</button>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setIsStartDatePickerOpen(true)}
                      className={cn(
                        "flex-1 flex items-center justify-between px-4 py-2.5 rounded-2xl text-[11px] font-bold transition-all border",
                        startDate ? "bg-blue-50 border-blue-200 text-blue-700 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-300" : "bg-slate-100 border-transparent text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                      )}
                    >
                      <span className="truncate">{startDate || t.qso.startDate}</span>
                      <Calendar size={14} className="flex-shrink-0 ml-2" />
                    </button>
                    <button 
                      onClick={() => setIsEndDatePickerOpen(true)}
                      className={cn(
                        "flex-1 flex items-center justify-between px-4 py-2.5 rounded-2xl text-[11px] font-bold transition-all border",
                        endDate ? "bg-blue-50 border-blue-200 text-blue-700 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-300" : "bg-slate-100 border-transparent text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                      )}
                    >
                      <span className="truncate">{endDate || t.qso.endDate}</span>
                      <Calendar size={14} className="flex-shrink-0 ml-2" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between pl-1 pr-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Band</span>
                    {selectedBands.length > 0 && (
                      <button onClick={() => setSelectedBands([])} className="text-[10px] font-bold text-blue-500 uppercase">{t.dashboard.clearFilter}</button>
                    )}
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                    {BANDS.map((band) => (
                      <button
                        key={band}
                        onClick={() => toggleBand(band)}
                        className={cn(
                          "px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-m3",
                          selectedBands.includes(band) 
                            ? "bg-blue-600 text-white" 
                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                        )}
                      >
                        {band}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between pl-1 pr-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Mode</span>
                    {selectedModes.length > 0 && (
                      <button onClick={() => setSelectedModes([])} className="text-[10px] font-bold text-teal-500 uppercase">{t.dashboard.clearFilter}</button>
                    )}
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                    {MODES.map((mode) => (
                      <button
                        key={mode}
                        onClick={() => toggleMode(mode)}
                        className={cn(
                          "px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-m3",
                          selectedModes.includes(mode) 
                            ? "bg-teal-600 text-white" 
                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                        )}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Log Items */}
      <div className="flex flex-col p-4 gap-3">
        {displayLogs.map((log) => (
          <motion.div
            layout
            key={log.id}
            className="group relative"
            onClick={() => isMultiSelectMode ? toggleLogSelection(log.id) : onEdit(log)}
          >
            <div className={cn(
              "bg-white dark:bg-slate-800/80 p-4 rounded-2xl border transition-all shadow-m3 flex items-center gap-4 active:scale-[0.98] cursor-pointer",
              isMultiSelectMode && selectedIds.includes(log.id) 
                ? "border-blue-600 dark:border-blue-500 ring-2 ring-blue-600/10" 
                : "border-slate-200 dark:border-slate-800/50"
            )}>
              {isMultiSelectMode ? (
                <div className="flex-shrink-0">
                   <div className={cn(
                     "w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all",
                     selectedIds.includes(log.id) 
                       ? "bg-blue-600 border-blue-600 shadow-lg shadow-blue-500/20" 
                       : "border-slate-200 dark:border-slate-700"
                   )}>
                      {selectedIds.includes(log.id) && (
                         <div className="w-2 h-2 bg-white rounded-full shadow-sm" />
                        )}
                   </div>
                </div>
              ) : null}
              
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-slate-900 dark:text-white truncate uppercase">{log.callsign}</h3>
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Clock size={10} />
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div className="flex gap-2 mt-1">
                  <span className="bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded text-[10px] font-bold uppercase">
                    {log.band}
                  </span>
                  <span className="bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 px-2 py-0.5 rounded text-[10px] font-bold">
                    {log.mode}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <div className="text-right">
                  <div className="text-sm font-bold text-slate-900 dark:text-white">{log.rstSent}/{log.rstRcvd}</div>
                  <div className="text-[10px] text-slate-400 uppercase tracking-tighter">RST</div>
                </div>

                {!isMultiSelectMode && (
                  <button 
                    onClick={(e) => { e.stopPropagation(); onDeleteRequest(log.id); }}
                    className="ml-2 p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg active:scale-90 transition-transform"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        ))}
        {displayLogs.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 gap-4 opacity-40">
             <Search size={64} className="text-slate-300" />
             <p className="text-center font-medium">{t.dashboard.noLogs}</p>
          </div>
        )}
      </div>

      <DatePickerModal 
        isOpen={isStartDatePickerOpen}
        onClose={() => setIsStartDatePickerOpen(false)}
        currentDate={startDate || formatDate(new Date())}
        onSelect={(dt) => setStartDate(formatDate(dt))}
        format={settings.dateFormat === 'DD/MM/YYYY' ? 'DD/MM/YYYY' : 'YYYY-MM-DD'}
        language={settings.language}
        modalId="LogListStartDatePicker"
      />

      <DatePickerModal 
        isOpen={isEndDatePickerOpen}
        onClose={() => setIsEndDatePickerOpen(false)}
        currentDate={endDate || formatDate(new Date())}
        onSelect={(dt) => setEndDate(formatDate(dt))}
        format={settings.dateFormat === 'DD/MM/YYYY' ? 'DD/MM/YYYY' : 'YYYY-MM-DD'}
        language={settings.language}
        modalId="LogListEndDatePicker"
      />

      {/* Bulk Delete Bar */}
      <AnimatePresence>
        {isMultiSelectMode && selectedIds.length > 0 && (
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            className="fixed bottom-24 left-4 right-4 z-40 bg-white dark:bg-slate-800 p-4 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-700 flex items-center justify-between"
          >
            <div className="flex flex-col">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{t.qso.selected}</span>
              <span className="text-xl font-black text-slate-900 dark:text-white leading-none">{selectedIds.length} {t.qso.records}</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleBulkDelete}
                className="p-3 bg-slate-100 dark:bg-red-900/40 text-red-600 rounded-2xl active:scale-90 transition-transform"
              >
                <Trash2 size={24} />
              </button>
              <button
                onClick={handleExportTrigger}
                className="p-3 bg-slate-100 dark:bg-blue-600 text-blue-600 dark:text-white rounded-2xl active:scale-90 transition-transform"
              >
                <Download size={24} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

