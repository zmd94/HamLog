import React, { useState, useEffect } from "react";
import { QSO, View } from "../types";
import { motion } from "motion/react";
import { Radio, Users, Activity, Clock, Clock3, Satellite, Sun, Zap, Info, Calendar, Trophy, ExternalLink, TrendingUp, Award } from "lucide-react";
import { format } from "date-fns";
import { cn } from "../lib/utils";
import { UserSettings } from "../types";
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface SolarData {
  sfi: number;
  sunspots: number;
  aindex: number;
  kindex: number;
  source: string;
  updated: string;
  calculatedconditions: {
    band: {
      _name: string;
      _time: string;
      __text: string;
    }[];
  } | any;
}

import { translations } from "../translations";

interface DashboardProps {
  logs: QSO[];
  userCallsign: string;
  avatarUrl: string;
  userVersion: "FREE" | "PREMIUM";
  settings: UserSettings;
  onViewChange: (view: View) => void;
  onEditLog: (id: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ logs, userCallsign, avatarUrl, userVersion, settings, onViewChange, onEditLog }) => {
  const t = translations[settings.language || 'en'];
  const [solarData, setSolarData] = useState<any>(null);
  const [isSolarLoading, setIsSolarLoading] = useState(true);
  const [contests, setContests] = useState<any[]>([]);
  const [isContestsLoading, setIsContestsLoading] = useState(true);

  useEffect(() => {
    // Initial load from cache to show data immediately (offline/PWA support)
    const cachedSolar = localStorage.getItem("solar_cache");
    if (cachedSolar) {
      try { const { data } = JSON.parse(cachedSolar); setSolarData(data); setIsSolarLoading(false); } catch (e) { /* ignore */ }
    }
    const cachedContests = localStorage.getItem("contests_cache");
    if (cachedContests) {
      try { const { data } = JSON.parse(cachedContests); setContests(data); setIsContestsLoading(false); } catch (e) { /* ignore */ }
    }

    const fetchSolar = async () => {
      // Don't fetch if not enabled or not Premium
      if (userVersion !== "PREMIUM" || !settings?.showSolarStatus) {
        setIsSolarLoading(false);
        return;
      }

      // Re-fetch only if cache is older than 3 hours
      if (cachedSolar) {
        try {
          const { timestamp } = JSON.parse(cachedSolar);
          if (Date.now() - timestamp < 3 * 60 * 60 * 1000) return;
        } catch (e) { /* ignore */ }
      }

      try {
        const response = await fetch("/api/solar");
        if (response.ok) {
          const data = await response.json();
          setSolarData(data);
          localStorage.setItem("solar_cache", JSON.stringify({ data, timestamp: Date.now() }));
        }
      } catch (error) {
        console.error("Dashboard: Solar fetch failed", error);
      } finally {
        setIsSolarLoading(false);
      }
    };

    const fetchContests = async () => {
      // Don't fetch if not enabled or not Premium
      if (userVersion !== "PREMIUM" || !settings?.showContestInfo) {
        setIsContestsLoading(false);
        return;
      }

      // Re-fetch only if cache is older than 12 hours
      if (cachedContests) {
        try {
          const { timestamp } = JSON.parse(cachedContests);
          if (Date.now() - timestamp < 12 * 60 * 60 * 1000) return;
        } catch (e) { /* ignore */ }
      }

      try {
        const response = await fetch("/api/contests");
        if (response.ok) {
          const data = await response.json();
          setContests(data);
          localStorage.setItem("contests_cache", JSON.stringify({ data, timestamp: Date.now() }));
        }
      } catch (error) {
        console.error("Dashboard: Contests fetch failed", error);
      } finally {
        setIsContestsLoading(false);
      }
    };

    fetchSolar();
    fetchContests();
  }, [userVersion, settings?.showSolarStatus, settings?.showContestInfo]);

  const summary = {
    totalQSOs: logs.length,
    todayQSOs: logs.filter(l => new Date(l.timestamp).toDateString() === new Date().toDateString()).length,
    lastActiveBand: logs[0]?.band || "N/A",
  };

  const COLORS = ['#1E3A8A', '#14B8A6', '#F59E0B', '#60A5FA', '#22D3EE', '#818CF8', '#F472B6'];

  const getDailyData = () => {
    const manualLogs = logs.filter(l => l.source === 'MANUAL');
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    return last7Days.map(date => {
      const count = manualLogs.filter(l => l.timestamp.startsWith(date)).length;
      return {
        date: new Date(date).toLocaleDateString([], { weekday: 'short' }),
        count
      };
    });
  };

  const dailyData = getDailyData();

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-m3">
          <p className="text-sm font-black text-slate-900 dark:text-white">{payload[0].value}</p>
        </div>
      );
    }
    return null;
  };

  const getWeeklyContests = () => {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 7);

    return contests.filter(c => {
      const start = new Date(c.start);
      // If it's a valid date, filter it. If not, include it anyway since the source is "weekly"
      if (isNaN(start.getTime())) return true;
      return start >= startOfWeek && start < endOfWeek;
    });
  };

  const weeklyContests = getWeeklyContests();
  const recentLogs = logs.slice(0, 2);

  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? t.dashboard.goodMorning : currentHour < 18 ? t.dashboard.goodAfternoon : t.dashboard.goodEvening;

  return (
    <div className="flex flex-col gap-6 p-6 pb-32">
      {/* Header */}
      <header className="flex items-center justify-between">
        <div className="flex flex-col gap-0.5">
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{greeting},</p>
          <h1 className="text-2xl font-extrabold tracking-tight text-blue-600 dark:text-blue-400">
            {userCallsign}
          </h1>
        </div>
        <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-blue-600 dark:border-blue-400 flex items-center justify-center text-blue-600 dark:text-blue-400 font-black italic text-sm overflow-hidden">
          {userVersion === "PREMIUM" && avatarUrl ? (
            <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          ) : (
            userCallsign === "NIL" ? "?" : userCallsign.substring(0, 2)
          )}
        </div>
      </header>
      
      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white dark:bg-slate-800 p-5 rounded-[20px] shadow-m3 border border-slate-200 dark:border-slate-800">
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">{t.dashboard.totalQso}</p>
          <p className="text-2xl font-extrabold text-blue-600 dark:text-blue-400">{summary.totalQSOs}</p>
        </div>

        <div className="bg-white dark:bg-slate-800 p-5 rounded-[20px] shadow-m3 border border-slate-200 dark:border-slate-800">
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">{t.dashboard.today}</p>
          <p className="text-2xl font-extrabold text-teal-500 dark:text-teal-400">+{summary.todayQSOs}</p>
        </div>
      </div>

      {/* Solar Status Section */}
      {userVersion === "PREMIUM" && settings?.showSolarStatus && (
        <section className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white uppercase tracking-tight">{t.dashboard.solarStatus}</h2>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-[20px] border border-slate-200 dark:border-slate-800 shadow-m3 overflow-hidden">
            {isSolarLoading ? (
              <div className="flex items-center justify-center py-8 gap-2">
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full"
                />
                <span className="text-sm text-slate-400 font-medium tracking-tight">{t.dashboard.fetchingPropagation}</span>
              </div>
            ) : solarData ? (
              <div className="w-full">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 dark:bg-slate-900/40 border-b border-slate-100 dark:border-slate-800">
                      <th className="px-4 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Band</th>
                      <th className="px-4 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-widest text-center">{t.dashboard.day}</th>
                      <th className="px-4 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-widest text-center">{t.dashboard.night}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.values(
                      (Array.isArray(solarData.calculatedconditions?.band) 
                        ? solarData.calculatedconditions.band 
                        : [solarData.calculatedconditions?.band]
                      ).filter(Boolean).reduce((acc: any, curr: any) => {
                        const name = curr['@_name'];
                        if (!acc[name]) acc[name] = { name, day: 'N/A', night: 'N/A' };
                        acc[name][curr['@_time']] = curr['#text'];
                        return acc;
                      }, {})
                    ).map((group: any, idx: number) => (
                      <tr key={idx} className="border-b border-slate-50 dark:border-slate-800/50 last:border-0">
                        <td className="px-4 py-3 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          {group.name}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={cn(
                            "text-[11px] font-bold uppercase px-2 py-1 rounded-lg",
                            group.day === 'Good' ? "bg-teal-50 dark:bg-teal-900/20 text-teal-600 dark:text-teal-400" : 
                            group.day === 'Fair' ? "bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400" : 
                            group.day === 'Poor' ? "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400" : 
                            "bg-slate-100 dark:bg-slate-700 text-slate-400"
                          )}>
                            {group.day}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={cn(
                            "text-[11px] font-bold uppercase px-2 py-1 rounded-lg",
                            group.night === 'Good' ? "bg-teal-50 dark:bg-teal-900/20 text-teal-600 dark:text-teal-400" : 
                            group.night === 'Fair' ? "bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400" : 
                            group.night === 'Poor' ? "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400" : 
                            "bg-slate-100 dark:bg-slate-700 text-slate-400"
                          )}>
                            {group.night}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex items-center justify-center py-8 gap-2 text-slate-400">
                <Info size={16} />
                <span className="text-sm font-medium">{t.dashboard.dataUnavailable}</span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Contest Info Section */}
      {userVersion === "PREMIUM" && settings?.showContestInfo && (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white uppercase tracking-tight">{t.dashboard.contestInfo}</h2>
            <button 
              onClick={() => onViewChange("contests")}
              className="text-indigo-600 text-sm font-semibold active:opacity-60 transition-opacity"
            >
              {t.dashboard.viewAll}
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {isContestsLoading ? (
               <div className="bg-white dark:bg-slate-800 rounded-[20px] p-8 border border-slate-200 dark:border-slate-800 shadow-m3 flex items-center justify-center gap-2">
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full"
                  />
                  <span className="text-sm text-slate-400 font-medium tracking-tight">{t.dashboard.syncingCalendar}</span>
               </div>
            ) : weeklyContests.length > 0 ? (
              weeklyContests.slice(0, 3).map((contest: any, idx: number) => {
                const startDate = new Date(contest.start);
                const isInvalidStart = isNaN(startDate.getTime());
                
                return (
                  <motion.div 
                    key={idx}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.1 }}
                    className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-m3"
                  >
                    <div className="flex gap-4">
                      {/* Date Icon Badge */}
                      <div className="flex-shrink-0 flex flex-col items-center justify-center w-12 h-14 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-800/50">
                        <span className="text-[10px] font-bold text-slate-400 uppercase leading-none mb-1">
                          {contest.primaryMonth || "???"}
                        </span>
                        <span className="text-xl font-extrabold text-slate-900 dark:text-white leading-none">
                          {contest.primaryDay || "?"}
                        </span>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start gap-2">
                          <h3 className="font-bold text-slate-900 dark:text-white text-sm leading-tight mb-2 uppercase truncate">
                            {contest.name}
                          </h3>
                        </div>
                        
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
              <div className="bg-white dark:bg-slate-800 rounded-[20px] p-8 border border-slate-200 dark:border-slate-800 shadow-m3 text-center text-slate-400">
                 <Trophy size={24} className="mx-auto mb-2 opacity-20" />
                 <p className="text-sm font-medium">{t.dashboard.noUpcomingContests}</p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Daily QSOs Chart - ONLY for Free Users */}
      {userVersion === "FREE" && (
        <section className="bg-white dark:bg-slate-800 p-6 rounded-[24px] border border-slate-200 dark:border-slate-800 shadow-m3">
          <h3 className="text-sm font-extrabold text-slate-800 dark:text-white mb-6 uppercase tracking-wider flex items-center gap-2">
            <Activity size={18} className="text-blue-500" />
            {t.dashboard.dailyQso}
          </h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyData}>
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3B82F6" stopOpacity={1}/>
                    <stop offset="100%" stopColor="#2563EB" stopOpacity={0.8}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 600, fill: '#94A3B8' }} 
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(59, 130, 246, 0.05)' }}
                  content={<CustomTooltip />}
                />
                <Bar dataKey="count" radius={[8, 8, 4, 4]}>
                  {dailyData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* Recent Activity */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white uppercase tracking-tight">{t.dashboard.recentLogs}</h2>
          <button 
            onClick={() => onViewChange("logs")}
            className="text-blue-600 text-sm font-semibold active:opacity-60 transition-opacity"
          >
            {t.dashboard.viewAll}
          </button>
        </div>

        <div className="flex flex-col gap-3">
          {recentLogs.map((log, index) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              key={log.id}
              onClick={() => onEditLog(log.id)}
              className="flex items-center gap-4 bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-m3 cursor-pointer active:scale-95 transition-transform"
            >
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-slate-900 dark:text-white truncate">{log.callsign}</h3>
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
              <div className="text-right">
                <div className="text-sm font-bold text-slate-900 dark:text-white">{log.rstSent}/{log.rstRcvd}</div>
                <div className="text-[10px] text-slate-400 uppercase tracking-tighter">RST</div>
              </div>
            </motion.div>
          ))}
          {recentLogs.length === 0 && (
            <div className="text-center py-8 text-slate-400">{t.dashboard.noLogs}</div>
          )}
        </div>
      </section>
    </div>
  );
};
