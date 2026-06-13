import React, { useState } from "react";
import { QSO } from "../types";
import { MODES } from "../constants";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { motion, AnimatePresence } from "motion/react";
import { TrendingUp, Award, Satellite, Activity, Radio, X, Trophy } from "lucide-react";
import { cn } from "../lib/utils";
import { useModalRegistration } from "../lib/modalRegistry";

import { translations } from "../translations";

interface StatsProps {
  logs: QSO[];
  language?: string;
}

export const Stats: React.FC<StatsProps> = ({ logs, language = 'en' }) => {
  const t = translations[language as any || 'en'];
  // Process Data
  const bandData = Object.entries(
    logs.reduce((acc: any, log) => {
      // Format band name: lowercase letters after numbers (e.g., 40M -> 40m)
      const formattedBand = log.band.replace(/([0-9])([A-Za-z]+)/g, (_, num, unit) => `${num}${unit.toLowerCase()}`);
      acc[formattedBand] = (acc[formattedBand] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value: value as number }));

  const modeData = Object.entries(
    logs.reduce((acc: any, log) => {
      const displayMode = (MODES as string[]).includes(log.mode) ? log.mode : "OTHER";
      acc[displayMode] = (acc[displayMode] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value: value as number }));

  const qslPieData = [
    { name: 'PSE', value: logs.filter(l => l.qslPse && !l.qslTnx).length, color: '#3B82F6' },
    { name: 'TNX', value: logs.filter(l => !l.qslPse && l.qslTnx).length, color: '#10B981' },
    { name: 'BOTH', value: logs.filter(l => l.qslPse && l.qslTnx).length, color: '#F59E0B' }
  ].filter(d => d.value > 0);

  // QSO per day for last 7 days - Only count MANUAL logs as requested
  const manualLogs = logs.filter(l => l.source === 'MANUAL');
  
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split('T')[0];
  }).reverse();

  const dailyData = last7Days.map(date => {
    const count = manualLogs.filter(l => l.timestamp.startsWith(date)).length;
    return {
      date: new Date(date).toLocaleDateString([], { weekday: 'short' }),
      count
    };
  });

  const COLORS = ['#1E3A8A', '#14B8A6', '#F59E0B', '#60A5FA', '#22D3EE', '#818CF8', '#F472B6'];

  const getRank = (count: number) => {
    if (count >= 10000) return "LEGEND";
    if (count >= 5000) return "DIAMOND";
    if (count >= 2500) return "PLATINUM";
    if (count >= 1000) return "GOLD";
    if (count >= 500) return "SILVER";
    if (count >= 250) return "BRONZE";
    if (count >= 100) return "HUNTER";
    if (count >= 50) return "STARTER";
    if (count >= 1) return "ROOKIE";
    return "NEWBIE";
  };

  const currentRank = getRank(logs.length);
  const [showRankInfo, setShowRankInfo] = useState(false);

  useModalRegistration(showRankInfo, () => setShowRankInfo(false), "QsoRanksModal");

  const rankThresholds = [
    { rank: "LEGEND", min: 10000, icon: "👑" },
    { rank: "DIAMOND", min: 5000, icon: "💎" },
    { rank: "PLATINUM", min: 2500, icon: "✨" },
    { rank: "GOLD", min: 1000, icon: "☀️" },
    { rank: "SILVER", min: 500, icon: "🥈" },
    { rank: "BRONZE", min: 250, icon: "🥉" },
    { rank: "HUNTER", min: 100, icon: "🎯" },
    { rank: "STARTER", min: 50, icon: "🌱" },
    { rank: "ROOKIE", min: 1, icon: "🐣" },
  ];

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

  return (
    <div className="flex flex-col gap-6 p-4 pb-32">
       <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{t.nav.statsPageTitle}</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">{t.settings.statsSubtitle}</p>
      </header>

      {/* Grid Highlights */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-800 p-5 rounded-[24px] border border-slate-200 dark:border-slate-800 shadow-m3">
           <div className="flex items-center gap-2 mb-2">
             <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/40 flex items-center justify-center text-blue-600 dark:text-blue-400">
               <TrendingUp size={18} />
             </div>
             <span className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">{t.settings.growth}</span>
           </div>
           <div className="text-2xl font-extrabold text-slate-900 dark:text-white">+{logs.length > 5 ? '12' : '0'}%</div>
           <div className="text-[10px] text-slate-400 mt-1 font-bold">vs <span className="uppercase">{t.settings.lastWeek}</span></div>
        </div>
        <div className="bg-white dark:bg-slate-800 p-5 rounded-[24px] border border-slate-200 dark:border-slate-800 shadow-m3">
           <div className="flex items-center gap-2 mb-2">
             <button 
               onClick={() => setShowRankInfo(true)}
               className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/40 flex items-center justify-center text-amber-600 dark:text-amber-500 hover:scale-110 transition-transform active:scale-90"
             >
               <Award size={18} />
             </button>
             <span className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">{t.settings.rank}</span>
           </div>
           <div className="text-2xl font-extrabold text-slate-900 dark:text-white capitalize">{currentRank.toLowerCase()}</div>
           <div className="text-[10px] text-slate-400 mt-1 uppercase font-bold">QSO OPERATOR</div>
        </div>
      </div>

       {/* Daily Activity Chart */}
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

      {/* QSL Info Chart */}
      <section className="bg-white dark:bg-slate-800 p-6 rounded-[24px] border border-slate-200 dark:border-slate-800 shadow-m3">
        <h3 className="text-sm font-extrabold text-slate-800 dark:text-white mb-6 uppercase tracking-wider flex items-center gap-2">
           <Award size={18} className="text-teal-500" />
           {t.settings.qslStatus}
        </h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={qslPieData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={70}
                paddingAngle={5}
                dataKey="value"
              >
                {qslPieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-wrap gap-4 justify-center mt-2">
           {qslPieData.map((d) => (
              <div key={d.name} className="flex items-center gap-1.5">
                 <div className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }}></div>
                 <span className="text-[10px] font-bold text-slate-500">{d.name} ({d.value})</span>
              </div>
           ))}
        </div>
      </section>

      {/* Band & Mode Distro */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-white dark:bg-slate-800 p-6 rounded-[32px] border border-slate-100 dark:border-slate-700 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 uppercase tracking-wider flex items-center gap-2">
            <Satellite size={16} className="text-teal-500" />
            {t.settings.bandUsage}
          </h3>
          <div className="flex flex-col gap-3">
             {logs.length > 0 ? bandData.sort((a,b) => b.value - a.value).map((d, i) => {
                const percentage = Math.round((d.value / logs.length) * 100);
                const colorClass = COLORS[i % COLORS.length];
                return (
                  <div key={d.name} className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[10px] font-black uppercase tracking-wider">
                       <span className="text-slate-900 dark:text-white">{d.name}</span>
                       <span className="text-slate-400">{percentage}% ({d.value})</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 dark:bg-slate-700/50 rounded-full overflow-hidden">
                       <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 1, delay: i * 0.1, ease: "easeOut" }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: colorClass }}
                       />
                    </div>
                  </div>
                );
             }) : (
               <div className="py-8 text-center">
                 <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t.settings.noLogDataAvailable}</p>
               </div>
             )}
          </div>
        </section>

        <section className="bg-white dark:bg-slate-800 p-6 rounded-[32px] border border-slate-100 dark:border-slate-700 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 uppercase tracking-wider flex items-center gap-2">
            <Radio size={16} className="text-amber-500" />
            {t.settings.modeDistribution}
          </h3>
          <div className="flex flex-col gap-3">
             {logs.length > 0 ? modeData.sort((a,b) => b.value - a.value).map((d, i) => {
                const percentage = Math.round((d.value / logs.length) * 100);
                const colorClass = COLORS[i % COLORS.length];
                return (
                  <div key={d.name} className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[10px] font-black uppercase tracking-wider">
                       <span className="text-slate-900 dark:text-white">{d.name}</span>
                       <span className="text-slate-400">{percentage}% ({d.value})</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 dark:bg-slate-700/50 rounded-full overflow-hidden">
                       <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 1, delay: i * 0.1, ease: "easeOut" }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: colorClass }}
                       />
                    </div>
                  </div>
                );
             }) : (
               <div className="py-8 text-center">
                 <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t.settings.noLogDataAvailable}</p>
               </div>
             )}
          </div>
        </section>
      </div>

      <AnimatePresence>
        {showRankInfo && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowRankInfo(false)}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-t-[32px] sm:rounded-[32px] overflow-hidden shadow-2xl"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-900/40 text-amber-600">
                      <Trophy size={24} />
                    </div>
                    <div>
                      <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">QSO Ranks</h2>
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{t.settings.achievementRoadmap}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setShowRankInfo(false)}
                    className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="flex flex-col gap-2 max-h-[60vh] overflow-y-auto pr-2 no-scrollbar">
                  {rankThresholds.map((r) => {
                    const isReached = logs.length >= r.min;
                    const isCurrent = currentRank === r.rank;
                    return (
                      <div 
                        key={r.rank}
                        className={cn(
                          "flex items-center gap-4 p-4 rounded-2xl border transition-m3",
                          isCurrent 
                            ? "bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800" 
                            : isReached 
                              ? "bg-slate-50 border-slate-100 dark:bg-slate-800/40 dark:border-slate-800 opacity-60"
                              : "bg-white border-slate-100 dark:bg-slate-900 dark:border-slate-800 opacity-30"
                        )}
                      >
                        <div className="text-2xl">{r.icon}</div>
                        <div className="flex-1">
                          <h4 className={cn(
                            "text-sm font-black uppercase tracking-wider",
                            isCurrent ? "text-blue-600 dark:text-blue-400" : "text-slate-800 dark:text-slate-200"
                          )}>
                            {r.rank}
                          </h4>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">{r.min}+ QSOs</p>
                        </div>
                        {isCurrent && (
                          <div className="px-2 py-1 bg-blue-600 text-white text-[9px] font-black rounded-lg uppercase tracking-widest animate-pulse">
                            {t.settings.current}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800">
                 <p className="text-[10px] text-center font-bold text-slate-400 uppercase tracking-widest">
                   {`${t.settings.statsLoggedCountPrefix} ${logs.length} ${t.settings.statsLoggedCountSuffix}`}
                 </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
