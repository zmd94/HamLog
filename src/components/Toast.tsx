import React, { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle2, Info, AlertCircle } from "lucide-react";

export type ToastType = "success" | "info" | "error";

interface ToastProps {
  message: string;
  type?: ToastType;
  isVisible: boolean;
  onHide: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, type = "success", isVisible, onHide }) => {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(onHide, 3000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onHide]);

  const icons = {
    success: <CheckCircle2 size={18} className="text-teal-500" />,
    info: <Info size={18} className="text-blue-500" />,
    error: <AlertCircle size={18} className="text-red-500" />,
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, x: "-50%", y: 50, scale: 0.8 }}
          animate={{ opacity: 1, x: "-50%", y: 0, scale: 1 }}
          exit={{ opacity: 0, x: "-50%", scale: 0.8 }}
          className="fixed bottom-24 left-1/2 z-[110] min-w-[200px]"
        >
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-6 py-3 shadow-xl flex items-center gap-3 max-w-[90vw]">
             <div className="shrink-0">{icons[type]}</div>
             <span className="text-sm font-bold text-slate-800 dark:text-white leading-tight">{message}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
