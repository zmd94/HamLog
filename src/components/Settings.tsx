import React, { useState, useRef, useEffect } from "react";
import { User, Shield, Download, Upload, LogOut, ChevronRight, Moon, Sun, Bell, Database, Clock, Calendar, Layout, CheckSquare, Square, Trash2, RefreshCcw, MapPin, Trophy, Heart, Languages, Cloud } from "lucide-react";
import { initAuth, googleSignIn, getAccessToken, logoutGoogleCheck } from "../lib/googleAuth";
import { findOrCreateHamLogSheet, syncLogsToGoogleSheet, fetchLogsFromGoogleSheet } from "../lib/googleDriveSync";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";
import { UserSettings, QSO } from "../types";
import { ConfirmModal } from "./ConfirmModal";
import { translations, Language } from "../translations";
import { syncLanguages } from "../lib/translationSync";

declare global {
  interface Window {
    paypal: any;
  }
}

interface SettingsProps {
  userCallsign: string;
  onUpdateCallsign: (call: string) => void;
  avatarUrl: string;
  onUpdateAvatar: (url: string) => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onLogout: () => void;
  showToast: (msg: string, type?: any) => void;
  settings: UserSettings;
  onUpdateSettings: React.Dispatch<React.SetStateAction<UserSettings>>;
  userVersion: "FREE" | "PREMIUM";
  activeUnlockCode: string;
  onUpgrade: (code: string) => Promise<void>;
  onUpdateVersion: (version: "FREE" | "PREMIUM") => void;
  onUpdateUnlockCode: (code: string) => void;
  logs: QSO[];
  onUpdateLogs: (newLogs: QSO[]) => void;
}

import { useModalRegistration } from "../lib/modalRegistry";

