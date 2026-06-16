import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ShieldAlert, Database, HelpCircle, HardDrive, Check } from "lucide-react";
import { Language, translations } from "../translations";
import { useModalRegistration } from "../lib/modalRegistry";

interface AcknowledgeModalProps {
  language: Language;
  currentView?: string;
}

export const AcknowledgeModal: React.FC<AcknowledgeModalProps> = ({ language, currentView }) => {
  const [isOpen, setIsOpen] = useState(false);
  const lastViewRef = useRef<string | null>(null);

  const activeLang = language || "en";
  const t = translations[activeLang]?.friendlyWarning || translations.en.friendlyWarning;

  useEffect(() => {
    if (currentView === "add" || currentView === "settings") {
      const viewChanged = currentView !== lastViewRef.current;
      lastViewRef.current = currentView;

      if (viewChanged) {
        const acknowledged = localStorage.getItem("hamlog_warning_acknowledged") === "true";
        const acknowledgedLang = localStorage.getItem("hamlog_warning_acknowledged_lang");
        
        if (!acknowledged || acknowledgedLang !== activeLang) {
          // Small initial delay of 500ms when visiting the page
          const timer = setTimeout(() => {
            setIsOpen(true);
          }, 500);
          return () => clearTimeout(timer);
        }
      }
    } else {
      lastViewRef.current = currentView || null;
    }
  }, [currentView, activeLang]);

  useModalRegistration(isOpen, () => {
    // Esc/dismiss block: Do nothing. Must click ACKNOWLEDGE to dismiss.
  }, "AcknowledgeModal");

  const handleAcknowledge = () => {
    localStorage.setItem("hamlog_warning_acknowledged", "true");
    localStorage.setItem("hamlog_warning_acknowledged_lang", activeLang);
    setIsOpen(false);
    
    // Dispatch a custom event to notify PwaInstallModal that warning has been acknowledged
    // so it can trigger its display with a few seconds of buffer delay
    window.dispatchEvent(new CustomEvent("warningAcknowledged"));
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[260] flex items-center justify-center p-4">
          {/* Backdrop with elegant blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-950/70 backdrop-blur-md cursor-default"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 15 }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            onClick={(e) => e.stopPropagation()}
            className="relative bg-white dark:bg-slate-900 w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-y-auto max-h-[90vh] border border-slate-100 dark:border-slate-800"
            id="friendly-warning-modal-card"
          >
            {/* Ambient Background Glow Accent */}
            <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-amber-500/10 via-amber-500/0 to-transparent pointer-events-none" />

            <div className="p-6 sm:p-8 flex flex-col gap-6 relative">
              {/* Icon & Title */}
              <div className="flex flex-col items-center text-center mt-3 gap-4">
                <div className="relative">
                  <div className="absolute inset-0 rounded-3xl bg-amber-500/25 blur-xl animate-pulse" />
                  <div className="relative w-16 h-16 rounded-2xl bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 flex items-center justify-center text-amber-600 dark:text-amber-400">
                    <ShieldAlert size={32} strokeWidth={2.2} />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <h3 id="friendly-warning-title" className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-tight uppercase tracking-tight">
                    {t.storageTitle}
                  </h3>
                </div>
              </div>

              {/* Informative Content Block */}
              <div className="flex flex-col gap-4 text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                <div className="flex gap-3 items-start bg-slate-50 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <HardDrive className="text-slate-400 shrink-0 mt-0.5" size={18} />
                  <p id="friendly-warning-description">{t.storageDescription}</p>
                </div>

                <div className="flex gap-3 items-start bg-amber-50/50 dark:bg-amber-950/20 p-4 rounded-2xl border border-amber-100/50 dark:border-amber-900/30">
                  <Database className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" size={18} />
                  <p id="friendly-warning-backup-notice" className="font-medium text-slate-800 dark:text-slate-200">
                    {t.backupNotice}
                  </p>
                </div>
              </div>

              {/* Acknowledge Button */}
              <div className="flex flex-col gap-3 pt-2">
                <button
                  id="acknowledge-warning-btn"
                  onClick={handleAcknowledge}
                  className="w-full py-4 rounded-2xl bg-amber-600 active:scale-[0.98] hover:bg-amber-700 text-white font-extrabold text-sm tracking-widest shadow-md shadow-amber-500/10 hover:shadow-lg hover:shadow-amber-500/20 active:shadow-none flex items-center justify-center gap-2.5 transition-all cursor-pointer border-0 uppercase"
                >
                  <Check size={18} strokeWidth={3} />
                  <span id="friendly-warning-acknowledge-text">{t.acknowledgeBtn}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
