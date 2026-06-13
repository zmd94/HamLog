import React from "react";
import { LayoutDashboard, List, BarChart3, Settings as SettingsIcon, Plus, Phone } from "lucide-react";
import { View } from "../types";
import { cn } from "../lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { translations, Language } from "../translations";

interface BottomNavProps {
  currentView: View;
  userVersion: "FREE" | "PREMIUM";
  onViewChange: (view: View) => void;
  hideFab?: boolean;
  language: Language;
  onContactClick?: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentView, userVersion, onViewChange, hideFab, language, onContactClick }) => {
  const t = translations[language || 'en'];
  const tabs = [
    { id: "dashboard", icon: LayoutDashboard, label: t.nav.home },
    { id: "logs", icon: List, label: t.nav.logs },
    { id: "stats", icon: BarChart3, label: t.nav.stats, premium: true },
    { id: "settings", icon: SettingsIcon, label: t.nav.settings }
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[100]">
      {/* FAB */}
      <AnimatePresence>
        {!hideFab && currentView !== "add" && currentView !== "export" && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => {
              if (currentView === "settings") {
                onContactClick?.();
              } else {
                onViewChange("add");
              }
            }}
            className={cn(
              "absolute -top-16 right-4 w-14 h-14 rounded-2xl flex items-center justify-center transition-m3",
              currentView === "settings"
                ? "bg-teal-600 hover:bg-teal-700 text-white shadow-fab-teal"
                : "bg-amber-500 hover:bg-amber-600 text-white shadow-fab"
            )}
          >
            {currentView === "settings" ? <Phone size={24} /> : <Plus size={28} />}
          </motion.button>
        )}
      </AnimatePresence>

      {/* Nav Bar */}
      <nav className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 pb-safe shadow-lg">
        <div className="flex justify-around items-center h-16 max-w-lg mx-auto">
          {tabs.map((tab) => {
            const isActive = currentView === tab.id;
            const Icon = tab.icon;
            const isPremiumDisabled = tab.premium && userVersion === "FREE";
            
            return (
              <button
                key={tab.id}
                onClick={() => onViewChange(tab.id as View)}
                className={cn(
                  "flex flex-col items-center justify-center w-full h-full relative transition-m3",
                  isActive ? "text-blue-600 dark:text-blue-400" : "text-slate-500 dark:text-slate-400",
                  isPremiumDisabled && "opacity-40 blur-[0.6px]"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTabBadge"
                    className="absolute inset-x-4 top-1 h-1 bg-blue-600 dark:bg-blue-400 rounded-full"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <Icon size={22} className={cn("mb-1 transition-transform", isActive && "scale-110")} />
                <span className="text-[10px] font-medium uppercase tracking-wider">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
