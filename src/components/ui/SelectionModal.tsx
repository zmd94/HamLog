import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../../lib/utils";
import { useModalRegistration } from "../../lib/modalRegistry";

interface SelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  options: { label: string; value: string }[] | string[];
  selectedValue: string;
  onSelect: (value: any) => void;
  renderLabel?: (value: string) => React.ReactNode;
}

export const SelectionModal: React.FC<SelectionModalProps> = ({
  isOpen,
  onClose,
  title,
  options,
  selectedValue,
  onSelect,
  renderLabel
}) => {
  useModalRegistration(isOpen, onClose, "SelectionModal_" + title);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-white dark:bg-slate-800 w-full max-w-xs rounded-[32px] overflow-hidden flex flex-col max-h-[70vh] shadow-2xl border border-slate-200 dark:border-slate-700"
          >
            <div className="p-5 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50">
              <h3 className="font-black uppercase tracking-widest text-[10px] text-slate-400">{title}</h3>
            </div>
            <div className="flex-1 overflow-y-auto py-2 no-scrollbar">
              {options.map((opt) => {
                const label = typeof opt === "string" ? opt : opt.label;
                const value = typeof opt === "string" ? opt : opt.value;
                return (
                  <button
                    key={value}
                    onClick={() => {
                      onSelect(value);
                      onClose();
                    }}
                    className={cn(
                      "w-full px-6 py-4 text-left font-black transition-colors flex items-center justify-between",
                      selectedValue === value 
                        ? "bg-blue-600 text-white" 
                        : "text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700"
                    )}
                  >
                    <span className="text-base uppercase tracking-tight">
                      {renderLabel ? renderLabel(label) : label}
                    </span>
                    {selectedValue === value && (
                      <div className="w-2 h-2 bg-white rounded-full shadow-sm" />
                    )}
                  </button>
                );
              })}
            </div>
            <button
              onClick={onClose}
              className="p-5 border-t border-slate-100 dark:border-slate-700 text-center font-black uppercase text-xs tracking-widest text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 bg-slate-50/50 dark:bg-slate-900/50"
            >
              Cancel
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
