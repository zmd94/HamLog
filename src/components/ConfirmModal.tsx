import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { AlertCircle } from "lucide-react";
import { cn } from "../lib/utils";

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  isLoading?: boolean;
}

import { useModalRegistration } from "../lib/modalRegistry";

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = "Confirm",
  cancelText = "Cancel",
  isLoading = false
}) => {
  useModalRegistration(isOpen, onCancel, "ConfirmModal_" + title);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              e.stopPropagation();
              if (!isLoading) onCancel();
            }}
            className={cn(
              "absolute inset-0 bg-slate-900/60 backdrop-blur-sm",
              isLoading ? "cursor-wait" : "cursor-pointer"
            )}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="relative bg-white dark:bg-slate-800 w-full max-w-xs rounded-[32px] p-6 shadow-2xl flex flex-col items-center text-center gap-4 cursor-default"
          >
            <div className="w-14 h-14 rounded-2xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center text-red-500">
              {isLoading ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-8 h-8 border-4 border-red-500 border-t-transparent rounded-full"
                />
              ) : (
                <AlertCircle size={32} />
              )}
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">{title}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 font-medium leading-relaxed">{message}</p>
            </div>
            <div className="flex flex-col w-full gap-2 mt-2">
              {!isLoading && (
                <>
                  <button
                    onClick={onConfirm}
                    className="w-full py-4 rounded-2xl text-red-600 dark:text-red-500 font-black uppercase tracking-widest active:scale-95 transition-transform"
                  >
                    {confirmText}
                  </button>
                  <button
                    onClick={onCancel}
                    className="w-full py-4 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-black uppercase tracking-widest active:scale-95 transition-transform"
                  >
                    {cancelText}
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
