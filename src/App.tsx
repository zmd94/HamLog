/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from "react";
import { QSO, View, Band, Mode, UserSettings } from "./types";
import { INITIAL_LOGS } from "./constants";
import { Dashboard } from "./components/Dashboard";
import { LogList } from "./components/LogList";
import { AddLog } from "./components/AddLog";
import { ExportQso } from "./components/ExportQso";
import { Stats } from "./components/Stats";
import { ContestList } from "./components/ContestList";
import { Settings } from "./components/Settings";
import { BottomNav } from "./components/BottomNav";
import { ContactModal } from "./components/ContactModal";
import { PwaInstallModal } from "./components/PwaInstallModal";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "./lib/utils";
import { closeAllModals } from "./lib/modalRegistry";

import { ConfirmModal } from "./components/ConfirmModal";
import { translations, Language, updateTranslations } from "./translations";

import { Toast, ToastType } from "./components/Toast";
import { syncLanguages } from "./lib/translationSync";
import { getItem, setItem, requestPersistentStorage } from "./lib/indexedDB";

export default function App() {
  const [logs, setLogs] = useState<QSO[]>(() => {
    const saved = localStorage.getItem("hamlog_logs");
    return saved ? JSON.parse(saved) : INITIAL_LOGS;
  });
  
  const [currentView, setCurrentView] = useState<View>("dashboard");
  const [userCallsign, setUserCallsign] = useState(() => localStorage.getItem("hamlog_callsign") || "NIL");
  const [avatarUrl, setAvatarUrl] = useState(() => localStorage.getItem("hamlog_avatar") || "");
  const [userVersion, setUserVersion] = useState<"FREE" | "PREMIUM">(() => (localStorage.getItem("hamlog_version") as any) || "FREE");
  const [unlockCode, setUnlockCode] = useState(() => localStorage.getItem("hamlog_unlock_code") || "");
  const [settings, setSettings] = useState<UserSettings>(() => {
    const saved = localStorage.getItem("hamlog_settings");
    const defaultSettings: UserSettings = {
      language: 'en',
      isLanguageSynced: false,
      timeFormat: '24h',
      dateFormat: 'YYYY-MM-DD',
      locationFormat: 'Coordinate',
      utcOffset: '+00:00',
      autoFill: false,
      autoTimeConversion: false,
      multiSelectEnabled: false,
      locateButtonEnabled: false,
      internetPermissionGranted: false,
      showSolarStatus: false,
      showContestInfo: false,
      visibleFields: {
        power: true,
        myQth: true,
        handle: true,
        qth: true,
        comment: true
      }
    };
    return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
  });

  const [isDbInitialized, setIsDbInitialized] = useState(false);

  useEffect(() => {
    const initStorageAndDB = async () => {
      // 1. Request Persistent Storage (Storan Tegar)
      try {
        await requestPersistentStorage();
      } catch (err) {
        console.warn("Could not request persistent storage:", err);
      }

      // 2. Load from IndexedDB or fall back to localStorage (migration)
      try {
        const localLogs = localStorage.getItem("hamlog_logs");
        const parsedLocalLogs = localLogs ? JSON.parse(localLogs) : INITIAL_LOGS;
        const dbLogs = await getItem<QSO[]>("hamlog_logs", parsedLocalLogs);
        setLogs(dbLogs);

        const localCallsign = localStorage.getItem("hamlog_callsign") || "NIL";
        const dbCallsign = await getItem<string>("hamlog_callsign", localCallsign);
        setUserCallsign(dbCallsign);

        const localAvatar = localStorage.getItem("hamlog_avatar") || "";
        const dbAvatar = await getItem<string>("hamlog_avatar", localAvatar);
        setAvatarUrl(dbAvatar);

        const localVersion = (localStorage.getItem("hamlog_version") as any) || "FREE";
        const dbVersion = await getItem<"FREE" | "PREMIUM">("hamlog_version", localVersion);
        setUserVersion(dbVersion);

        const localCode = localStorage.getItem("hamlog_unlock_code") || "";
        const dbCode = await getItem<string>("hamlog_unlock_code", localCode);
        setUnlockCode(dbCode);

        const defaultSettings: UserSettings = {
          language: 'en',
          isLanguageSynced: false,
          timeFormat: '24h',
          dateFormat: 'YYYY-MM-DD',
          locationFormat: 'Coordinate',
          utcOffset: '+00:00',
          autoFill: false,
          autoTimeConversion: false,
          multiSelectEnabled: false,
          locateButtonEnabled: false,
          internetPermissionGranted: false,
          showSolarStatus: false,
          showContestInfo: false,
          visibleFields: {
            power: true,
            myQth: true,
            handle: true,
            qth: true,
            comment: true
          }
        };
        const localSettings = localStorage.getItem("hamlog_settings");
        const parsedLocalSettings = localSettings ? { ...defaultSettings, ...JSON.parse(localSettings) } : defaultSettings;
        const dbSettings = await getItem<UserSettings>("hamlog_settings", parsedLocalSettings);
        setSettings({ ...defaultSettings, ...dbSettings });

        const localTheme = localStorage.getItem("hamlog_theme") === "dark" ? "dark" : "light";
        const dbTheme = await getItem<"light" | "dark">("hamlog_theme", localTheme);
        setTheme(dbTheme);

        const localTranslations = localStorage.getItem("hamlog_translations");
        const parsedLocalTranslations = localTranslations ? JSON.parse(localTranslations) : null;
        const dbTranslations = await getItem<any>("hamlog_translations", parsedLocalTranslations);
        if (dbTranslations) {
          updateTranslations(dbTranslations);
          localStorage.setItem("hamlog_translations", JSON.stringify(dbTranslations));
        }

        // Save migrated values back to IndexedDB to ensure database contains the data
        await setItem("hamlog_logs", dbLogs);
        await setItem("hamlog_callsign", dbCallsign);
        await setItem("hamlog_avatar", dbAvatar);
        await setItem("hamlog_settings", dbSettings);
        await setItem("hamlog_version", dbVersion);
        await setItem("hamlog_unlock_code", dbCode);
        await setItem("hamlog_theme", dbTheme);
        if (dbTranslations) {
          await setItem("hamlog_translations", dbTranslations);
        }
      } catch (err) {
        console.error("Failed to load and migrate data to IndexedDB:", err);
      } finally {
        setIsDbInitialized(true);
      }
    };

    initStorageAndDB();
  }, []);

  useEffect(() => {
    // Initial load from cache
    const cachedTranslations = localStorage.getItem("hamlog_translations");
    if (cachedTranslations) {
      try {
        updateTranslations(JSON.parse(cachedTranslations));
      } catch (e) {
        console.error("Failed to parse cached translations", e);
      }
    }

    // Dynamic sync
    const handleSync = async () => {
      const url = import.meta.env.VITE_TRANSLATION_SHEET_URL;
      try {
        const result = await syncLanguages(url);
        if (result) {
          setSettings(prev => ({ ...prev, isLanguageSynced: true }));
        } else {
          console.log("Language synced using default offline translations successfully.");
        }
      } catch (err) {
        console.log("Language translations are loaded offline.");
      }
    };

    handleSync();
  }, []);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  const [modal, setModal] = useState<{ open: boolean; type: 'delete' | 'logout' | 'bulk_delete'; id?: string; ids?: string[]; isLoading?: boolean }>({ open: false, type: 'delete' });
  const [toast, setToast] = useState<{ show: boolean; msg: string; type: ToastType }>({ show: false, msg: "", type: "success" });
  const [hideFab, setHideFab] = useState(false);
  const [editLogId, setEditLogId] = useState<string | null>(null);
  const [logsToExport, setLogsToExport] = useState<QSO[]>([]);
  const [returnView, setReturnView] = useState<View>("dashboard");
  const [isContactOpen, setIsContactOpen] = useState(false);

  const t = translations[settings.language || 'en'];

  const showToast = (msg: string, type: ToastType = "success") => {
    setToast({ show: true, msg, type });
  };

  useEffect(() => {
    const isDark = theme === "dark";
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  useEffect(() => {
    if (!isDbInitialized) return;
    localStorage.setItem("hamlog_logs", JSON.stringify(logs));
    setItem("hamlog_logs", logs);
  }, [logs, isDbInitialized]);

  useEffect(() => {
    if (!isDbInitialized) return;
    localStorage.setItem("hamlog_callsign", userCallsign);
    setItem("hamlog_callsign", userCallsign);
  }, [userCallsign, isDbInitialized]);

  useEffect(() => {
    if (!isDbInitialized) return;
    localStorage.setItem("hamlog_avatar", avatarUrl);
    setItem("hamlog_avatar", avatarUrl);
  }, [avatarUrl, isDbInitialized]);

  useEffect(() => {
    if (!isDbInitialized) return;
    localStorage.setItem("hamlog_settings", JSON.stringify(settings));
    setItem("hamlog_settings", settings);
  }, [settings, isDbInitialized]);

  useEffect(() => {
    if (!isDbInitialized) return;
    localStorage.setItem("hamlog_version", userVersion);
    setItem("hamlog_version", userVersion);
  }, [userVersion, isDbInitialized]);

  useEffect(() => {
    if (!isDbInitialized) return;
    localStorage.setItem("hamlog_unlock_code", unlockCode);
    setItem("hamlog_unlock_code", unlockCode);
  }, [unlockCode, isDbInitialized]);

  useEffect(() => {
    if (!isDbInitialized) return;
    localStorage.setItem("hamlog_theme", theme);
    setItem("hamlog_theme", theme);
  }, [theme, isDbInitialized]);

  const prevViewRef = useRef<View>(currentView);
  const [isPwaModalOpen, setIsPwaModalOpen] = useState(false);
  const [activeModalCount, setActiveModalCount] = useState(0);

  // Sync with ModalRegistry
  useEffect(() => {
    const handleRegistryChange = (e: any) => {
      setActiveModalCount(e.detail?.count || 0);
    };
    const handlePwaStateChange = (e: any) => {
      setIsPwaModalOpen(e.detail?.isOpen || false);
    };

    window.addEventListener("modalRegistryChange", handleRegistryChange);
    window.addEventListener("pwaModalState", handlePwaStateChange);
    
    return () => {
      window.removeEventListener("modalRegistryChange", handleRegistryChange);
      window.removeEventListener("pwaModalState", handlePwaStateChange);
    };
  }, []);

  // Is any modal open or are we showing a subpage overlay?
  const isPwaOpen = (window as any).__pwaModalIsOpen === true || isPwaModalOpen;
  const anyModalCurrentlyOpen = modal.open || isContactOpen || isPwaOpen || activeModalCount > 0;
  const isCurrentlyInSubpage = currentView === "add" || currentView === "export";
  const needsIntercept = anyModalCurrentlyOpen || isCurrentlyInSubpage || currentView !== "dashboard";

  const wasInterceptPushedRef = useRef(false);

  // Synchronise history state with NeedsIntercept
  useEffect(() => {
    if (needsIntercept) {
      if (!window.history.state || !window.history.state.isIntercepting) {
        window.history.pushState({ isIntercepting: true }, "", window.location.href);
      }
      wasInterceptPushedRef.current = true;
    } else {
      if (wasInterceptPushedRef.current) {
        if (window.history.state && window.history.state.isIntercepting) {
          (window as any).__ignoreNextPopState = true;
          window.history.back();
        }
        wasInterceptPushedRef.current = false;
      }
    }
  }, [needsIntercept]);

  // Handle hardware popstate triggers (back/swipe-back)
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if ((window as any).__ignoreNextPopState) {
        (window as any).__ignoreNextPopState = false;
        return;
      }

      // 1. If any modal is active, close them all
      if (anyModalCurrentlyOpen) {
        // Use our central cleaner to close all modals registered
        closeAllModals();
        
        // Also manually close local/Confirm/Contact modals in App.tsx state
        if (modal.open) {
          setModal(prev => ({ ...prev, open: false }));
        }
        if (isContactOpen) {
          setIsContactOpen(false);
        }
        if (isPwaOpen && typeof (window as any).__closePwaModal === "function") {
          (window as any).__closePwaModal();
        }
        return;
      }

      // 2. Check full-screen subpage overlays
      if (currentView === "add") {
        setCurrentView(returnView);
        setEditLogId(null);
        return;
      }
      if (currentView === "export") {
        setCurrentView("logs");
        return;
      }

      // 3. Navigation page popstate (Go back to HOME)
      if (currentView !== "dashboard") {
        setCurrentView("dashboard");
        setHideFab(false);
        return;
      }

      // 4. Already on HOME ("dashboard") -> let standard browser close or custom exit triggers runs
      if (currentView === "dashboard" && !anyModalCurrentlyOpen) {
        if ((navigator as any).app && (navigator as any).app.exitApp) {
          (navigator as any).app.exitApp();
        } else {
          try {
            window.close();
          } catch (e) {}
        }
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [anyModalCurrentlyOpen, isPwaOpen, currentView, returnView, modal.open, isContactOpen, activeModalCount]);

  useEffect(() => {
    // Only clear toast if we are navigating manually between main pages (not returning from Add/Edit)
    if (prevViewRef.current !== "add" && currentView !== prevViewRef.current) {
      setToast(prev => ({ ...prev, show: false }));
    }
    prevViewRef.current = currentView;
  }, [currentView]);

  const handleSaveLog = (newLog: Omit<QSO, "id">) => {
    // Check for duplicates: DATE, TIME START, FREQUENCY, BAND, MODE, CALLSIGN
    const duplicateIndex = logs.findIndex(l => 
      l.date === newLog.date &&
      l.timeStart === newLog.timeStart &&
      l.frequency === newLog.frequency &&
      l.band === newLog.band &&
      l.mode === newLog.mode &&
      l.callsign.toUpperCase() === newLog.callsign.toUpperCase()
    );

    if (duplicateIndex !== -1) {
      const updatedLogs = [...logs];
      updatedLogs[duplicateIndex] = { ...updatedLogs[duplicateIndex], ...newLog };
      setLogs(updatedLogs);
      showToast("QSO log saved");
      return;
    }

    const log: QSO = {
      ...newLog,
      id: Date.now().toString(),
      myCall: userCallsign || "NIL",
      source: 'MANUAL'
    };
    setLogs([log, ...logs]);
    showToast("QSO log saved");
  };

  const handleUpdateLog = (updatedLog: QSO) => {
    setLogs(prev => prev.map(log => log.id === updatedLog.id ? updatedLog : log));
  };

  const handleUpdateCallsign = (call: string) => {
    setUserCallsign(call);
    showToast(`Callsign updated to ${call}`);
  };

  const handleConfirmAction = async () => {
    if (modal.type === 'delete' && modal.id) {
      setLogs(logs.filter(l => l.id !== modal.id));
      showToast("QSO log deleted", "info");
      setModal({ ...modal, open: false });
    } else if (modal.type === 'bulk_delete' && modal.ids) {
      setLogs(logs.filter(l => !modal.ids?.includes(l.id)));
      showToast(`${modal.ids.length} logs deleted`, "info");
      setModal({ ...modal, open: false });
    } else if (modal.type === 'logout') {
      setModal({ ...modal, isLoading: true });
      try {
        const response = await fetch("/api/logout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: unlockCode })
        });
  
        const data = await response.json();
  
        if (response.ok) {
          setUserVersion("FREE");
          setUnlockCode("");
          setSettings(prev => ({ 
            ...prev, 
            locateButtonEnabled: false,
            autoTimeConversion: false,
            autoFill: false,
            multiSelectEnabled: false,
            showSolarStatus: false,
            showContestInfo: false
          }));
          if (settings.theme === "dark" || theme === "dark") {
            setTheme("light");
          }
          showToast("Successfully logged out", "success");
          setModal({ ...modal, open: false, isLoading: false });
        } else {
          showToast(data.error || "Logout failed", "error");
          setModal({ ...modal, isLoading: false });
        }
      } catch (error: any) {
        showToast("No internet connection", "error");
        setModal({ ...modal, isLoading: false });
      }
    }
  };

  const handleLogoutRequest = () => {
    setModal({ open: true, type: 'logout' });
  };

  const handleDeleteRequest = (id: string) => {
    setModal({ open: true, type: 'delete', id });
  };

  const handleBulkDeleteRequest = (ids: string[]) => {
    setModal({ open: true, type: 'bulk_delete', ids });
  };

  const toggleTheme = () => {
    setTheme(prev => (prev === "dark" ? "light" : "dark"));
  };

  const handleUpgrade = async (code: string) => {
    try {
      const response = await fetch("/api/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code })
      });

      const data = await response.json();

      if (response.ok) {
        setUserVersion("PREMIUM");
        setUnlockCode(code);
        showToast("Premium unlocked", "success");
      } else {
        showToast(data.error || "Error during verification", "error");
        throw new Error(data.error);
      }
    } catch (error: any) {
      if (error.message === "Failed to fetch") {
        showToast("No internet connection", "error");
      }
      throw error;
    }
  };

  const renderView = () => {
    switch (currentView) {
      case "dashboard":
        return (
          <Dashboard 
            logs={logs} 
            userCallsign={userCallsign} 
            avatarUrl={avatarUrl}
            userVersion={userVersion}
            settings={settings}
            onViewChange={setCurrentView} 
            onEditLog={(id) => { 
                setReturnView("dashboard");
                setEditLogId(id); 
                setCurrentView("add"); 
            }} 
          />
        );
      case "logs":
        return (
          <LogList 
            logs={logs} 
            userVersion={userVersion}
            settings={settings}
            onDeleteRequest={handleDeleteRequest} 
            onDeleteMultipleRequest={handleBulkDeleteRequest}
            onEdit={(log) => { 
                setReturnView("logs");
                setEditLogId(log.id); 
                setCurrentView("add"); 
            }} 
            onSelectionModeChange={setHideFab}
            onExportRequest={(exportLogs) => {
              setLogsToExport(exportLogs);
              setCurrentView("export");
            }}
          />
        );
      case "stats":
        return <Stats logs={logs} language={settings.language} />;
      case "settings":
        return (
          <Settings 
            userCallsign={userCallsign} 
            onUpdateCallsign={handleUpdateCallsign} 
            avatarUrl={avatarUrl}
            onUpdateAvatar={setAvatarUrl}
            theme={theme}
            onToggleTheme={toggleTheme}
            onLogout={handleLogoutRequest}
            showToast={showToast}
            settings={settings}
            onUpdateSettings={setSettings}
            userVersion={userVersion}
            activeUnlockCode={unlockCode}
            onUpgrade={handleUpgrade}
            onUpdateVersion={setUserVersion}
            onUpdateUnlockCode={setUnlockCode}
            logs={logs}
            onUpdateLogs={setLogs}
          />
        );
      case "export":
        return (
          <ExportQso 
            logs={logsToExport} 
            settings={settings} 
            onCancel={() => setCurrentView("logs")} 
          />
        );
      case "contests":
        return <ContestList onBack={() => setCurrentView("dashboard")} settings={settings} />;
      default:
        return (
          <Dashboard 
            logs={logs} 
            userCallsign={userCallsign} 
            avatarUrl={avatarUrl}
            userVersion={userVersion}
            settings={settings}
            onViewChange={setCurrentView} 
            onEditLog={() => {}} 
          />
        );
    }
  };

  return (
    <div className={cn(
      "min-h-screen max-w-lg mx-auto bg-slate-50 dark:bg-slate-950 transition-colors duration-500 relative overflow-x-hidden",
      theme === "dark" ? "dark" : ""
    )}>
      <AnimatePresence mode="wait">
        <motion.div
          key={currentView}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="h-full"
        >
          {currentView !== "add" && currentView !== "export" && renderView()}
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>
        {currentView === "add" && (
          <motion.div
            initial={{ y: "100%", opacity: 1 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 1 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-[60] bg-white dark:bg-[#020617]"
          >
            <AddLog 
              onSave={handleSaveLog} 
              onCancel={() => { setCurrentView(returnView); setEditLogId(null); }} 
              settings={settings}
              logs={logs}
              onUpdateLog={handleUpdateLog}
              showToast={showToast}
              onUpdateSettings={setSettings}
              initialLogId={editLogId}
              userCallsign={userCallsign}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {currentView === "export" && (
          <motion.div
            initial={{ y: "100%", opacity: 1 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 1 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-[65] bg-white dark:bg-[#020617]"
          >
            <ExportQso 
              logs={logsToExport} 
              settings={settings} 
              onCancel={() => { setCurrentView("logs"); setLogsToExport([]); }} 
            />
          </motion.div>
        )}
      </AnimatePresence>

      <BottomNav 
        currentView={currentView} 
        userVersion={userVersion}
        language={settings.language || 'en'}
        onViewChange={(view) => {
          if (view === "stats" && userVersion === "FREE") {
            showToast(t.toasts.toastStatsPremium, "info");
            return;
          }
          if (view === "add") {
            setReturnView(currentView);
          }
          setCurrentView(view);
          setHideFab(false);
        }} 
        hideFab={hideFab}
        onContactClick={() => setIsContactOpen(true)}
      />

      <ContactModal 
        isOpen={isContactOpen} 
        onClose={() => setIsContactOpen(false)} 
        language={settings.language || 'en'} 
      />

      <PwaInstallModal 
        language={settings.language || 'en'} 
      />

      <ConfirmModal 
        isOpen={modal.open}
        isLoading={modal.isLoading}
        title={
          modal.isLoading 
            ? t.settings.processing.toUpperCase()
            : modal.type === 'delete' ? t.toasts.toastDeleteTitle : modal.type === 'bulk_delete' ? t.toasts.toastDeleteMultipleTitle : t.toasts.toastLogoutTitle
        }
        message={
          modal.isLoading
            ? t.toasts.toastLoggingOutProgress
            : modal.type === 'delete' 
            ? t.toasts.toastDeleteMessage
            : modal.type === 'bulk_delete'
            ? t.toasts.toastDeleteMultipleMessage.replace("selected records", `${modal.ids?.length} selected records`).replace("rekod yang dipilih", `${modal.ids?.length} rekod yang dipilih`)
            : t.toasts.toastLogoutMessage
        }
        onConfirm={handleConfirmAction}
        onCancel={() => setModal({ ...modal, open: false })}
        confirmText={ (modal.type === 'delete' || modal.type === 'bulk_delete') ? t.common.delete : t.common.logoutConfirmBtn }
        cancelText={ t.common.cancel }
      />

      <Toast 
        isVisible={toast.show}
        message={toast.msg}
        type={toast.type}
        onHide={() => setToast({ ...toast, show: false })}
      />
    </div>
  );
}
