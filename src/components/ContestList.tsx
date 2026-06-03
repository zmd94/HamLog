import React, { useState, useEffect } from "react";
import { Search, Filter, Calendar, Trophy, ExternalLink, Radio, Zap, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";
import { UserSettings } from "../types";
import { translations } from "../translations";
import { BANDS } from "../constants";

const freqEquivalents: { [key: string]: string[] } = {
  "160m": ["1.8", "160", "160m"],
  "80m": ["3.5", "3.8", "80", "80m"],
  "40m": ["7", "40", "40m"],
  "30m": ["10.1", "30", "30m"],
  "20m": ["14", "20", "20m"],
  "17m": ["18", "17", "17m"],
  "15m": ["21", "15", "15m"],
  "12m": ["24", "12", "12m"],
  "10m": ["28", "29", "10", "10m"],
  "6m": ["50", "52", "54", "6", "6m"],
  "2m": ["144", "146", "2", "2m"],
  "70cm": ["430", "432", "440", "70", "70cm"]
};

const matchMode = (contestMode: string = "", filterMode: string) => {
  const cm = contestMode.toUpperCase();
  const fm = filterMode.toUpperCase();
  
  if (fm === "CW") {
    return cm.includes("CW");
  }
  
  if (["SSB", "AM", "FM"].includes(fm)) {
    return cm.includes("PHONE") || cm.includes("PH") || cm.includes("SSB") || cm.includes("AM") || cm.includes("FM") || cm.includes("ALL");
  }
  
  if (["DIGI", "FT8", "FT4", "RTTY", "PSK31"].includes(fm)) {
    return cm.includes("DIGITAL") || cm.includes("DIGI") || cm.includes("DIG") || cm.includes("DG") || cm.includes("RTTY") || cm.includes("PSK") || cm.includes("FT8") || cm.includes("FT4") || cm.includes("ALL");
  }
  
  return cm.includes(fm);
};

const matchBand = (contestBands: string = "", filterBand: string, contestName: string = "") => {
  const cb = contestBands.toLowerCase().trim();
  const fb = filterBand.toLowerCase().trim();
  const cnLow = contestName.toLowerCase();
  
  const equivs = freqEquivalents[fb] || [fb];
  const tokens = cb.split(/[\s,/\-]+/);
  
  const isHF = ["160m", "80m", "40m", "30m", "20m", "17m", "15m", "12m", "10m"].includes(fb);
  const isVHFUHF = ["6m", "2m", "70cm"].includes(fb);
  
  if (cb.includes("all") || cb.includes("hf")) {
    if (isHF) return true;
  }
  
  if (cb.includes("vhf") || cb.includes("uhf")) {
    if (isVHFUHF) return true;
  }
  
  if (cb.includes("-")) {
    if (cb.includes("80-10") || cb.includes("80m-10m")) {
      if (["80m", "40m", "20m", "15m", "10m"].includes(fb)) return true;
    }
    if (cb.includes("160-10") || cb.includes("160m-10m")) {
      if (["160m", "80m", "40m", "20m", "15m", "10m"].includes(fb)) return true;
    }
    if (cb.includes("160-20") || cb.includes("160m-20m")) {
      if (["160m", "80m", "40m", "20m"].includes(fb)) return true;
    }
  }
  
  for (const eq of equivs) {
    const esc = eq.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`(?<!\\d)${esc}(?!\\d)`, 'i');
    if (regex.test(cb)) {
      return true;
    }
  }
  
  for (const eq of equivs) {
    const esc = eq.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`(?<!\\d)${esc}(?!\\d)`, 'i');
    if (regex.test(cnLow)) {
      return true;
    }
  }
  
  return false;
};

interface Contest {
  name: string;
  start: string;
  rawDate?: string;
  displayDate?: string;
  primaryMonth?: string;
  primaryDay?: string;
  end: string;
  mode: string;
  bands: string;
  rules: string;
}

interface ContestListProps {
  onBack: () => void;
  settings: UserSettings;
}

