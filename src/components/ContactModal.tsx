import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Mail, Phone, ExternalLink, MessageCircle, Send, X } from "lucide-react";
import { cn } from "../lib/utils";
import { Language, translations } from "../translations";

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
}

import { useModalRegistration } from "../lib/modalRegistry";

export const ContactModal: React.FC<ContactModalProps> = ({ isOpen, onClose, language }) => {
  useModalRegistration(isOpen, onClose, "ContactModal");

  const activeLang = language || 'en';
  const cTranslations = translations[activeLang]?.contact || translations['en']?.contact || {};

  const contactTitle = cTranslations.contactTitle || (activeLang === 'ms' ? "Hubungi Kami" : "Contact Us");
  const contactDescription = cTranslations.contactDescription || (activeLang === 'ms' 
    ? "Sila hubungi pembangun sistem untuk sebarang bantuan, maklum balas atau pertanyaan lanjut mengenai HamLog."
    : "Please reach out to the developer for any assistance, feedback or further inquiries regarding HamLog.");
  const emailLabel = cTranslations.emailLabel || (activeLang === 'ms' ? "E-mel Rasmi" : "Official Email");
  const openWhatsApp = cTranslations.openWhatsApp || (activeLang === 'ms' ? "Hubungi via WhatsApp" : "Chat on WhatsApp");
  const openTelegram = cTranslations.openTelegram || (activeLang === 'ms' ? "Hubungi via Telegram" : "Chat on Telegram");

  const email = "my9m@pm.me";
  const basePhone = "60136988058";
  const whatsappUrl = `https://wa.me/${basePhone}`;
  const telegramUrl = `https://t.me/+${basePhone}`;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm cursor-pointer"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="relative bg-white dark:bg-slate-900 w-full max-w-sm rounded-3xl p-6 shadow-2xl flex flex-col gap-6 cursor-default border border-slate-100 dark:border-slate-800"
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
            >
              <X size={20} />
            </button>

            {/* Header */}
            <div className="flex flex-col items-center text-center gap-2 mt-4">
              <div className="w-14 h-14 rounded-2xl bg-teal-50 dark:bg-teal-900/20 flex items-center justify-center text-teal-600 dark:text-teal-400 shadow-sm border border-teal-100 dark:border-teal-900/30 font-bold">
                <Phone size={28} />
              </div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight mt-2">
                {contactTitle}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 font-medium leading-relaxed max-w-[280px]">
                {contactDescription}
              </p>
            </div>

            {/* Contact Details List */}
            <div className="flex flex-col gap-3">
              {/* Email */}
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/60">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-900/15 text-blue-600 dark:text-blue-400">
                    <Mail size={18} />
                  </div>
                  <div className="flex flex-col items-start">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {emailLabel}
                    </span>
                    <a 
                      href={`mailto:${email}`} 
                      className="text-sm font-semibold text-slate-800 dark:text-slate-200 hover:underline hover:text-teal-600 dark:hover:text-teal-400 cursor-pointer"
                    >
                      {email}
                    </a>
                  </div>
                </div>
                <a 
                  href={`mailto:${email}`}
                  className="p-1 px-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 text-slate-500 text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  <ExternalLink size={12} />
                </a>
              </div>
            </div>

            {/* Quick Chat Action Buttons */}
            <div className="flex flex-col gap-2">
              {/* WhatsApp Button */}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 rounded-2xl bg-[#25D366] hover:bg-[#20ba59] active:scale-[0.98] text-white font-bold text-sm tracking-wide flex items-center justify-center gap-2 shadow-sm transition-all"
              >
                <MessageCircle size={18} />
                <span>{openWhatsApp}</span>
              </a>

              {/* Telegram Button */}
              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 rounded-2xl bg-[#0088cc] hover:bg-[#0077b3] active:scale-[0.98] text-white font-bold text-sm tracking-wide flex items-center justify-center gap-2 shadow-sm transition-all"
              >
                <Send size={18} />
                <span>{openTelegram}</span>
              </a>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
