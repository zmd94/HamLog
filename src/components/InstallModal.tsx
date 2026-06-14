import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Download, Zap } from "lucide-react";
import { Language, translations } from "../translations";

interface InstallModalProps {
  language: Language;
  onClose?: () => void;
}

import { useModalRegistration } from "../lib/modalRegistry";

export const InstallModal: React.FC<InstallModalProps> = ({ language, onClose }) => {
  const [isOpen, setIsOpen] = useState(false);

  // Sync PWA modal state with window and globally accessible listeners
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("pwaModalState", { detail: { isOpen } }));
    (window as any).__pwaModalIsOpen = isOpen;
    if (isOpen) {
      (window as any).__closePwaModal = () => {
        setIsOpen(false);
        if (onClose) onClose();
      };
    } else {
      (window as any).__closePwaModal = null;
    }
    return () => {
      (window as any).__pwaModalIsOpen = false;
      (window as any).__closePwaModal = null;
    };
  }, [isOpen, onClose]);

  useModalRegistration(isOpen, () => {
    setIsOpen(false);
    if (onClose) onClose();
  }, "InstallModal");

  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isPrivateMode, setIsPrivateMode] = useState(false);
  const [isInsideIframe] = useState(() => {
    try {
      return window.self !== window.top;
    } catch {
      return true; // Safely default to true if blocked/restricted
    }
  });

  const activeLang = language || "en";

  useEffect(() => {
    if (isInsideIframe) return;

    // Check if running inside installed app PWA (standalone mode)
    const checkStandalone = () => {
      const isStandaloneMode = 
        window.matchMedia("(display-mode: standalone)").matches || 
        (window.navigator as any).standalone === true;
      setIsStandalone(isStandaloneMode);
      return isStandaloneMode;
    };

    const isInstalled = checkStandalone();

    // Check localStorage if user already dismissed the modal
    const dismissed = localStorage.getItem("hamlog_pwa_dismissed") === "true";

    if (isInstalled || dismissed) return;

    let timer: any = null;

    const showPwaModalWithDelay = (delayMs: number) => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        setIsOpen(true);
      }, delayMs);
    };

    const isWarningAcknowledged = localStorage.getItem("hamlog_warning_acknowledged") === "true";

    if (isWarningAcknowledged) {
      // Show normally after 1.5 seconds if warning was already acknowledged in previous sessions
      showPwaModalWithDelay(1500);
    } else {
      // Wait for user to click acknowledge on the warning modal
      const handleWarningAcknowledge = () => {
        // "Selepas modal ini disembunyikan, beberapa saat selepas itu, baru paparkan modal PWA Install"
        // Let's use 4000ms (4 seconds) of buffer delay!
        showPwaModalWithDelay(4000);
      };

      window.addEventListener("warningAcknowledged", handleWarningAcknowledge);
      return () => {
        if (timer) clearTimeout(timer);
        window.removeEventListener("warningAcknowledged", handleWarningAcknowledge);
      };
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [isInsideIframe]);

  // Private Browser Detection
  useEffect(() => {
    if (isInsideIframe) return;

    // Listen for direct service worker failure updates
    const handleSwFail = () => {
      setIsPrivateMode(true);
    };
    
    if ((window as any).__swRegistrationFailed === true) {
      setIsPrivateMode(true);
    }
    (window as any).__triggerSwFail = handleSwFail;

    const detectPrivateMode = async () => {
      let isPrivate = false;

      // 1. Quota Check (Chrome / Firefox / Edge)
      if (navigator.storage && navigator.storage.estimate) {
        try {
          const estimate = await navigator.storage.estimate();
          if (estimate.quota !== undefined && estimate.quota < 120 * 1024 * 1024) {
            isPrivate = true;
          }
        } catch (_) {}
      }

      // 2. Safari Private Browse Check (only if openDatabase is defined)
      try {
        const isSafari = (window as any).safari !== undefined || 
                         (/Apple/.test(navigator.vendor) && /Safari/.test(navigator.userAgent));
        if (isSafari && (window as any).openDatabase !== undefined) {
          try {
            (window as any).openDatabase(null, null, null, null);
          } catch (_) {
            isPrivate = true;
          }
        }
      } catch (_) {}

      // 3. LocalStorage Availability Check
      try {
        const testKey = "__pwa_private_test__";
        localStorage.setItem(testKey, "test");
        localStorage.removeItem(testKey);
      } catch (_) {
        isPrivate = true;
      }

      // 4. Firefox Private Mode Specific Checks
      if (navigator.userAgent.indexOf("Firefox") !== -1) {
        try {
          const dbRequest = indexedDB.open("ff_private_test");
          dbRequest.onerror = () => {
            isPrivate = true;
          };
        } catch (_) {
          isPrivate = true;
        }
      }

      // 5. Global Service Worker fail flag
      if ((window as any).__swRegistrationFailed === true) {
        isPrivate = true;
      }

      if (isPrivate) {
        setIsPrivateMode(true);
      }
    };

    detectPrivateMode();

    return () => {
      delete (window as any).__triggerSwFail;
    };
  }, [isInsideIframe]);

  useEffect(() => {
    if (isInsideIframe || isPrivateMode) return;

    const handleBeforeInstallPrompt = (e: Event) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault();
      // Stash the event so it can be triggered later.
      setDeferredPrompt(e);
      
      const dismissed = localStorage.getItem("hamlog_pwa_dismissed") === "true";
      const isStandaloneMode = 
        window.matchMedia("(display-mode: standalone)").matches || 
        (window.navigator as any).standalone === true;
        
      if (!isStandaloneMode && !dismissed) {
        setIsOpen(true);
      }
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, [isInsideIframe, isPrivateMode]);

  const t = translations[activeLang]?.pwa || translations.en.pwa;

  const handleInstallClick = async () => {
    if (!deferredPrompt) {
      // Fallback action if button is clicked but no prompt is active (e.g. iOS Safari or unsupported browser)
      alert(t.fallbackAlert);
      return;
    }
    
    // Show the native install prompt
    deferredPrompt.prompt();
    
    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User response to install prompt: ${outcome}`);
    
    // We've used the prompt, and can't use it again
    setDeferredPrompt(null);
    
    if (outcome === "accepted") {
      localStorage.setItem("hamlog_pwa_dismissed", "true");
      setIsOpen(false);
      if (onClose) onClose();
    }
  };

  const handleDismiss = (dontShowAgain = false) => {
    setIsOpen(false);
    if (dontShowAgain) {
      localStorage.setItem("hamlog_pwa_dismissed", "true");
    }
    if (onClose) onClose();
  };

  // Fully hide PWA installation dialog inside the sandbox preview or in a private browser sessions
  if (isStandalone || isInsideIframe || isPrivateMode) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[250] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => handleDismiss(false)}
            className="absolute inset-0 bg-slate-950/70 backdrop-blur-md cursor-pointer"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 15 }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            onClick={(e) => e.stopPropagation()}
            className="relative bg-white dark:bg-slate-900 w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-y-auto max-h-[90vh] border border-slate-100 dark:border-slate-800"
          >
            {/* Elegant Header Background Deco */}
            <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-teal-500/10 via-teal-500/0 to-transparent pointer-events-none" />

            {/* Close Button */}
            <button
              onClick={() => handleDismiss(false)}
              className="absolute top-5 right-5 p-2 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-700 transition-colors z-10"
              aria-label="Close"
            >
              <X size={18} />
            </button>

            <div className="p-6 sm:p-8 flex flex-col gap-6 relative">
              {/* Logo & Headline */}
              <div className="flex flex-col items-center text-center mt-3 gap-4">
                <div className="relative">
                  <div className="absolute inset-0 rounded-3xl bg-teal-500/20 blur-xl animate-pulse" />
                  <img
                    src="/HamLog_192.png"
                    alt="HamLog Pro logo"
                    className="relative w-16 h-16 rounded-2xl shadow-xl border-2 border-white dark:border-slate-800 object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white leading-tight uppercase tracking-tight">
                    {t.installTitle}
                  </h3>
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 max-w-xs leading-relaxed mt-1">
                    {t.tagline}
                  </p>
                </div>
              </div>

              {/* Install Button Section */}
              <div className="flex flex-col gap-3">
                <button
                  onClick={handleInstallClick}
                  className="w-full py-4 rounded-2xl bg-teal-600 active:scale-[0.98] text-white font-extrabold text-xs tracking-wide shadow-md shadow-teal-500/10 active:shadow-none flex items-center justify-center gap-2 transition-all cursor-pointer border-0"
                >
                  <Download size={16} />
                  <span>{t.installBtn}</span>
                </button>
              </div>

              {/* Action Sheet Footer */}
              <div className="flex flex-col items-center gap-3.5 border-t border-slate-100 dark:border-slate-800 pt-5">
                <button
                  onClick={() => handleDismiss(false)}
                  className="text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors py-2 cursor-pointer"
                >
                  {t.dismissBtn}
                </button>

                <button
                  onClick={() => handleDismiss(true)}
                  className="text-xs uppercase tracking-wider font-extrabold text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors px-4 py-1.5 rounded-full hover:bg-slate-50 dark:hover:bg-slate-800 bg-transparent border border-transparent hover:border-slate-100 dark:hover:border-slate-800 cursor-pointer"
                >
                  {t.dontShowAgain}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