export const ContestList: React.FC<ContestListProps> = ({ onBack, settings }) => {
  const t = translations[settings.language || 'en'];
  const [contests, setContests] = useState<Contest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedModes, setSelectedModes] = useState<string[]>([]);
  const [selectedBands, setSelectedBands] = useState<string[]>([]);

  useEffect(() => {
    // Initial load from cache
    const cached = localStorage.getItem("contests_cache");
    if (cached) {
      try {
        const { data } = JSON.parse(cached);
        setContests(Array.isArray(data) ? data : [data]);
        setIsLoading(false);
      } catch (e) { /* ignore */ }
    }

    const fetchContests = async () => {
      try {
        const response = await fetch("/api/contests");
        if (response.ok) {
          const data = await response.json();
          setContests(Array.isArray(data) ? data : [data]);
          localStorage.setItem("contests_cache", JSON.stringify({ data, timestamp: Date.now() }));
        }
      } catch (error) {
        console.error("ContestList: Fetch failed", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchContests();
  }, []);

  const modes = ["SSB", "CW", "DIGI", "RTTY", "AM", "FM"];

  const filteredContests = contests.filter(c => {
    const s = search.toLowerCase();
    const nameMatch = c.name.toLowerCase().includes(s);
    
    // Advanced mode matching
    const modeMatch = selectedModes.length === 0 || selectedModes.some(m => 
      matchMode(c.mode, m)
    );

    // Advanced band logic
    const bandMatch = selectedBands.length === 0 || selectedBands.some(b => 
      matchBand(c.bands, b, c.name)
    );

    return nameMatch && modeMatch && bandMatch;
  });

  const sortedAndFilteredContests = [...filteredContests].sort((a, b) => {
    const timeA = new Date(a.start).getTime();
    const timeB = new Date(b.start).getTime();
    const isAInvalid = isNaN(timeA);
    const isBInvalid = isNaN(timeB);
    if (isAInvalid && isBInvalid) return 0;
    if (isAInvalid) return 1;
    if (isBInvalid) return -1;
    return timeA - timeB;
  });

  const toggleMode = (m: string) => {
    setSelectedModes(prev => prev.includes(m) ? prev.filter(x => x !== m) : [...prev, m]);
  };

  const toggleBand = (b: string) => {
    setSelectedBands(prev => prev.includes(b) ? prev.filter(x => x !== b) : [...prev, b]);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 pb-20">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white dark:bg-slate-900/90 backdrop-blur-xl border-b border-slate-100 dark:border-slate-800 p-4 shadow-sm">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <button onClick={onBack} className="p-2 -ml-2 text-slate-500 hover:bg-slate-100 rounded-xl transition-colors">
              <X size={20} />
            </button>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white flex-1 truncate">
              {t.dashboard.contestInfo}
            </h1>
            <button 
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={cn(
                "p-2 rounded-xl transition-m3",
                isFilterOpen || selectedModes.length > 0 || selectedBands.length > 0
                  ? "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" 
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
              )}
            >
              <div className="relative">
                <Filter size={20} />
                {(selectedModes.length > 0 || selectedBands.length > 0) && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-blue-500 rounded-full border-2 border-white dark:border-slate-900" />
                )}
              </div>
            </button>
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder={t.dashboard.searchContestPlaceholder}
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
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between pl-1 pr-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1 font-sans">Mode</span>
                    {selectedModes.length > 0 && (
                      <button onClick={() => setSelectedModes([])} className="text-[10px] font-bold text-teal-500 uppercase">{t.dashboard.clearFilter}</button>
                    )}
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar col-span-2">
                    {modes.map((m) => (
                      <button
                        key={m}
                        onClick={() => toggleMode(m)}
                        className={cn(
                          "px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-m3",
                          selectedModes.includes(m) 
                            ? "bg-teal-600 text-white" 
                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                        )}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 pb-2">
                  <div className="flex items-center justify-between pl-1 pr-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1 font-sans">{t.dashboard.band}</span>
                    {selectedBands.length > 0 && (
                      <button onClick={() => setSelectedBands([])} className="text-[10px] font-bold text-blue-500 uppercase">{t.dashboard.clearFilter}</button>
                    )}
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                    {BANDS.map((b) => (
                      <button
                        key={b}
                        onClick={() => toggleBand(b)}
                        className={cn(
                          "px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-m3",
                          selectedBands.includes(b) 
                            ? "bg-blue-600 text-white" 
                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                        )}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* List */}
      <div className="flex flex-col p-4 gap-3">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
             <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full"
              />
              <p className="text-sm text-slate-400 font-medium italic">{t.dashboard.syncingCalendar}</p>
          </div>
        ) : sortedAndFilteredContests.length > 0 ? (
          sortedAndFilteredContests.map((contest, idx) => {
            const startDate = new Date(contest.start);
            const isInvalidStart = isNaN(startDate.getTime());

            return (
              <motion.div
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx * 0.05, 0.5) }}
                key={idx}
                className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-m3"
              >
                <div className="flex gap-4">
                  <div className="flex-shrink-0 flex flex-col items-center justify-center w-12 h-14 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-800/50">
                    <span className="text-[10px] font-bold text-slate-400 uppercase leading-none mb-1">
                      {contest.primaryMonth || "???"}
                    </span>
                    <span className="text-xl font-extrabold text-slate-900 dark:text-white leading-none">
                      {contest.primaryDay || "?"}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm leading-tight mb-2 uppercase truncate">
                      {contest.name}
                    </h3>
                    
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                        <Calendar size={12} className="text-slate-400" />
                        <span className="font-medium">
                          {contest.displayDate || contest.rawDate || contest.start}
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex gap-1.5 overflow-hidden">
                          <span className="bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 px-2 py-0.5 rounded text-[10px] font-bold uppercase truncate max-w-[80px]">
                            {contest.mode || "All"}
                          </span>
                          {contest.bands && contest.bands !== "N/A" && (
                            <span className="bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded text-[10px] font-bold uppercase truncate max-w-[120px]">
                              {contest.bands}
                            </span>
                          )}
                        </div>

                        <a 
                          href={contest.rules} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex-shrink-0 flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all active:scale-95 shadow-sm"
                        >
                          {t.dashboard.more}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center py-20 gap-4 opacity-40">
             <Trophy size={64} className="text-slate-300" />
             <p className="text-center font-medium">{t.dashboard.noContestResults}</p>
          </div>
        )}
      </div>
    </div>
  );
};