export const Settings: React.FC<SettingsProps> = ({ 
  userCallsign, onUpdateCallsign, avatarUrl, onUpdateAvatar, theme, onToggleTheme, onLogout, showToast, 
  settings, onUpdateSettings, userVersion, activeUnlockCode, onUpgrade, onUpdateVersion, onUpdateUnlockCode, logs, onUpdateLogs
}) => {
  const t = translations[settings.language || 'en'];
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingLanguage, setIsChangingLanguage] = useState(false);
  const [isChangingUpdateSettings, setIsChangingUpdateSettings] = useState(false);
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);
  const [tempCallsign, setTempCallsign] = useState(userCallsign);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [unlockCode, setUnlockCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isSyncingSolar, setIsSyncingSolar] = useState(false);
  const [isSyncingContests, setIsSyncingContests] = useState(false);
  const [isDonating, setIsDonating] = useState(false);
  const [donationAmount, setDonationAmount] = useState("7");
  const [showLocationPermissionModal, setShowLocationPermissionModal] = useState(false);
  const [showInternetPermissionModal, setShowInternetPermissionModal] = useState(false);
  const [isProcessingPayPal, setIsProcessingPayPal] = useState(false);
  const [sdkLoading, setSdkLoading] = useState(false);
  const [sdkError, setSdkError] = useState(false);

  const [googleUser, setGoogleUser] = useState<any>(null);
  const [googleToken, setGoogleToken] = useState<string | null>(null);
  const [googleSheetId, setGoogleSheetId] = useState<string | null>(localStorage.getItem("hamlog_google_sheet_id"));
  const [isCloudLoading, setIsCloudLoading] = useState(false);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);
  const [showCloudStorageModal, setShowCloudStorageModal] = useState(false);

  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setGoogleUser(user);
        setGoogleToken(token);
      },
      () => {
        setGoogleUser(null);
        setGoogleToken(null);
      }
    );
    return () => {
      unsubscribe();
    };
  }, []);

  useModalRegistration(showLocationPermissionModal, () => setShowLocationPermissionModal(false), "LocationPermissionModal");
  useModalRegistration(showInternetPermissionModal, () => setShowInternetPermissionModal(false), "InternetPermissionModal");
  useModalRegistration(isProcessingPayPal, () => {}, "PayPalProcessingModal");
  useModalRegistration(isLoading, () => {}, "LoginProcessingModal");
  useModalRegistration(isCheckingUpdate, () => {}, "LoginProcessingModal");
  useModalRegistration(isSyncing, () => {}, "DatabaseSyncProcessingModal");
  useModalRegistration(showCloudStorageModal, () => setShowCloudStorageModal(false), "CloudStorageModal");

  const [pendingInternetFeature, setPendingInternetFeature] = useState<'solar' | 'contest' | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const backupInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);
  const paypalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;

    if (isDonating && paypalRef.current) {
      const clientId = import.meta.env.VITE_PAYPAL_CLIENT_ID || "test";
      const scriptId = "paypal-sdk-script";

      const renderPaypalButtons = () => {
        if (!active || !paypalRef.current || !window.paypal) return;
        paypalRef.current.innerHTML = "";
        
        const amount = parseFloat(donationAmount) || 7;
        const finalAmount = Math.max(amount, 7).toFixed(2);

        window.paypal.Buttons({
          style: {
            layout: 'vertical',
            color: 'blue',
            shape: 'rect',
            label: 'paypal'
          },
          createOrder: (data: any, actions: any) => {
            return actions.order.create({
              purchase_units: [{
                amount: {
                  currency_code: 'EUR',
                  value: finalAmount
                },
                description: "HamLog Pro Premium Upgrade Donation"
              }]
            });
          },
          onApprove: async (data: any, actions: any) => {
            setIsProcessingPayPal(true);
            try {
              const order = await actions.order.capture();
              console.log("Payment approved:", order);
              setIsDonating(false);

              const payerEmail = order?.payer?.email_address || "";

              const res = await fetch("/api/paypal-success", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                  callsign: userCallsign, 
                  email: payerEmail,
                  lang: settings.language || 'en',
                  emailTranslations: t.email
                })
              });

              const resData = await res.json();
              if (res.ok && resData.success) {
                localStorage.setItem("hamlog_unlock_code", resData.code);
                localStorage.setItem("hamlog_version", "PREMIUM");
                onUpdateUnlockCode(resData.code);
                onUpdateVersion("PREMIUM");
                showToast(t.toasts.paymentSuccess, "success");
              } else {
                console.warn("Backend payout handler returned failure, fallback to local activation:", resData);
                const now = new Date();
                const day = String(now.getDate()).padStart(2, "0");
                const month = String(now.getMonth() + 1).padStart(2, "0");
                const year = now.getFullYear();
                const hour = String(now.getHours()).padStart(2, "0");
                const minute = String(now.getMinutes()).padStart(2, "0");
                const fallbackCode = `${day}${month}${year}_${hour}${minute}_HL999`;

                localStorage.setItem("hamlog_unlock_code", fallbackCode);
                localStorage.setItem("hamlog_version", "PREMIUM");
                onUpdateUnlockCode(fallbackCode);
                onUpdateVersion("PREMIUM");
                showToast(t.toasts.paymentSuccess, "success");
              }
            } catch (err) {
              console.error("PayPal approval server checkout callback failed, fallback to local activation:", err);
              const now = new Date();
              const day = String(now.getDate()).padStart(2, "0");
              const month = String(now.getMonth() + 1).padStart(2, "0");
              const year = now.getFullYear();
              const hour = String(now.getHours()).padStart(2, "0");
              const minute = String(now.getMinutes()).padStart(2, "0");
              const fallbackCode = `${day}${month}${year}_${hour}${minute}_HL999`;

              localStorage.setItem("hamlog_unlock_code", fallbackCode);
              localStorage.setItem("hamlog_version", "PREMIUM");
              onUpdateUnlockCode(fallbackCode);
              onUpdateVersion("PREMIUM");
              showToast(t.toasts.paymentSuccess, "success");
            } finally {
              setIsProcessingPayPal(false);
            }
          },
          onError: (err: any) => {
            console.error("PayPal Error:", err);
            showToast(t.toasts.paymentFailed, "error");
          }
        }).render(paypalRef.current);
      };

      let script = document.getElementById(scriptId) as HTMLScriptElement | null;
      if (!script) {
        setSdkLoading(true);
        setSdkError(false);
        script = document.createElement("script");
        script.id = scriptId;
        script.src = `https://www.paypal.com/sdk/js?client-id=${clientId}&currency=EUR`;
        script.async = true;
        script.onload = () => {
          setSdkLoading(false);
          renderPaypalButtons();
        };
        script.onerror = () => {
          setSdkLoading(false);
          setSdkError(true);
          showToast("Failed to load PayPal SDK", "error");
        };
        document.head.appendChild(script);
      } else if (window.paypal) {
        renderPaypalButtons();
      } else {
        const checkInterval = setInterval(() => {
          if (window.paypal) {
            clearInterval(checkInterval);
            renderPaypalButtons();
          }
        }, 100);
        return () => {
          clearInterval(checkInterval);
          active = false;
        };
      }
    }

    return () => {
      active = false;
    };
  }, [isDonating, donationAmount]);

  const handleConnectCloud = async () => {
    setIsCloudLoading(true);
    try {
      const result = await googleSignIn();
      if (result) {
        setGoogleUser(result.user);
        setGoogleToken(result.accessToken);
        showToast(t.settings.cloudStorageToastConnected, "success");
        
        // Find or create "HamLog" spreadsheet immediately!
        showToast(t.settings.cloudStorageToastSettingUp, "info");
        const sheetId = await findOrCreateHamLogSheet(result.accessToken);
        setGoogleSheetId(sheetId);
        showToast(t.settings.cloudStorageToastReady, "success");
      }
    } catch (error) {
      console.error(error);
      showToast(t.settings.cloudStorageToastFailedConnect, "error");
    } finally {
      setIsCloudLoading(false);
    }
  };

  const handleDisconnectCloud = async () => {
    setIsCloudLoading(true);
    try {
      await logoutGoogleCheck();
      setGoogleUser(null);
      setGoogleToken(null);
      setGoogleSheetId(null);
      showToast(t.settings.cloudStorageToastDisconnected, "info");
    } catch (error) {
      console.error(error);
      showToast(t.settings.cloudStorageToastFailedDisconnect, "error");
    } finally {
      setIsCloudLoading(false);
    }
  };

  const handleCloudUpload = async () => {
    if (!googleToken || !googleSheetId) {
      showToast(t.settings.cloudStorageToastFirstConnect, "error");
      return;
    }
    const confirm = window.confirm(t.settings.cloudStorageConfirmUpload);
    if (!confirm) return;

    setIsSyncingCloud(true);
    try {
      await syncLogsToGoogleSheet(googleToken, googleSheetId, logs);
      showToast(t.settings.cloudStorageToastUploaded, "success");
    } catch (error) {
      console.error(error);
      showToast(t.settings.cloudStorageToastFailedUpload, "error");
    } finally {
      setIsSyncingCloud(false);
    }
  };

  const handleCloudDownload = async () => {
    if (!googleToken || !googleSheetId) {
      showToast(t.settings.cloudStorageToastFirstConnect, "error");
      return;
    }
    const confirm = window.confirm(t.settings.cloudStorageConfirmDownload);
    if (!confirm) return;

    setIsSyncingCloud(true);
    try {
      const remoteLogs = await fetchLogsFromGoogleSheet(googleToken, googleSheetId);
      onUpdateLogs(remoteLogs);
      showToast(
        t.settings.cloudStorageToastDownloaded.replace("{count}", String(remoteLogs.length)),
        "success"
      );
    } catch (error) {
      console.error(error);
      showToast(t.settings.cloudStorageToastFailedDownload, "error");
    } finally {
      setIsSyncingCloud(false);
    }
  };

  const handleCloudMerge = async () => {
    if (!googleToken || !googleSheetId) {
      showToast(t.settings.cloudStorageToastFirstConnect, "error");
      return;
    }
    const confirm = window.confirm(t.settings.cloudStorageConfirmMerge);
    if (!confirm) return;

    setIsSyncingCloud(true);
    try {
      const remoteLogs = await fetchLogsFromGoogleSheet(googleToken, googleSheetId);
      
      const mergedMap = new Map<string, QSO>();
      
      remoteLogs.forEach(log => {
        if (log.id) mergedMap.set(log.id, log);
      });
      
      logs.forEach(log => {
        if (log.id) mergedMap.set(log.id, log);
      });
      
      const mergedList = Array.from(mergedMap.values());
      
      onUpdateLogs(mergedList);
      
      await syncLogsToGoogleSheet(googleToken, googleSheetId, mergedList);
      
      showToast(
        t.settings.cloudStorageToastMerged.replace("{count}", String(mergedList.length)),
        "success"
      );
    } catch (error) {
      console.error(error);
      showToast(t.settings.cloudStorageToastFailedMerge, "error");
    } finally {
      setIsSyncingCloud(false);
    }
  };

  const handleAvatarClick = () => {
    if (userVersion !== "PREMIUM") {
      showToast("Profile picture is a Premium feature", "info");
      return;
    }
    fileInputRef.current?.click();
  };

  const handleToggleLocateButton = async () => {
    if (userVersion !== "PREMIUM") {
      showToast("Locate Button is a Premium feature", "info");
      return;
    }

    if (!settings.locateButtonEnabled) {
      // Permission check
      if ("geolocation" in navigator) {
        try {
          const result = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
          if (result.state === 'granted') {
            onUpdateSettings(prev => ({ ...prev, locateButtonEnabled: true }));
            showToast("Locate Button enabled");
          } else {
            setShowLocationPermissionModal(true);
          }
        } catch (e) {
          // Fallback if permissions query fails
          setShowLocationPermissionModal(true);
        }
      } else {
        showToast("Geolocation is not supported by this device", "error");
      }
    } else {
      onUpdateSettings(prev => ({ ...prev, locateButtonEnabled: false }));
      showToast("Locate Button disabled");
    }
  };

  const confirmLocationPermission = () => {
    setShowLocationPermissionModal(false);
    navigator.geolocation.getCurrentPosition(
      () => {
        onUpdateSettings(prev => ({ ...prev, locateButtonEnabled: true }));
        showToast("Locate Button enabled with GPS access");
      },
      (error) => {
        showToast("Permission denied or location error", "error");
      }
    );
  };

  const confirmInternetPermission = () => {
    setShowInternetPermissionModal(false);
    onUpdateSettings(prev => {
      const nextSettings = { ...prev, internetPermissionGranted: true };
      if (pendingInternetFeature === 'solar') {
        nextSettings.showSolarStatus = true;
        showToast(t.toasts.toastSolarOn);
      } else if (pendingInternetFeature === 'contest') {
        nextSettings.showContestInfo = true;
        showToast(t.toasts.toastContestOn);
      }
      return nextSettings;
    });
    setPendingInternetFeature(null);
  };

  const cancelInternetPermission = () => {
    setShowInternetPermissionModal(false);
    onUpdateSettings(prev => {
      const nextSettings = { ...prev };
      if (pendingInternetFeature === 'solar') {
        nextSettings.showSolarStatus = false;
      } else if (pendingInternetFeature === 'contest') {
        nextSettings.showContestInfo = false;
      }
      return nextSettings;
    });
    setPendingInternetFeature(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        showToast("Image size should be less than 2MB", "error");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateAvatar(reader.result as string);
        showToast("Profile picture updated");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBackup = () => {
    // Exclude premium features data if user is PREMIUM
    const settingsToBackup = { ...settings };
    if (userVersion === "PREMIUM") {
      settingsToBackup.autoFill = false;
      settingsToBackup.autoTimeConversion = false;
      settingsToBackup.multiSelectEnabled = false;
    }

    // Auto set locateButtonEnabled, showSolarStatus, and showContestInfo to false
    settingsToBackup.locateButtonEnabled = false;
    settingsToBackup.showSolarStatus = false;
    settingsToBackup.showContestInfo = false;

    const backupData = {
      version: "1.0",
      timestamp: new Date().toISOString(),
      callsign: userCallsign,
      settings: settingsToBackup,
      logs: logs
      // UNLOCK CODE and User Version are never included in backup
    };
    
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const now = new Date();
    const datePart = now.toISOString().split('T')[0].replace(/-/g, '');
    const timePart = now.toTimeString().split(' ')[0].substring(0, 5).replace(/:/g, '');
    link.download = `HamLogBackup_${datePart}_${timePart}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("System backup file generated");
  };

  const handleRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const t = translations[settings.language || 'en'];

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.logs && data.settings && data.callsign) {
          
          if (userVersion === "PREMIUM") {
            const codeToRevoke = activeUnlockCode || "";
            if (!codeToRevoke) {
              showToast(t.toasts.restoreErrNoCode, "error");
              return;
            }
            showToast(t.toasts.restoreSecureLogout, "info");
            try {
              const logoutRes = await fetch("/api/logout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code: codeToRevoke })
              });
              if (!logoutRes.ok) {
                const errData = await logoutRes.json().catch(() => ({}));
                showToast(errData.error || t.toasts.restoreLogoutFailed, "error");
                return;
              }
            } catch (logoutErr) {
              console.error("Auto logout failed:", logoutErr);
              showToast(t.toasts.restoreLogoutNetworkErr, "error");
              return;
            }

            // Verify status in google sheet
            showToast(t.toasts.restoreVerifyStatus, "info");
            let sheetStatus = "";
            try {
              const checkRes = await fetch("/api/check-code-status", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code: codeToRevoke })
              });
              if (!checkRes.ok) {
                const errCheck = await checkRes.json().catch(() => ({}));
                showToast(errCheck.error || t.toasts.restoreVerifyFailedSheet, "error");
                return;
              }
              const checkData = await checkRes.json();
              sheetStatus = checkData.status;
            } catch (checkErr) {
              console.error("Check status failed:", checkErr);
              showToast(t.toasts.restoreVerifyNetworkErr, "error");
              return;
            }

            // If status is still 1, call logout API again, then check status once more
            if (sheetStatus === "1") {
              showToast(t.toasts.restoreRetryLogout, "info");
              try {
                const logoutRes = await fetch("/api/logout", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ code: codeToRevoke })
                });
                if (!logoutRes.ok) {
                  const errData = await logoutRes.json().catch(() => ({}));
                  showToast(errData.error || t.toasts.restoreRetryLogoutFailed, "error");
                  return;
                }
              } catch (logoutErr) {
                console.error("Second Auto logout failed:", logoutErr);
                showToast(t.toasts.restoreRetryLogoutNetworkErr, "error");
                return;
              }

              // Verify once more
              showToast(t.toasts.restoreVerifyStatus, "info");
              try {
                const checkRes = await fetch("/api/check-code-status", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ code: codeToRevoke })
                });
                if (!checkRes.ok) {
                  const errCheck = await checkRes.json().catch(() => ({}));
                  showToast(errCheck.error || t.toasts.restoreRetryVerifyFailedSheet, "error");
                  return;
                }
                const checkData = await checkRes.json();
                sheetStatus = checkData.status;
              } catch (checkErr) {
                console.error("Check status failed on retry:", checkErr);
                showToast(t.toasts.restoreRetryVerifyNetworkErr, "error");
                return;
              }
            }

            // Final check
            if (sheetStatus === "1") {
              showToast(t.toasts.restoreRetryVerifyStillOn, "error");
              return;
            } else if (sheetStatus !== "0") {
              showToast(t.toasts.restoreVerifyUnexpected.replace("{status}", sheetStatus), "error");
              return;
            }

            onUpdateVersion("FREE");
            onUpdateUnlockCode("");
          }

          // Check PREMIUM exclusive settings button options, convert true values to false
          const restoredSettings = { ...data.settings };
          if (restoredSettings.autoFill === true) restoredSettings.autoFill = false;
          if (restoredSettings.autoTimeConversion === true) restoredSettings.autoTimeConversion = false;
          if (restoredSettings.multiSelectEnabled === true) restoredSettings.multiSelectEnabled = false;
          if (restoredSettings.locateButtonEnabled === true) restoredSettings.locateButtonEnabled = false;
          if (restoredSettings.showSolarStatus === true) restoredSettings.showSolarStatus = false;
          if (restoredSettings.showContestInfo === true) restoredSettings.showContestInfo = false;

          onUpdateLogs(data.logs);
          onUpdateSettings(restoredSettings);
          onUpdateCallsign(data.callsign);
          
          // Force system to FREE version during restore to prevent backdoor upgrades
          onUpdateVersion("FREE");
          onUpdateUnlockCode("");

          // Revert to default LIGHT theme if currently dark
          if (theme === "dark") {
            onToggleTheme();
          }
          
          showToast("System restored successfully", "success");
        } else {
          showToast("Invalid backup file format", "error");
        }
      } catch (err) {
        showToast("Error parsing backup file", "error");
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input
  };

  const handleImportAdif = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const adifString = event.target?.result as string;
      const parsedLogs = parseAdif(adifString);
      if (parsedLogs.length > 0) {
        onUpdateLogs([...logs, ...parsedLogs]);
        showToast(`Imported ${parsedLogs.length} QSOs successfully`, "success");
      } else {
        showToast("No valid QSO records found in ADIF", "info");
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input
  };

  const parseAdif = (data: string): QSO[] => {
    const records = data.split(/<EOR>/i);
    const result: QSO[] = [];
    
    records.forEach(record => {
      if (!record.trim()) return;
      
      const getValue = (tag: string) => {
        const regex = new RegExp(`<${tag}:(\\d+)[^>]*>(.*?)(?=<|\\s*$)`, 'i');
        const match = record.match(regex);
        if (match) {
          const length = parseInt(match[1], 10);
          return match[2].substring(0, length);
        }
        return "";
      };

      const dateStr = getValue('QSO_DATE'); // YYYYMMDD
      const timeStr = getValue('TIME_ON'); // HHMM or HHMMSS
      
      let formattedDate = dateStr;
      if (dateStr.length === 8) {
        formattedDate = `${dateStr.substring(0, 4)}-${dateStr.substring(4, 6)}-${dateStr.substring(6, 8)}`;
      }

      let formattedTime = timeStr;
      if (timeStr.length >= 4) {
        formattedTime = `${timeStr.substring(0, 2)}:${timeStr.substring(2, 4)}`;
      }

      if (getValue('CALL')) {
        result.push({
          id: Math.random().toString(36).substring(2, 9),
          callsign: getValue('CALL').toUpperCase(),
          date: formattedDate,
          timeStart: formattedTime,
          timeEnd: getValue('TIME_OFF') ? `${getValue('TIME_OFF').substring(0, 2)}:${getValue('TIME_OFF').substring(2, 4)}` : formattedTime,
          band: getValue('BAND').toUpperCase() as any || "40M",
          frequency: getValue('FREQ') || "",
          mode: getValue('MODE').toUpperCase() as any || "SSB",
          rstSent: getValue('RST_SENT') || "59",
          rstRcvd: getValue('RST_RCVD') || "59",
          handle: getValue('NAME') || "",
          location: getValue('QTH') || "",
          comment: getValue('COMMENT') || "",
          power: getValue('TX_PWR') || "",
          myQth: getValue('MY_QTH') || "",
          myCall: getValue('STATION_CALLSIGN').toUpperCase() || userCallsign,
          utcOffset: "+00:00",
          timestamp: new Date().toISOString(),
          source: 'IMPORT'
        });
      }
    });

    return result;
  };

  const handleDeleteAvatar = (e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdateAvatar("");
    showToast("Profile picture removed", "info");
  };

  const handleUpgrade = async () => {
    if (!unlockCode.trim()) return;
    setIsLoading(true);
    try {
      await onUpgrade(unlockCode.trim());
      setIsUnlocking(false);
      setUnlockCode("");
    } catch (error) {
      // Errors are handled in App.tsx via toast
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveCallsign = () => {
    if (tempCallsign.trim()) {
      onUpdateCallsign(tempCallsign.trim().toUpperCase());
      setIsEditing(false);
    }
  };

  const toggleField = (field: keyof UserSettings['visibleFields']) => {
    onUpdateSettings(prev => ({
      ...prev,
      visibleFields: {
        ...prev.visibleFields,
        [field]: !prev.visibleFields[field]
      }
    }));
  };

  const handleSyncDatabase = async () => {
    if (!navigator.onLine) {
      showToast(t.toasts.noInternetError, "error");
      return;
    }
    setIsSyncing(true);
    try {
      const url = import.meta.env.VITE_TRANSLATION_SHEET_URL;
      await syncLanguages(url);
      onUpdateSettings(prev => ({ ...prev, isLanguageSynced: true }));
      showToast(t.toasts.syncSuccess, "success");
    } catch (err: any) {
      console.error(err);
      showToast(t.toasts.syncError, "error");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSyncSolar = async () => {
    if (userVersion !== "PREMIUM") {
      showToast(t.toasts.toastSolarPremium, "info");
      return;
    }
    if (!navigator.onLine) {
      showToast(t.toasts.noInternetError, "error");
      return;
    }
    setIsSyncingSolar(true);
    try {
      const response = await fetch("/api/solar");
      if (response.ok) {
        const data = await response.json();
        localStorage.setItem("solar_cache", JSON.stringify({ data, timestamp: Date.now() }));
        showToast(t.toasts.syncSolarSuccess, "success");
      } else {
        throw new Error();
      }
    } catch (err) {
      showToast(t.toasts.syncSolarError, "error");
    } finally {
      setIsSyncingSolar(false);
    }
  };

  const handleSyncContests = async () => {
    if (userVersion !== "PREMIUM") {
      showToast(t.toasts.toastContestPremium, "info");
      return;
    }
    if (!navigator.onLine) {
      showToast(t.toasts.noInternetError, "error");
      return;
    }
    setIsSyncingContests(true);
    try {
      const response = await fetch("/api/contests?force=true");
      if (response.ok) {
        const data = await response.json();
        localStorage.setItem("contests_cache", JSON.stringify({ data, timestamp: Date.now() }));
        showToast(t.toasts.syncContestSuccess, "success");
      } else {
        throw new Error();
      }
    } catch (err) {
      showToast(t.toasts.syncContestError, "error");
    } finally {
      setIsSyncingContests(false);
    }
  };

  const handleCheckNow = async () => {
    if (!navigator.onLine) {
      showToast(t.toasts.noInternetConnection, "error");
      return;
    }

    setIsCheckingUpdate(true);
    setIsChangingUpdateSettings(false);
    let updateFound = false;
    let success = false;

    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) {
          const onUpdateFound = () => {
            updateFound = true;
          };
          reg.addEventListener('updatefound', onUpdateFound);
          
          await reg.update();
          
          // Also fetch to check connectivity
          await fetch('/manifest.json?t=' + Date.now());
          
          await new Promise(resolve => setTimeout(resolve, 2000));
          reg.removeEventListener('updatefound', onUpdateFound);
        } else {
          await fetch('/manifest.json?t=' + Date.now());
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      } else {
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
      success = true;
    } catch (err) {
      console.warn("Manual update check failed:", err);
      showToast(t.toasts.noInternetConnection, "error");
    } finally {
      setIsCheckingUpdate(false);
      if (success) {
        localStorage.setItem("hamlog_last_update_check", Date.now().toString());
        if (updateFound) {
          showToast(t.settings.toastLatestUpdateInstalling, "info");
        } else {
          showToast(t.settings.toastYouAreUpToDate, "success");
        }
        onUpdateSettings(prev => ({ ...prev, systemUpdateInterval: 'EVERY WEEK' }));
      }
    }
  };

  const sections = [
    {
      title: t.settings.profile,
      items: [
        { 
          icon: User, 
          label: isEditing ? t.settings.editingCallsign : t.settings.callsign, 
          value: isEditing ? null : userCallsign, 
          rotateChevron: isEditing,
          action: () => {
            setTempCallsign(userCallsign);
            setIsEditing(!isEditing);
            setIsChangingLanguage(false);
          },
          customContent: isEditing ? (
            <motion.div 
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex gap-2 w-full mt-4"
            >
              <input 
                autoFocus
                className="flex-1 min-w-0 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 transition-all placeholder:text-slate-300"
                value={tempCallsign}
                onChange={(e) => setTempCallsign(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSaveCallsign()}
              />
              <button 
                onClick={(e) => { e.stopPropagation(); handleSaveCallsign(); }}
                className="whitespace-nowrap bg-blue-600 text-white px-6 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-600/20 active:scale-95 transition-all"
              >
                {t.settings.saveBtn}
              </button>
            </motion.div>
          ) : null
        },
        {
          icon: Languages,
          label: t.settings.language,
          value: t.languages[settings.language || 'en'],
          rotateChevron: isChangingLanguage,
          showSyncButton: true,
          action: () => {
            setIsChangingLanguage(!isChangingLanguage);
            setIsEditing(false);
          },
          customContent: isChangingLanguage ? (
            <motion.div 
               initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-2 w-full mt-4 p-2 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700"
            >
              { (['en', 'ms'] as Language[]).map((lang) => {
                const isBlocked = lang !== 'en' && !settings.isLanguageSynced;
                return (
                  <button
                    key={lang}
                    disabled={isBlocked}
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdateSettings(prev => ({ ...prev, language: lang }));
                      setIsChangingLanguage(false);
                      showToast(`${t.toasts.toastLanguageChanged} ${t.languages[lang]}`);
                    }}
                    className={cn(
                      "w-full px-4 py-3 rounded-xl text-left text-sm font-bold transition-all flex items-center justify-between",
                      settings.language === lang 
                        ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" 
                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800",
                      isBlocked && "opacity-30 grayscale cursor-not-allowed"
                    )}
                  >
                    <div className="flex flex-col">
                      <span>{t.languages[lang]}</span>
                      {isBlocked && <span className="text-[9px] font-normal uppercase opacity-60">Requires Sync</span>}
                    </div>
                    {settings.language === lang && <CheckSquare size={16} />}
                  </button>
                );
              })}
            </motion.div>
          ) : null
        },

        userVersion === "FREE" ? {
          icon: Heart,
          label: t.settings.donate,
          value: isDonating ? t.settings.choosePayment : t.settings.donateValue,
          rotateChevron: isDonating,
          action: () => {
            if (!userCallsign || userCallsign.trim().toUpperCase() === "NIL" || userCallsign.trim() === "") {
              showToast(t.toasts.pleaseSetCallsign, "error");
              return;
            }
            if (!navigator.onLine) {
              showToast(t.toasts.noInternetError, "error");
              return;
            }
            setIsDonating(!isDonating);
          },
          customContent: isDonating ? (
            <motion.div 
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-4 mt-4 p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 relative z-[10]"
            >
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">{t.settings.donationAmountLabel}</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">€</span>
                  <input 
                    type="number"
                    min="7"
                    step="1"
                    value={donationAmount}
                    onChange={(e) => setDonationAmount(e.target.value)}
                    className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-8 pr-4 py-3 text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 transition-all"
                    placeholder="Min 7"
                  />
                </div>
                {parseFloat(donationAmount) < 7 && (
                  <p className="text-[9px] text-red-500 font-bold px-1 italic">{t.settings.minDonationWarning}</p>
                )}
              </div>

              <div className="h-px bg-slate-200 dark:bg-slate-700 my-2" />
              
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center mb-2">
                {t.settings.securePaymentLabel}
              </p>
              <div className="relative w-full min-h-[150px]">
                {sdkLoading && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-50/50 dark:bg-slate-900/50 rounded-xl z-10">
                    <RefreshCcw className="animate-spin text-blue-600" size={24} />
                    <p className="text-[10px] text-slate-500 font-bold tracking-wider uppercase">Loading PayPal...</p>
                  </div>
                )}
                {sdkError && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-red-50/50 dark:bg-red-950/20 rounded-xl border border-red-200 dark:border-red-900/40 z-10">
                    <p className="text-[10px] text-red-500 font-bold tracking-wider uppercase">PayPal Load Failed</p>
                  </div>
                )}
                <div ref={paypalRef} className="w-full min-h-[150px]" id="paypal-button-container" />
              </div>
              <p className="text-[9px] text-slate-400 text-center italic">
                {t.settings.donateDescription}
              </p>
            </motion.div>
          ) : null
        } : null,
        userVersion === "PREMIUM" ? {
          icon: LogOut,
          label: t.settings.logout,
          value: t.settings.logoutValue,
          action: onLogout,
          isDanger: true
        } : {
          icon: Shield,
          label: t.settings.login,
          value: isUnlocking ? t.settings.loginValue : t.settings.upgrade,
          rotateChevron: isUnlocking,
          action: () => setIsUnlocking(!isUnlocking),
          customContent: isUnlocking ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col gap-3 mt-4"
            >
              <input 
                autoFocus
                type="text"
                value={unlockCode}
                onChange={(e) => setUnlockCode(e.target.value.toUpperCase())}
                onClick={(e) => e.stopPropagation()}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 transition-all shadow-inner"
              />
              <button 
                onClick={(e) => { e.stopPropagation(); handleUpgrade(); }}
                disabled={isLoading || !unlockCode.trim()}
                className="w-full py-4 rounded-2xl bg-blue-600 text-white font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-600/20 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale"
              >
                {t.settings.verify}
              </button>
            </motion.div>
          ) : null
        },
        {
          icon: RefreshCcw,
          label: t.settings.systemUpdateLabel,
          value: isChangingUpdateSettings 
            ? t.settings.systemUpdateValue 
            : (settings.systemUpdateInterval 
                ? (settings.systemUpdateInterval === 'EVERY DAY' 
                    ? t.settings.everyDay 
                    : settings.systemUpdateInterval === 'EVERY WEEK' 
                      ? t.settings.everyWeek 
                      : t.settings.everyMonth) 
                : t.settings.everyWeek),
          rotateChevron: isChangingUpdateSettings,
          action: () => {
            setIsChangingUpdateSettings(!isChangingUpdateSettings);
            setIsEditing(false);
            setIsChangingLanguage(false);
            setIsUnlocking(false);
          },
          customContent: isChangingUpdateSettings ? (
            <motion.div 
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-2 w-full mt-4 p-2 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700"
            >
              {[
                { key: 'CHECK NOW', label: t.settings.checkNow, isAction: true },
                { key: 'EVERY DAY', label: t.settings.everyDay },
                { key: 'EVERY WEEK', label: t.settings.everyWeek },
                { key: 'EVERY MONTH', label: t.settings.everyMonth },
              ].map((opt) => {
                const isSelected = !opt.isAction && (settings.systemUpdateInterval === opt.key || (!settings.systemUpdateInterval && opt.key === 'EVERY WEEK'));
                return (
                  <button
                    key={opt.key}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (opt.isAction) {
                        handleCheckNow();
                      } else {
                        onUpdateSettings(prev => ({ ...prev, systemUpdateInterval: opt.key as any }));
                        setIsChangingUpdateSettings(false);
                        showToast(`${t.settings.systemUpdateLabel}: ${opt.label}`);
                      }
                    }}
                    className={cn(
                      "w-full px-4 py-3 rounded-xl text-left text-sm font-bold transition-all flex items-center justify-between border-0 cursor-pointer",
                      isSelected 
                        ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" 
                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 bg-transparent"
                    )}
                  >
                    <span>{opt.label}</span>
                    {isSelected && <CheckSquare size={16} />}
                  </button>
                );
              })}
            </motion.div>
          ) : null
        },
      ].filter(Boolean)
    },
    {
      title: t.settings.display,
      items: [
        {
          icon: Clock,
          label: t.settings.timeFormat,
          value: settings.timeFormat === '12h' ? t.settings.time12h : t.settings.time24h,
          action: () => onUpdateSettings(prev => ({ ...prev, timeFormat: prev.timeFormat === '12h' ? '24h' : '12h' })),
          secondaryAction: true
        },
        {
          icon: Calendar,
          label: t.settings.dateFormat,
          value: settings.dateFormat === 'DD/MM/YYYY' ? "DD/MM/YYYY" : "YYYY-MM-DD",
          action: () => onUpdateSettings(prev => ({ ...prev, dateFormat: prev.dateFormat === 'DD/MM/YYYY' ? 'YYYY-MM-DD' : 'DD/MM/YYYY' })),
          secondaryAction: true
        },
        {
          icon: MapPin,
          label: t.settings.locationFormat,
          value: settings.locationFormat === 'Coordinate' ? t.settings.coordinate : t.settings.gridSquare,
          action: () => {
            if (userVersion !== "PREMIUM") {
              showToast(t.toasts.toastLocationPremium, "info");
              return;
            }
            if (!settings.locateButtonEnabled) {
              showToast(t.toasts.toastEnableLocateFirst, "info");
              return;
            }
            onUpdateSettings(prev => ({ 
              ...prev, 
              locationFormat: prev.locationFormat === 'Coordinate' ? 'Grid Square' : 'Coordinate' 
              }));
          },
          secondaryAction: true
        },
        {
          icon: Sun,
          label: t.settings.solar,
          value: settings.showSolarStatus ? t.settings.statusOn : t.settings.statusOff,
          showSyncButton: settings.showSolarStatus,
          onSync: handleSyncSolar,
          isSyncing: isSyncingSolar,
          action: () => {
            if (userVersion !== "PREMIUM") {
              showToast(t.toasts.toastSolarPremium, "info");
              return;
            }
            if (!settings.showSolarStatus) {
              if (!settings.internetPermissionGranted) {
                setPendingInternetFeature('solar');
                setShowInternetPermissionModal(true);
                return;
              }
            }
            onUpdateSettings(prev => ({ ...prev, showSolarStatus: !prev.showSolarStatus }));
            showToast(!settings.showSolarStatus ? t.toasts.toastSolarOn : t.toasts.toastSolarOff);
          },
          secondaryAction: true
        },
        {
          icon: Trophy,
          label: t.settings.contest,
          value: settings.showContestInfo ? t.settings.statusOn : t.settings.statusOff,
          showSyncButton: settings.showContestInfo,
          onSync: handleSyncContests,
          isSyncing: isSyncingContests,
          action: () => {
            if (userVersion !== "PREMIUM") {
              showToast(t.toasts.toastContestPremium, "info");
              return;
            }
            if (!settings.showContestInfo) {
              if (!settings.internetPermissionGranted) {
                setPendingInternetFeature('contest');
                setShowInternetPermissionModal(true);
                return;
              }
            }
            onUpdateSettings(prev => ({ ...prev, showContestInfo: !prev.showContestInfo }));
            showToast(!settings.showContestInfo ? t.toasts.toastContestOn : t.toasts.toastContestOff);
          },
          secondaryAction: true
        }
      ]
    },
    {
      title: t.settings.columnVisibilityTitle,
      items: [
        {
          icon: Layout,
          label: t.settings.fieldSelectionLabel,
          value: t.settings.fieldSelectionValue,
          hideChevron: true,
          customContent: (
            <div className="flex flex-col gap-2 mt-4">
              <div className="flex gap-4">
                <button 
                  onClick={() => toggleField('power')}
                  className="flex-1 flex items-center gap-3 py-2 text-sm font-bold text-slate-700 dark:text-slate-300"
                >
                  {settings.visibleFields.power ? (
                    <CheckSquare size={20} className="text-blue-600 dark:text-blue-400" />
                  ) : (
                    <Square size={20} className="text-slate-300 dark:text-slate-600" />
                  )}
                  {t.settings.power}
                </button>
                <button 
                  onClick={() => toggleField('myQth')}
                  className="flex-1 flex items-center gap-3 py-2 text-sm font-bold text-slate-700 dark:text-slate-300"
                >
                  {settings.visibleFields.myQth ? (
                    <CheckSquare size={20} className="text-blue-600 dark:text-blue-400" />
                  ) : (
                    <Square size={20} className="text-slate-300 dark:text-slate-600" />
                  )}
                  My QTH
                </button>
              </div>
              <div className="flex gap-4">
                <button 
                  onClick={() => toggleField('handle')}
                  className="flex-1 flex items-center gap-3 py-2 text-sm font-bold text-slate-700 dark:text-slate-300"
                >
                  {settings.visibleFields.handle ? (
                    <CheckSquare size={20} className="text-blue-600 dark:text-blue-400" />
                  ) : (
                    <Square size={20} className="text-slate-300 dark:text-slate-600" />
                  )}
                  {t.settings.contactName}
                </button>
                <button 
                  onClick={() => toggleField('qth')}
                  className="flex-1 flex items-center gap-3 py-2 text-sm font-bold text-slate-700 dark:text-slate-300"
                >
                  {settings.visibleFields.qth ? (
                    <CheckSquare size={20} className="text-blue-600 dark:text-blue-400" />
                  ) : (
                    <Square size={20} className="text-slate-300 dark:text-slate-600" />
                  )}
                  Contact QTH
                </button>
              </div>
              <button 
                onClick={() => toggleField('comment')}
                className="flex items-center gap-3 py-2 text-sm font-bold text-slate-700 dark:text-slate-300"
              >
                {settings.visibleFields.comment ? (
                  <CheckSquare size={20} className="text-blue-600 dark:text-blue-400" />
                ) : (
                  <Square size={20} className="text-slate-300 dark:text-slate-600" />
                )}
                {t.settings.comment}
              </button>
            </div>
          )
        }
      ]
    },
    {
      title: t.settings.dataManagementTitle,
      items: [
        { 
          icon: Clock, 
          label: t.settings.autoTimeConversionLabel, 
          value: settings.autoTimeConversion ? t.settings.autoTimeConversionOn : t.settings.statusOff,
          action: () => {
            if (userVersion !== "PREMIUM") {
               showToast(t.toasts.toastAutoTimePremium, "info");
              return;
            }
            onUpdateSettings(prev => ({ ...prev, autoTimeConversion: !prev.autoTimeConversion }));
            showToast(!settings.autoTimeConversion ? t.toasts.toastAutoTimeOn : t.toasts.toastAutoTimeOff);
          }
        },
        { 
          icon: Database, 
          label: t.settings.autoFillLabel, 
          value: settings.autoFill ? t.settings.statusOn : t.settings.statusOff,
          action: () => {
            if (userVersion !== "PREMIUM") {
              showToast(t.toasts.toastAutoFillPremium, "info");
              return;
            }
            onUpdateSettings(prev => ({ ...prev, autoFill: !prev.autoFill }));
            showToast(!settings.autoFill ? t.toasts.toastAutoFillOn : t.toasts.toastAutoFillOff);
          }
        },
        { 
          icon: CheckSquare, 
          label: t.settings.multiSelectLabel, 
          value: settings.multiSelectEnabled ? t.settings.statusOn : t.settings.statusOff,
          action: () => {
            if (userVersion !== "PREMIUM") {
              showToast(t.toasts.toastMultiSelectPremium, "info");
              return;
            }
            onUpdateSettings(prev => ({ ...prev, multiSelectEnabled: !prev.multiSelectEnabled }));
            showToast(!settings.multiSelectEnabled ? t.toasts.toastMultiSelectOn : t.toasts.toastMultiSelectOff);
          }
        },
        { 
          icon: MapPin, 
          label: t.settings.locateButtonLabel, 
          value: settings.locateButtonEnabled ? t.settings.statusOn : t.settings.statusOff,
          action: handleToggleLocateButton
        },
        {
          icon: Cloud,
          label: t.settings.cloudStorageLabel,
          value: googleToken ? t.settings.statusOn : t.settings.statusOff,
          action: () => {
            if (userVersion !== "PREMIUM") {
              showToast(t.toasts.toastCloudStoragePremium, "info");
              return;
            }
            setShowCloudStorageModal(true);
          }
        },
        { icon: Upload, label: t.settings.import, value: t.settings.importDesc, action: () => importInputRef.current?.click() },
        { icon: Download, label: t.settings.backup, value: t.settings.backupDesc, action: handleBackup },
        { icon: RefreshCcw, label: t.settings.restore, value: t.settings.restoreDesc, action: () => backupInputRef.current?.click() },
      ]
    },
    {
      title: t.settings.appearanceTitle,
      items: [
        { 
          icon: theme === "dark" ? Moon : Sun, 
          label: t.settings.themeModeLabel, 
          value: theme === "dark" ? t.settings.themeModeDark : t.settings.themeModeLight, 
          action: (e: any) => { 
            e.stopPropagation(); 
            if (userVersion !== "PREMIUM") {
              showToast(t.toasts.toastThemePremium, "info");
              return;
            }
            onToggleTheme();
            showToast(theme === "dark" ? t.toasts.toastThemeLight : t.toasts.toastThemeDark);
          } 
        },
      ]
    }
  ];

  return (
    <div className="flex flex-col gap-6 p-4 pb-32 max-w-lg mx-auto w-full">
      <header className="flex flex-col gap-1 items-center py-8">
        <input 
          type="file"
          className="hidden"
          accept="image/*"
          ref={fileInputRef}
          onChange={handleFileChange}
        />
        <input 
          type="file"
          className="hidden"
          accept=".json"
          ref={backupInputRef}
          onChange={handleRestore}
        />
        <input 
          type="file"
          className="hidden"
          accept=".adi,.adif"
          ref={importInputRef}
          onChange={handleImportAdif}
        />
        <div 
          onClick={handleAvatarClick}
          className={cn(
            "w-28 h-28 rounded-full bg-gradient-to-tr from-blue-600 to-teal-400 p-1.5 mb-2 shadow-m3-lg relative",
            userVersion === "PREMIUM" && "cursor-pointer active:scale-95 transition-transform"
          )}
        >
           <div className="w-full h-full rounded-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 flex items-center justify-center text-4xl font-black italic text-blue-600 dark:text-blue-400 overflow-hidden">
             {userVersion === "PREMIUM" && avatarUrl ? (
               <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
             ) : (
               userCallsign === "NIL" ? "?" : userCallsign.substring(0, 2)
             )}
           </div>
           {userVersion === "PREMIUM" && (
             <>
               <div className="absolute -bottom-1 -right-1 bg-yellow-400 text-black text-[8px] font-black px-2 py-1 rounded-full shadow-lg border-2 border-white dark:border-slate-900">
                 PRO
               </div>
               {!avatarUrl && (
                 <div className="absolute bottom-1 right-6 bg-blue-600 text-white p-1.5 rounded-full shadow-lg border border-white dark:border-slate-900">
                   <Upload size={10} />
                 </div>
               )}
               {avatarUrl && (
                 <button 
                   onClick={handleDeleteAvatar}
                   className="absolute bottom-1 -left-2 bg-black text-white dark:bg-white dark:text-black p-1.5 rounded-full shadow-lg border border-white dark:border-slate-900 active:scale-90 transition-transform"
                 >
                   <Trash2 size={10} />
                 </button>
               )}
             </>
           )}
        </div>
        <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white uppercase">{userCallsign}</h1>
        <div className="flex items-center gap-2">
          <p className="text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5">
             <Shield size={12} className={cn(userVersion === "PREMIUM" ? "text-yellow-500" : "text-blue-500")} />
             {userVersion === "PREMIUM" ? t.settings.premiumSubscriber : t.settings.freeOperator}
          </p>
        </div>
      </header>

      <div className="flex flex-col gap-6">
        {sections.map((section) => (
          <div key={section.title} className="flex flex-col gap-3">
             <h2 className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest px-1">{section.title}</h2>
             <div className="bg-white dark:bg-slate-800 rounded-[20px] border border-slate-200 dark:border-slate-700 shadow-m3 overflow-hidden">
                {section.items.map((item: any, idx) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={`${item.label}-${idx}`}
                      className={cn(
                        "w-full flex flex-col p-4 transition-colors",
                        idx !== section.items.length - 1 && "border-b border-slate-200 dark:border-slate-700"
                      )}
                    >
                      <button 
                        onClick={item.action}
                        disabled={item.disabled}
                        className={cn(
                          "flex items-center gap-4 w-full text-left active:opacity-60 transition-all",
                          (item.icon === Moon || item.icon === Sun || item.label === t.settings.autoFillLabel || item.label === t.settings.multiSelectLabel || item.label === t.settings.autoTimeConversionLabel || item.label === t.settings.locateButtonLabel || item.label === t.settings.solar || item.label === t.settings.contest || item.label === t.settings.locationFormat || item.label === t.settings.cloudStorageLabel) && userVersion !== "PREMIUM" && "opacity-50 blur-[0.5px]",
                          item.disabled && "opacity-30 blur-[1px] cursor-not-allowed"
                        )}
                      >
                        <div className={cn(
                          "w-10 h-10 rounded-[14px] flex items-center justify-center transition-colors",
                          item.isDanger ? "bg-red-50 dark:bg-red-900/20 text-red-500" : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400",
                          (item.label === t.settings.login) && "bg-blue-50 dark:bg-blue-900/30 text-blue-600"
                        )}>
                           <Icon size={20} />
                        </div>
                        <div className="flex-1">
                          <p className={cn(
                            "text-sm font-bold", 
                            item.isDanger ? "text-red-600 dark:text-red-400" : "text-slate-900 dark:text-white",
                            (item.label === t.settings.login) && "text-blue-600 dark:text-blue-400"
                          )}>
                            {item.label}
                          </p>
                          {item.value && <p className="text-xs text-slate-400 font-medium">{item.value}</p>}
                        </div>
                        {item.showSyncButton && (
                          <div 
                            onClick={(e) => {
                              e.stopPropagation();
                              if (item.onSync) {
                                item.onSync();
                              } else {
                                handleSyncDatabase();
                              }
                            }}
                            className={cn(
                              "mr-1 flex items-center gap-1 px-2.5 py-1.5 relative z-[2] rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-all border border-blue-200/40 dark:border-blue-800/40 cursor-pointer text-[10px] font-black tracking-wider uppercase active:scale-95",
                              (item.isSyncing !== undefined ? item.isSyncing : isSyncing) && "opacity-50 pointer-events-none"
                            )}
                          >
                            <RefreshCcw size={11} className={(item.isSyncing !== undefined ? item.isSyncing : isSyncing) ? "animate-spin" : ""} />
                            <span>SYNC</span>
                          </div>
                        )}
                        {!item.hideChevron && (
                          <ChevronRight 
                            size={18} 
                            className={cn(
                              "text-slate-300 transition-transform",
                              item.rotateChevron && "rotate-90 text-blue-500"
                            )} 
                          />
                        )}
                      </button>
                      {item.customContent}
                    </div>
                  );
                })}
             </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {showLocationPermissionModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/40 backdrop-blur-md">
             <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-slate-800 w-full max-w-sm rounded-[32px] overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-700 p-8 flex flex-col items-center text-center gap-6"
             >
                <div className="w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-600">
                   <MapPin size={32} />
                </div>
                <div className="flex flex-col gap-2">
                   <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">{t.settings.locationAccessTitle}</h3>
                   <p className="text-sm text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
                     {t.settings.locationAccessMessage}
                   </p>
                </div>
                <div className="flex flex-col gap-3 w-full mt-2">
                   <button 
                    onClick={confirmLocationPermission}
                    className="w-full py-4 rounded-2xl bg-blue-600 text-white font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-600/20 active:scale-95 transition-all"
                   >
                     {t.settings.allowAccess}
                   </button>
                   <button 
                    onClick={() => setShowLocationPermissionModal(false)}
                    className="w-full py-4 rounded-2xl bg-slate-100 dark:bg-slate-700/50 text-slate-400 dark:text-slate-500 font-black text-xs uppercase tracking-widest active:scale-95 transition-all"
                   >
                     {t.settings.notNow}
                   </button>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showInternetPermissionModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/40 backdrop-blur-md">
             <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-slate-800 w-full max-w-sm rounded-[32px] overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-700 p-8 flex flex-col items-center text-center gap-6"
             >
                <div className="w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-600">
                   {pendingInternetFeature === 'solar' ? <Sun size={32} /> : <Trophy size={32} />}
                </div>
                <div className="flex flex-col gap-2">
                   <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">{t.settings.internetAccessTitle}</h3>
                   <p className="text-sm text-slate-500 dark:text-slate-400 font-medium leading-relaxed font-sans">
                     {t.settings.internetAccessMessage}
                   </p>
                </div>
                <div className="flex flex-col gap-3 w-full mt-2">
                   <button 
                    onClick={confirmInternetPermission}
                    className="w-full py-4 rounded-2xl bg-blue-600 text-white font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-600/20 active:scale-95 transition-all"
                   >
                     {t.settings.allowAccess}
                   </button>
                   <button 
                    onClick={cancelInternetPermission}
                    className="w-full py-4 rounded-2xl bg-slate-100 dark:bg-slate-700/50 text-slate-400 dark:text-slate-500 font-black text-xs uppercase tracking-widest active:scale-95 transition-all"
                   >
                     {t.settings.notNow}
                   </button>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCloudStorageModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/40 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-slate-800 w-full max-w-md rounded-[32px] overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-700 p-8 flex flex-col gap-6"
            >
              <div className="flex flex-col items-center text-center mt-3 gap-4 relative">
                <button 
                  onClick={() => setShowCloudStorageModal(false)}
                  className="absolute -top-3 -right-3 p-1.5 px-3 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 dark:text-slate-500 transition-all font-bold text-sm cursor-pointer"
                >
                  ✕
                </button>

                <div className="relative">
                  <div className="absolute inset-0 rounded-3xl bg-blue-500/25 blur-xl animate-pulse" />
                  <div className="relative w-16 h-16 rounded-2xl bg-blue-50/90 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 flex items-center justify-center text-blue-600 dark:text-blue-400">
                    <Cloud size={32} strokeWidth={2.2} />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-tight uppercase tracking-tight">
                    {t.settings.cloudStorageModalTitle}
                  </h3>
                </div>
              </div>

              {googleToken ? (
                <div className="flex flex-col gap-4">
                  <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 flex items-center gap-3">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-black text-emerald-800 dark:text-emerald-400 uppercase tracking-wider">
                        {t.settings.cloudStorageConnectedTo}
                      </p>
                      {googleUser && (
                        <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                          {googleUser.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 flex flex-col gap-1">
                    <p className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                      {t.settings.cloudStorageTargetFile}
                    </p>
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                      📁 HamLog (Spreadsheet)
                    </p>
                    {googleSheetId && (
                      <a 
                        href={`https://docs.google.com/spreadsheets/d/${googleSheetId}/edit`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] font-bold text-blue-605 dark:text-blue-400 hover:underline mt-1 inline-block"
                      >
                        {t.settings.cloudStorageOpenSheets}
                      </a>
                    )}
                  </div>

                  <div className="flex flex-col gap-2.5 mt-2">
                    <p className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">
                      {t.settings.cloudStorageActionsTitle}
                    </p>

                    <button
                      onClick={handleCloudUpload}
                      disabled={isSyncingCloud}
                      className="w-full flex items-center justify-between p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 text-blue-700 dark:text-blue-400 transition-all font-bold text-xs cursor-pointer active:scale-95"
                    >
                      <span className="flex items-center gap-2">
                        <Upload size={14} />
                        {t.settings.cloudStorageUpload}
                      </span>
                      <ChevronRight size={14} />
                    </button>

                    <button
                      onClick={handleCloudDownload}
                      disabled={isSyncingCloud}
                      className="w-full flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/40 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-all font-bold text-xs cursor-pointer active:scale-95"
                    >
                      <span className="flex items-center gap-2">
                        <Download size={14} />
                        {t.settings.cloudStorageDownload}
                      </span>
                      <ChevronRight size={14} />
                    </button>

                    <button
                      onClick={handleCloudMerge}
                      disabled={isSyncingCloud}
                      className="w-full flex items-center justify-between p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/20 hover:bg-amber-100 dark:hover:bg-amber-900/30 text-amber-700 dark:text-amber-400 transition-all font-bold text-xs cursor-pointer active:scale-95"
                    >
                      <span className="flex items-center gap-2">
                        <RefreshCcw size={14} className={isSyncingCloud ? "animate-spin" : ""} />
                        {t.settings.cloudStorageMerge}
                      </span>
                      <ChevronRight size={14} />
                    </button>
                  </div>

                  <button 
                    onClick={handleDisconnectCloud}
                    disabled={isSyncingCloud}
                    className="w-full py-3.5 rounded-xl border border-rose-200 dark:border-rose-900/40 hover:bg-rose-50 dark:hover:bg-rose-950/10 text-rose-600 dark:text-rose-400 font-black text-[10px] uppercase tracking-wider mt-4 transition-all cursor-pointer active:scale-95"
                  >
                    {t.settings.cloudStorageDisconnectButton}
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed text-center px-4 font-medium">
                    {t.settings.cloudStorageConnectInfo}
                  </p>

                  <button 
                    onClick={handleConnectCloud}
                    disabled={isCloudLoading}
                    className="w-full py-4 rounded-2xl bg-blue-600 active:scale-[0.98] hover:bg-blue-700 text-white font-extrabold text-sm tracking-widest shadow-md shadow-blue-500/10 hover:shadow-lg hover:shadow-blue-500/20 active:shadow-none flex items-center justify-center gap-2.5 transition-all cursor-pointer border-0 uppercase"
                  >
                    <Cloud size={18} strokeWidth={3} className={isCloudLoading ? "animate-pulse" : ""} />
                    <span>{t.settings.cloudStorageConnectButton}</span>
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmModal 
        isOpen={isLoading}
        isLoading={true}
        title={t.settings.verifyLoginTitle}
        message={t.settings.verifyLoginProgress}
        onConfirm={() => {}}
        onCancel={() => {}}
      />

      <ConfirmModal 
        isOpen={isCheckingUpdate}
        isLoading={true}
        title={t.settings.verifyLoginTitle}
        message={t.settings.toastCheckingForUpdate}
        onConfirm={() => {}}
        onCancel={() => {}}
      />

      <ConfirmModal 
        isOpen={isProcessingPayPal}
        isLoading={true}
        title={t.settings.verifyPaymentTitle}
        message={t.settings.verifyPaymentProgress}
        onConfirm={() => {}}
        onCancel={() => {}}
      />

      <ConfirmModal 
        isOpen={isSyncing}
        isLoading={true}
        title={t.settings.processing.toUpperCase()}
        message={t.settings.updateLanguageProgress}
        onConfirm={() => {}}
        onCancel={() => {}}
      />

      <div className="mt-10 text-center flex flex-col gap-1">
         <p className="text-[10px] font-black text-slate-300 tracking-widest">{import.meta.env.VITE_APP_NAME || "HAMLOG PRO"} <span className="lowercase">v</span>{import.meta.env.VITE_APP_VERSION || "1.0"}</p>
         <p className="text-[9px] text-slate-400 font-medium">{t.settings.builtByOperators}</p>
      </div>
    </div>
  );
};
