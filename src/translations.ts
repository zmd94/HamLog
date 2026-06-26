export type Language = 'en' | 'ms';

export type TranslationSchema = {
  nav: { home: string; logs: string; stats: string; settings: string; qsoLogsPageTitle: string; statsPageTitle: string };
  dashboard: { 
    recentLogs: string; 
    viewAll: string; 
    noLogs: string; 
    activeFilters: string; 
    solarStatus: string; 
    contestInfo: string;
    goodMorning: string;
    goodAfternoon: string;
    goodEvening: string;
    totalQso: string;
    today: string;
    fetchingPropagation: string;
    day: string;
    night: string;
    dataUnavailable: string;
    syncingCalendar: string;
    more: string;
    noUpcomingContests: string;
    dailyQso: string;
    searchContestPlaceholder: string;
    noContestResults: string;
    month: string;
    clearFilter: string;
    band: string;
  };
  qso: { 
    recordQso: string; 
    callsign: string; 
    frequency: string; 
    mode: string; 
    rstSent: string; 
    rstRcvd: string; 
    notes: string; 
    save: string; 
    edit: string; 
    duplicate: string; 
    delete: string;
    select: string;
    all: string;
    searchPlaceholder: string;
    dateRange: string;
    startDate: string;
    endDate: string;
    selected: string;
    records: string;
    localUtc: string;
    timeStart: string;
    timeEnd: string;
    myStationSection: string;
    signalReportSection: string;
    sentLabel: string;
    receivedLabel: string;
    prevBtn: string;
    nextBtn: string;
    contactStationSection: string;
    selectLocalUtc: string;
    selectBand: string;
    selectMode: string;
    dateLabel: string;
    powerLabel: string;
    saveNewBtn: string;
    saveEditBtn: string;
  };
  settings: { 
    settingsTitle: string; 
    profile: string; 
    callsign: string; 
    language: string; 
    version: string; 
    upgrade: string; 
    donate: string; 
    donateValue: string; 
    donateDescription: string; 
    logout: string; 
    logoutValue: string; 
    login: string; 
    loginValue: string; 
    display: string; 
    solar: string; 
    contest: string; 
    timeFormat: string; 
    dateFormat: string; 
    locationFormat: string; 
    backup: string; 
    import: string; 
    restore: string; 
    importDesc: string;
    backupDesc: string;
    restoreDesc: string;
    clear: string;
    editingCallsign: string;
    saveBtn: string;
    notifications: string;
    notificationsValue: string;
    choosePayment: string;
    donationAmountLabel: string;
    minDonationWarning: string;
    securePaymentLabel: string;
    verify: string;
    time12h: string;
    time24h: string;
    coordinate: string;
    gridSquare: string;
    statusOn: string;
    statusOff: string;
    columnVisibilityTitle: string;
    fieldSelectionLabel: string;
    fieldSelectionValue: string;
    power: string;
    contactName: string;
    comment: string;
    dataManagementTitle: string;
    autoTimeConversionLabel: string;
    autoTimeConversionOn: string;
    autoFillLabel: string;
    multiSelectLabel: string;
    locateButtonLabel: string;
    cloudStorageLabel: string;
    cloudStorageDesc: string;
    cloudStorageModalTitle: string;
    cloudStorageConnectInfo: string;
    cloudStorageConnectButton: string;
    cloudStorageConnectedTo: string;
    cloudStorageTargetFile: string;
    cloudStorageOpenSheets: string;
    cloudStorageActionsTitle: string;
    cloudStorageUpload: string;
    cloudStorageDownload: string;
    cloudStorageMerge: string;
    cloudStorageDisconnectButton: string;
    cloudStorageToastConnected: string;
    cloudStorageToastSettingUp: string;
    cloudStorageToastReady: string;
    cloudStorageToastFailedConnect: string;
    cloudStorageToastDisconnected: string;
    cloudStorageToastFailedDisconnect: string;
    cloudStorageToastFirstConnect: string;
    cloudStorageConfirmUpload: string;
    cloudStorageToastUploaded: string;
    cloudStorageToastFailedUpload: string;
    cloudStorageConfirmDownload: string;
    cloudStorageToastDownloaded: string;
    cloudStorageToastFailedDownload: string;
    cloudStorageConfirmMerge: string;
    cloudStorageToastMerged: string;
    cloudStorageToastFailedMerge: string;
    appearanceTitle: string;
    themeModeLabel: string;
    themeModeDark: string;
    themeModeLight: string;
    premiumSubscriber: string;
    freeOperator: string;
    locationAccessTitle: string;
    locationAccessMessage: string;
    internetAccessTitle: string;
    internetAccessMessage: string;
    allowAccess: string;
    notNow: string;
    processing: string;
    verifyLoginTitle: string;
    verifyLoginProgress: string;
    verifyPaymentTitle: string;
    verifyPaymentProgress: string;
    updateLanguageProgress: string;
    builtByOperators: string;
    exportQsoTitle: string;
    download: string;
    selectFormat: string;
    chooseInfoToInclude: string;
    selectedRecords: string;
    recordsReadyForExport: string;
    selectFormatTitle: string;
    myQthLabel: string;
    contactQthLabel: string;
    qslInfoLabel: string;
    statsSubtitle: string;
    growth: string;
    lastWeek: string;
    rank: string;
    qslStatus: string;
    bandUsage: string;
    noLogDataAvailable: string;
    modeDistribution: string;
    achievementRoadmap: string;
    current: string;
    statsLoggedCountPrefix: string;
    statsLoggedCountSuffix: string;
    systemUpdateLabel: string;
    systemUpdateValue: string;
    checkNow: string;
    everyDay: string;
    everyWeek: string;
    everyMonth: string;
    toastCheckingForUpdate: string;
    toastLatestUpdateInstalling: string;
    toastYouAreUpToDate: string;
  };
  toasts: { 
    saveSuccess: string; 
    deleteSuccess: string; 
    importSuccess: string; 
    syncStarted: string; 
    syncSuccess: string; 
    syncError: string; 
    syncSolarSuccess: string;
    syncSolarError: string;
    syncContestSuccess: string;
    syncContestError: string;
    premiumRequired: string; 
    loginRequired: string;
    toastLanguageChanged: string;
    toastLocationPremium: string;
    toastEnableLocateFirst: string;
    toastSolarPremium: string;
    toastSolarOn: string;
    toastSolarOff: string;
    toastContestPremium: string;
    toastContestOn: string;
    toastContestOff: string;
    toastAutoTimePremium: string;
    toastAutoTimeOn: string;
    toastAutoTimeOff: string;
    toastAutoFillPremium: string;
    toastAutoFillOn: string;
    toastAutoFillOff: string;
    toastMultiSelectPremium: string;
    toastMultiSelectOn: string;
    toastMultiSelectOff: string;
    toastThemePremium: string;
    toastCloudStoragePremium: string;
    toastThemeLight: string;
    toastThemeDark: string;
    toastCallsignUpdated: string;
    locationUpdatedSuccess: string;
    locationUpdatedError: string;
    invalidDateFormat: string;
    invalidTimeStartFormat: string;
    invalidTimeEndFormat: string;
    invalidRstSentFormat: string;
    invalidRstRcvdFormat: string;
    invalidFrequencyFormat: string;
    invalidPowerFormat: string;
    errorFillInPrefix: string;
    toastStatsPremium: string;
    toastDeleteTitle: string;
    toastDeleteMultipleTitle: string;
    toastLogoutTitle: string;
    toastLogoutMessage: string;
    toastDeleteMessage: string;
    toastDeleteMultipleMessage: string;
    toastLoggingOutProgress: string;
    restoreSecureLogout: string;
    restoreVerifyStatus: string;
    restoreErrNoCode: string;
    restoreLogoutFailed: string;
    restoreLogoutNetworkErr: string;
    restoreVerifyFailedSheet: string;
    restoreVerifyStillOn: string;
    restoreVerifyUnexpected: string;
    restoreVerifyNetworkErr: string;
    restoreRetryLogout: string;
    restoreRetryLogoutFailed: string;
    restoreRetryLogoutNetworkErr: string;
    restoreRetryVerifyFailedSheet: string;
    restoreRetryVerifyNetworkErr: string;
    restoreRetryVerifyStillOn: string;
    noInternetError: string;
    noInternetConnection: string;
    pleaseSetCallsign: string;
    paymentSuccess: string;
    paymentFailed: string;
  };
  common: { success: string; error: string; cancel: string; confirm: string; back: string; delete: string; logout: string; logoutConfirmBtn: string };
  pickers: {
    selectDate: string;
    selectTime: string;
    hour: string;
    min: string;
    cancel: string;
    confirm: string;
  };
  languages: { en: string; ms: string };
  contact: {
    contactTitle: string;
    contactDescription: string;
    emailLabel: string;
    openWhatsApp: string;
    openTelegram: string;
  };
  pwa: {
    installTitle: string;
    tagline: string;
    installBtn: string;
    dismissBtn: string;
    dontShowAgain: string;
    tipOther: string;
    nativeInstallTip: string;
    fallbackAlert: string;
  };
  friendlyWarning: {
    storageTitle: string;
    storageDescription: string;
    backupNotice: string;
    acknowledgeBtn: string;
  };
  email: {
    subject: string;
    emailTitle: string;
    emailGreeting: string;
    bodyPart1: string;
    bodyPart2: string;
    bodyPart3: string;
    emailFooter: string;
  };
};

export const translations: { en: TranslationSchema; ms: TranslationSchema } = {
  en: {
    nav: {
      home: "Home",
      logs: "Logs",
      stats: "Stats",
      settings: "Settings",
      qsoLogsPageTitle: "QSO Logs",
      statsPageTitle: "Statistics"
    },
    dashboard: {
      recentLogs: "Recent Logs",
      viewAll: "View All",
      noLogs: "No logs yet. Start logging!",
      activeFilters: "Active Filters",
      solarStatus: "Solar Status",
      contestInfo: "Contest Info",
      goodMorning: "Good morning",
      goodAfternoon: "Good afternoon",
      goodEvening: "Good evening",
      totalQso: "Total QSO",
      today: "Today",
      fetchingPropagation: "Fetching propagation...",
      day: "Day",
      night: "Night",
      dataUnavailable: "Data unavailable",
      syncingCalendar: "Syncing calendar...",
      more: "MORE",
      noUpcomingContests: "No upcoming contests found",
      dailyQso: "Daily QSOs",
      searchContestPlaceholder: "Search contest name...",
      noContestResults: "No results found for this search",
      month: "Month",
      clearFilter: "Clear",
      band: "Band"
    },
    qso: {
      recordQso: "New QSO Entry",
      callsign: "Callsign",
      frequency: "Frequency (MHz)",
      mode: "Mode",
      rstSent: "RST Sent",
      rstRcvd: "RST Rcvd",
      notes: "Notes",
      save: "Save QSO",
      edit: "Edit QSO",
      duplicate: "Duplicate QSO",
      delete: "Delete QSO",
      select: "SELECT",
      all: "ALL",
      searchPlaceholder: "Search callsign, date...",
      dateRange: "DATE RANGE",
      startDate: "Start Date",
      endDate: "End Date",
      selected: "Selected",
      records: "Records",
      localUtc: "LOCAL UTC",
      timeStart: "TIME START",
      timeEnd: "TIME END",
      myStationSection: "MY STATION",
      signalReportSection: "SIGNAL REPORT (RST)",
      sentLabel: "SENT",
      receivedLabel: "RECEIVED",
      prevBtn: "PREV",
      nextBtn: "NEXT",
      contactStationSection: "CONTACT STATION",
      selectLocalUtc: "Select LOCAL UTC",
      selectBand: "Select Band",
      selectMode: "Select Mode",
      dateLabel: "DATE",
      powerLabel: "POWER",
      saveNewBtn: "SAVE QSO",
      saveEditBtn: "SAVE CHANGES"
    },
    settings: {
      settingsTitle: "Settings",
      profile: "Profile",
      callsign: "Your Callsign",
      language: "Language",
      version: "Version",
      upgrade: "Upgrade to Premium",
      donate: "Donate",
      donateValue: "Support system development",
      donateDescription: "Instantly upgrade to PREMIUM by donating a minimum of €7.",
      logout: "Logout",
      logoutValue: "Securely sign out",
      login: "Login",
      loginValue: "Upgrade to Premium",
      display: "Display Preferences",
      solar: "Solar Status",
      contest: "Contest Info",
      timeFormat: "Time Format",
      dateFormat: "Date Format",
      locationFormat: "Location Format",
      backup: "Data & Backup",
      import: "Import logs (.adi)",
      restore: "Restore Data",
      importDesc: "Append QSOs to system",
      backupDesc: "Save all system data to file",
      restoreDesc: "Restore system from backup",
      clear: "Clear all logs",
      editingCallsign: "Editing Callsign...",
      saveBtn: "SAVE",
      notifications: "Notifications",
      notificationsValue: "Enabled",
      choosePayment: "Choose payment method",
      donationAmountLabel: "DONATION AMOUNT",
      minDonationWarning: "Minimum donation is €7",
      securePaymentLabel: "Secure Payment via PayPal",
      verify: "VERIFY",
      time12h: "12-Hour (AM/PM)",
      time24h: "24-Hour",
      coordinate: "Coordinate",
      gridSquare: "Grid Square",
      statusOn: "Status: ON",
      statusOff: "Status: OFF",
      columnVisibilityTitle: "QSO COLUMN VISIBILITY",
      fieldSelectionLabel: "Field Selection",
      fieldSelectionValue: "Choose which fields to show",
      power: "Power",
      contactName: "Contact Name",
      comment: "Comment",
      dataManagementTitle: "DATA MANAGEMENT",
      autoTimeConversionLabel: "Auto-Time Conversion",
      autoTimeConversionOn: "Status: ON (UTC 00:00)",
      autoFillLabel: "Auto-Fill Data",
      multiSelectLabel: "Multi-Select QSO",
      locateButtonLabel: "Locate Button",
      cloudStorageLabel: "Cloud Storage",
      cloudStorageDesc: "Sync logs & backup online to private Google Sheets",
      cloudStorageModalTitle: "Cloud Storage",
      cloudStorageConnectInfo: "Integrate your Google account to create a private online database using Google Sheets. A file named 'HamLog' will be automatically created.",
      cloudStorageConnectButton: "CONNECT",
      cloudStorageConnectedTo: "Connected to Google",
      cloudStorageTargetFile: "Target File",
      cloudStorageOpenSheets: "Open in Google Sheets ↗",
      cloudStorageActionsTitle: "Synchronization Actions",
      cloudStorageUpload: "Upload local data to Cloud",
      cloudStorageDownload: "Download Cloud data to local",
      cloudStorageMerge: "Merge local & Cloud data",
      cloudStorageDisconnectButton: "Disconnect Google Account",
      cloudStorageToastConnected: "Connected to Google Sheets",
      cloudStorageToastSettingUp: "Setting up 'HamLog' Spreadsheet...",
      cloudStorageToastReady: "'HamLog' Spreadsheet ready!",
      cloudStorageToastFailedConnect: "Failed to connect to Google",
      cloudStorageToastDisconnected: "Disconnected from Google Sheets",
      cloudStorageToastFailedDisconnect: "Failed to disconnect",
      cloudStorageToastFirstConnect: "Please connect your Google account first",
      cloudStorageConfirmUpload: "Are you sure you want to upload all QSO logs to Google Sheets? This will overwrite the existing content.",
      cloudStorageToastUploaded: "QSO logs successfully uploaded to Google Sheets!",
      cloudStorageToastFailedUpload: "Upload failed",
      cloudStorageConfirmDownload: "Are you sure you want to download all QSO logs from Google Sheets? This will overwrite your local logs.",
      cloudStorageToastDownloaded: "Successfully pulled {count} logs from Google Sheets!",
      cloudStorageToastFailedDownload: "Download failed",
      cloudStorageConfirmMerge: "Merge local and Google Sheets log data based on unique QSO IDs?",
      cloudStorageToastMerged: "Success! {count} total QSO records merged.",
      cloudStorageToastFailedMerge: "Merge failed",
      appearanceTitle: "Appearance",
      themeModeLabel: "Theme Mode",
      themeModeDark: "Dark Mode Active",
      themeModeLight: "Light Mode Active",
      premiumSubscriber: "Premium Subscriber",
      freeOperator: "Free Version Operator",
      locationAccessTitle: "Location Access",
      locationAccessMessage: "Do you grant permission to access your device location for the automatic QTH filling feature?",
      internetAccessTitle: "Internet Access Permission",
      internetAccessMessage: "Do you grant permission to access the internet to load live Solar Status or Contest Info?",
      allowAccess: "ALLOW ACCESS",
      notNow: "NOT NOW",
      processing: "PROCESSING",
      verifyLoginTitle: "PROCESSING",
      verifyLoginProgress: "Please wait while we verify your Login...",
      verifyPaymentTitle: "PROCESSING PAYMENT",
      verifyPaymentProgress: "Please wait while we verify your payment and activate Premium...",
      updateLanguageProgress: "Please wait while we update the language database...",
      builtByOperators: "Built for operators, by operators.",
      exportQsoTitle: "Export QSO",
      download: "DOWNLOAD",
      selectFormat: "SELECT FORMAT",
      chooseInfoToInclude: "CHOOSE INFO TO INCLUDE",
      selectedRecords: "SELECTED RECORDS",
      recordsReadyForExport: "Records ready for export",
      selectFormatTitle: "Select Format",
      myQthLabel: "MY QTH",
      contactQthLabel: "CONTACT QTH",
      qslInfoLabel: "QSL INFO",
      statsSubtitle: "Detailed overview of your operations",
      growth: "Growth",
      lastWeek: "LAST WEEK",
      rank: "Rank",
      qslStatus: "QSL Status",
      bandUsage: "Band Usage",
      noLogDataAvailable: "No Log Data Available",
      modeDistribution: "Mode Distribution",
      achievementRoadmap: "Achievement Roadmap",
      current: "Current",
      statsLoggedCountPrefix: "You have",
      statsLoggedCountSuffix: "logged QSOs",
      systemUpdateLabel: "System Update",
      systemUpdateValue: "Select system update interval",
      checkNow: "Check Now",
      everyDay: "Every Day",
      everyWeek: "Every Week",
      everyMonth: "Every Month",
      toastCheckingForUpdate: "Checking for update...",
      toastLatestUpdateInstalling: "Latest update installing",
      toastYouAreUpToDate: "You’re up to date"
    },
    toasts: {
      saveSuccess: "QSO Saved Successfully!",
      deleteSuccess: "QSO Deleted Successfully!",
      importSuccess: "ADIF Imported Successfully!",
      syncStarted: "Syncing language database...",
      syncSuccess: "Language database updated!",
      syncError: "Sync failed. Using local storage.",
      syncSolarSuccess: "Solar status data updated successfully!",
      syncSolarError: "Failed to update solar status data.",
      syncContestSuccess: "Contest info updated successfully!",
      syncContestError: "Failed to update contest info.",
      premiumRequired: "This feature requires PREMIUM version",
      loginRequired: "Please login to access this feature",
      toastLanguageChanged: "Language changed to",
      toastLocationPremium: "Location Format is a Premium feature",
      toastEnableLocateFirst: "Please enable Locate Button first",
      toastSolarPremium: "Solar Status is a Premium feature",
      toastSolarOn: "Solar Status turned ON",
      toastSolarOff: "Solar Status turned OFF",
      toastContestPremium: "Contest Info is a Premium feature",
      toastContestOn: "Contest Info turned ON",
      toastContestOff: "Contest Info turned OFF",
      toastAutoTimePremium: "Auto-Time Conversion is a Premium feature",
      toastAutoTimeOn: "Auto-Time Conversion turned ON (UTC 00:00)",
      toastAutoTimeOff: "Auto-Time Conversion turned OFF",
      toastAutoFillPremium: "Auto-Fill is a Premium feature",
      toastAutoFillOn: "Auto-Fill turned ON",
      toastAutoFillOff: "Auto-Fill turned OFF",
      toastMultiSelectPremium: "Multi-Select is a Premium feature",
      toastMultiSelectOn: "Multi-Select turned ON",
      toastMultiSelectOff: "Multi-Select turned OFF",
      toastThemePremium: "Theme switching is a Premium feature",
      toastCloudStoragePremium: "Cloud Storage is a Premium feature",
      toastThemeLight: "Switched to Light Mode",
      toastThemeDark: "Switched to Dark Mode",
      toastCallsignUpdated: "Callsign updated to {call}",
      locationUpdatedSuccess: "Location updated successfully",
      locationUpdatedError: "Error getting location. Check permissions.",
      invalidDateFormat: "Invalid DATE format! Expected: ",
      invalidTimeStartFormat: "Invalid TIME START format! Expected: ",
      invalidTimeEndFormat: "Invalid TIME END format! Expected: ",
      invalidRstSentFormat: "Invalid SIGNAL report SENT format! Expected 2 to 3 digits; allows + or -",
      invalidRstRcvdFormat: "Invalid SIGNAL report RECEIVED format! Expected 2 to 3 digits; allows + or -",
      invalidFrequencyFormat: "Invalid FREQUENCY! Expected range: ",
      invalidPowerFormat: "Invalid POWER! Expected only numbers optionally followed by W or w",
      errorFillInPrefix: "Error. Please fill in",
      toastStatsPremium: "Statistic Info is a Premium feature",
      toastDeleteTitle: "Delete Log?",
      toastDeleteMultipleTitle: "Delete Multiple Logs?",
      toastLogoutTitle: "Logout?",
      toastLogoutMessage: "Are you sure you want to logout? Your Premium version will be locked until the next login, but your logs will be preserved.",
      toastDeleteMessage: "This QSO record will be permanently removed from your local device.",
      toastDeleteMultipleMessage: "Are you sure you want to delete selected records?",
      toastLoggingOutProgress: "Please wait while we log you out...",
      restoreSecureLogout: "Logging out securely before restore...",
      restoreVerifyStatus: "Verifying status from Google Sheet...",
      restoreErrNoCode: "Error. Unlock code not found for Premium user.",
      restoreLogoutFailed: "Logout failed. Restore cancelled.",
      restoreLogoutNetworkErr: "Network error during logout. Restore cancelled.",
      restoreVerifyFailedSheet: "Failed to verify logout status from Google Sheet. Restore cancelled.",
      restoreVerifyStillOn: "Verification failed: Status in Google Sheet is still 1. Restore cancelled.",
      restoreVerifyUnexpected: "Verification failed: Unexpected status '{status}'. Restore cancelled.",
      restoreVerifyNetworkErr: "Network error while verifying logout status. Restore cancelled.",
      restoreRetryLogout: "Status is still 1. Retrying logout once more...",
      restoreRetryLogoutFailed: "Second logout attempt failed. Restore cancelled.",
      restoreRetryLogoutNetworkErr: "Network error during second logout attempt. Restore cancelled.",
      restoreRetryVerifyFailedSheet: "Failed to verify second logout status from Google Sheet. Restore cancelled.",
      restoreRetryVerifyNetworkErr: "Network error while verifying second logout status. Restore cancelled.",
      restoreRetryVerifyStillOn: "Second verification failed: Status in Google Sheet is still 1. Restore cancelled.",
      noInternetError: "Process cancelled. No internet connection.",
      noInternetConnection: "No internet connection",
      pleaseSetCallsign: "Please set your callsign",
      paymentSuccess: "Payment Successful! Welcome to PREMIUM.",
      paymentFailed: "Payment failed or cancelled"
    },
    common: {
      success: "Success",
      error: "Error",
      cancel: "Cancel",
      confirm: "Confirm",
      back: "Back",
      delete: "Delete",
      logout: "Logout",
      logoutConfirmBtn: "Logout"
    },
    pickers: {
      selectDate: "Select Date",
      selectTime: "Select Time",
      hour: "Hour",
      min: "Min",
      cancel: "Cancel",
      confirm: "Confirm"
    },
    languages: {
      en: "English",
      ms: "Bahasa Melayu"
    },
    contact: {
      contactTitle: "Contact Us",
      contactDescription: "Please reach out to the developer for any assistance, feedback or further inquiries regarding HamLog.",
      emailLabel: "Official Email",
      openWhatsApp: "Chat on WhatsApp",
      openTelegram: "Chat on Telegram"
    },
    pwa: {
      installTitle: "HamLog Pro",
      tagline: "Get this app on your smartphone, tablet or desktop computer",
      installBtn: "INSTALL",
      dismissBtn: "MAYBE LATER",
      dontShowAgain: "Don't show this again",
      tipOther: "Tip: If the prompt doesn't open automatically, look for the 'Install App' icon or '+' in your browser's address bar.",
      nativeInstallTip: "Press the button below to install HamLog Pro directly onto your device.",
      fallbackAlert: "Please use your browser menu (share icon, three dots, or the '+' icon in the address bar) to install this app."
    },
    friendlyWarning: {
      storageTitle: "Storage Warning",
      storageDescription: "All your QSO logs and system settings are stored locally on the same storage engine as the default web browser on your device.",
      backupNotice: "If you clear your web browser's cache, cookies or site data, your local storage will be permanently deleted. You are strongly advised to perform a backup (such as ADIF or JSON) before clearing browser data.",
      acknowledgeBtn: "ACKNOWLEDGE"
    },
    email: {
      subject: "HamLog Pro Premium Unlock Code",
      emailTitle: "HamLog Pro Premium",
      emailGreeting: "Thank you for your donation, {callsign}!",
      bodyPart1: "Your account has been automatically upgraded to PREMIUM.",
      bodyPart2: "Your unique UNLOCK CODE is below. Please keep it for your reference or to activate on another device:",
      bodyPart3: "If you need to log in again on any device, simply enter this code in the settings page.",
      emailFooter: "This is an automated message from HamLog Pro. Please do not reply."
    }
  },
  ms: {
    nav: {
      home: "Utama",
      logs: "Log",
      stats: "Statistik",
      settings: "Tetapan",
      qsoLogsPageTitle: "Log QSO",
      statsPageTitle: "Statistik Operasi"
    },
    dashboard: {
      recentLogs: "Log Terkini",
      viewAll: "Lihat Semua",
      noLogs: "Tiada log lagi. Mulakan log anda!",
      activeFilters: "Penapis Aktif",
      solarStatus: "Status Solar",
      contestInfo: "Info Pertandingan",
      goodMorning: "Selamat pagi",
      goodAfternoon: "Selamat petang",
      goodEvening: "Selamat malam",
      totalQso: "Jumlah QSO",
      today: "Hari Ini",
      fetchingPropagation: "Memuat turun...",
      day: "Siang",
      night: "Malam",
      dataUnavailable: "Data tidak tersedia",
      syncingCalendar: "Proses penyelarasan...",
      more: "MORE",
      noUpcomingContests: "Tiada pertandingan yang akan datang",
      dailyQso: "QSO HARIAN",
      searchContestPlaceholder: "Cari nama pertandingan...",
      noContestResults: "Tiada keputusan ditemui bagi carian ini",
      month: "Bulan",
      clearFilter: "Padam",
      band: "Band"
    },
    qso: {
      recordQso: "Kemasukan QSO Baru",
      callsign: "Panggilan",
      frequency: "Frekuensi (MHz)",
      mode: "Mod",
      rstSent: "RST Dihantar",
      rstRcvd: "RST Diterima",
      notes: "Nota",
      save: "Simpan QSO",
      edit: "Edit QSO",
      duplicate: "Salin QSO",
      delete: "Padam QSO",
      select: "PILIH",
      all: "SEMUA",
      searchPlaceholder: "Cari panggilan, tarikh...",
      dateRange: "JULAT TARIKH",
      startDate: "Tarikh Mula",
      endDate: "Tarikh Tamat",
      selected: "Terpilih",
      records: "Rekod",
      localUtc: "LOCAL UTC",
      timeStart: "WAKTU MULA",
      timeEnd: "WAKTU TAMAT",
      myStationSection: "STESEN SAYA",
      signalReportSection: "LAPORAN ISYARAT (RST)",
      sentLabel: "DIHANTAR",
      receivedLabel: "DITERIMA",
      prevBtn: "SEBELUM",
      nextBtn: "SETERUSNYA",
      contactStationSection: "STESEN HUBUNGAN",
      selectLocalUtc: "Pilih LOCAL UTC",
      selectBand: "Pilih Band",
      selectMode: "Pilih Mod",
      dateLabel: "TARIKH",
      powerLabel: "KUASA",
      saveNewBtn: "SIMPAN QSO",
      saveEditBtn: "KEMAS KINI"
    },
    settings: {
      settingsTitle: "Tetapan",
      profile: "Profil",
      callsign: "Panggilan Anda",
      language: "Bahasa",
      version: "Versi",
      upgrade: "Naik Taraf Ke Premium",
      donate: "Sumbangan",
      donateValue: "Sokongan pembangunan sistem",
      donateDescription: "Naik taraf ke PREMIUM serta-merta dengan sumbangan minimum €7.",
      logout: "Log Keluar",
      logoutValue: "Daftar keluar dengan selamat",
      login: "Log Masuk",
      loginValue: "Naik Taraf Ke Premium",
      display: "Keutamaan Paparan",
      solar: "Status Solar",
      contest: "Info Pertandingan",
      timeFormat: "Format Masa",
      dateFormat: "Format Tarikh",
      locationFormat: "Format Lokasi",
      backup: "Data & Sandaran",
      import: "Import rekod (.adi)",
      restore: "Pulihkan Data",
      importDesc: "Tambah QSO ke sistem",
      backupDesc: "Simpan data ke fail",
      restoreDesc: "Pulihkan dari sandaran",
      clear: "Padam semua rekod",
      editingCallsign: "Mengedit Callsign...",
      saveBtn: "SIMPAN",
      notifications: "Notifikasi",
      notificationsValue: "Aktif",
      choosePayment: "Pilih kaedah pembayaran",
      donationAmountLabel: "JUMLAH SUMBANGAN",
      minDonationWarning: "Sumbangan minimum adalah €7",
      securePaymentLabel: "Pembayaran Selamat melalui PayPal",
      verify: "PENGESAHAN",
      time12h: "12-Jam (pagi/ptg)",
      time24h: "24-Jam",
      coordinate: "Koordinat",
      gridSquare: "Grid Square",
      statusOn: "Status: AKTIF",
      statusOff: "Status: MATI",
      columnVisibilityTitle: "KEBOLEHNAMPAKAN KOLUM QSO",
      fieldSelectionLabel: "Pilihan Medan",
      fieldSelectionValue: "Pilih medan untuk dipaparkan",
      power: "Kuasa",
      contactName: "Nama Hubungan",
      comment: "Nota",
      dataManagementTitle: "PENGURUSAN DATA",
      autoTimeConversionLabel: "Auto-Time Conversion",
      autoTimeConversionOn: "Status: AKTIF (UTC 00:00)",
      autoFillLabel: "Isian Automatik Data",
      multiSelectLabel: "Pilihan Pelbagai QSO",
      locateButtonLabel: "Butang Lokasi",
      cloudStorageLabel: "Satelit Awan (Cloud Storage)",
      cloudStorageDesc: "Simpan & sandar logs secara dalam talian ke Google Sheets",
      cloudStorageModalTitle: "Penyimpanan Awan",
      cloudStorageConnectInfo: "Hubungkan akaun Google anda untuk membina pangkalan data dalam talian peribadi menggunakan Google Sheets. Fail bertajuk 'HamLog' akan dijanakan secara automatik.",
      cloudStorageConnectButton: "SAMBUNG",
      cloudStorageConnectedTo: "Tersambung ke Google",
      cloudStorageTargetFile: "Fail Sasaran",
      cloudStorageOpenSheets: "Buka di Google Sheets ↗",
      cloudStorageActionsTitle: "Tindakan Penyegerakan",
      cloudStorageUpload: "Muat naik data tempatan",
      cloudStorageDownload: "Muat turun data Cloud",
      cloudStorageMerge: "Gabung data tempatan & Cloud",
      cloudStorageDisconnectButton: "Putuskan Sambungan Google",
      cloudStorageToastConnected: "Tersambung ke Google Sheets",
      cloudStorageToastSettingUp: "Menyediakan Google Sheet 'HamLog'...",
      cloudStorageToastReady: "Google Sheet 'HamLog' sedia!",
      cloudStorageToastFailedConnect: "Gagal menyambung ke Google",
      cloudStorageToastDisconnected: "Terputus sambungan dari Google Sheets",
      cloudStorageToastFailedDisconnect: "Gagal memutuskan sambungan",
      cloudStorageToastFirstConnect: "Sila sambungkan akaun Google anda terlebih dahulu",
      cloudStorageConfirmUpload: "Adakah anda pasti mahu memuat naik semua log QSO ke Google Sheets? Ini akan menggantikan kandungan sedia ada.",
      cloudStorageToastUploaded: "Log QSO berjaya dimuat naik ke Google Sheets!",
      cloudStorageToastFailedUpload: "Muat naik gagal",
      cloudStorageConfirmDownload: "Adakah anda pasti mahu memuat turun semua log QSO dari Google Sheets? Ini akan menggantikan log tempatan anda.",
      cloudStorageToastDownloaded: "Berjaya ditarik {count} log dari Google Sheets!",
      cloudStorageToastFailedDownload: "Muat turun gagal",
      cloudStorageConfirmMerge: "Gabungkan data tempatan dan Google Sheets berdasarkan ID unik QSO?",
      cloudStorageToastMerged: "Selesai! {count} total rekod QSO telah digabungkan.",
      cloudStorageToastFailedMerge: "Merge gagal",
      appearanceTitle: "Rupa Paras",
      themeModeLabel: "Mod Tema",
      themeModeDark: "Mod Gelap Aktif",
      themeModeLight: "Mod Terang Aktif",
      premiumSubscriber: "Pelanggan Premium",
      freeOperator: "Operator Versi Percuma",
      locationAccessTitle: "Akses Lokasi",
      locationAccessMessage: "Adakah anda memberi kebenaran untuk mengakses lokasi peranti anda bagi tujuan isian automatik medan QTH?",
      internetAccessTitle: "Kebenaran Akses Internet",
      internetAccessMessage: "Adakah anda memberi kebenaran untuk mengakses internet bagi memuatkan Status Solar atau Maklumat Kontes secara langsung?",
      allowAccess: "BENARKAN AKSES",
      notNow: "BUKAN SEKARANG",
      processing: "PROSES",
      verifyLoginTitle: "PROSES PENGESAHAN",
      verifyLoginProgress: "Sila tunggu sementara kami mengesahkan Log Masuk anda...",
      verifyPaymentTitle: "PROSES PEMBAYARAN",
      verifyPaymentProgress: "Sila tunggu sementara kami mengesahkan pembayaran anda dan mengaktifkan Premium...",
      updateLanguageProgress: "Sila tunggu sementara kami mengemaskini pangkalan data bahasa...",
      builtByOperators: "Dibina untuk operator, oleh operator.",
      exportQsoTitle: "Eksport QSO",
      download: "MUAT TURUN",
      selectFormat: "PILIH FORMAT",
      chooseInfoToInclude: "PILIH MAKLUMAT UNTUK DIMASUKKAN",
      selectedRecords: "REKOD DIPILIH",
      recordsReadyForExport: "Rekod sedia untuk dieksport",
      selectFormatTitle: "Pilih Format",
      myQthLabel: "MY QTH",
      contactQthLabel: "CONTACT QTH",
      qslInfoLabel: "QSL INFO",
      statsSubtitle: "Gambaran keseluruhan operasi anda",
      growth: "Pertumbuhan",
      lastWeek: "MINGGU LEPAS",
      rank: "Pangkat",
      qslStatus: "Status QSL",
      bandUsage: "Kegunaan Band",
      noLogDataAvailable: "Tiada Data Log Tersedia",
      modeDistribution: "Agihan Mod",
      achievementRoadmap: "Prasarana Pencapaian",
      current: "Semasa",
      statsLoggedCountPrefix: "Anda mempunyai",
      statsLoggedCountSuffix: "QSO yang direkodkan",
      systemUpdateLabel: "Kemaskini Sistem",
      systemUpdateValue: "Pilih tempoh kemaskini sistem",
      checkNow: "Semak Sekarang",
      everyDay: "Setiap Hari",
      everyWeek: "Setiap Minggu",
      everyMonth: "Setiap Bulan",
      toastCheckingForUpdate: "Menyemak kemaskini...",
      toastLatestUpdateInstalling: "Memasang kemaskini terbaharu...",
      toastYouAreUpToDate: "Sistem anda adalah yang terbaharu"
    },
    toasts: {
      saveSuccess: "QSO Berjaya Disimpan!",
      deleteSuccess: "QSO Berjaya Dipadam!",
      importSuccess: "ADIF Berjaya Diimport!",
      syncStarted: "Menyelaras pangkalan data bahasa...",
      syncSuccess: "Pangkalan data bahasa dikemaskini!",
      syncError: "Penyelarasan gagal. Menggunakan memori tempatan.",
      syncSolarSuccess: "Status solar berjaya dikemaskini!",
      syncSolarError: "Gagal mengemaskini status solar.",
      syncContestSuccess: "Maklumat pertandingan berjaya dikemaskini!",
      syncContestError: "Gagal mengemaskini maklumat pertandingan.",
      premiumRequired: "Fungsi ini memerlukan versi PREMIUM",
      loginRequired: "Sila log masuk untuk menggunakan fungsi ini",
      toastLanguageChanged: "Bahasa ditukar ke",
      toastLocationPremium: "Format Lokasi adalah fungsi Premium",
      toastEnableLocateFirst: "Sila aktifkan Butang Lokasi terlebih dahulu",
      toastSolarPremium: "Solar Status adalah fungsi Premium",
      toastSolarOn: "Solar Status ditukar ke AKTIF",
      toastSolarOff: "Solar Status ditukar ke MATI",
      toastContestPremium: "Maklumat Pertandingan adalah fungsi Premium",
      toastContestOn: "Maklumat Pertandingan ditukar ke AKTIF",
      toastContestOff: "Maklumat Pertandingan ditukar ke MATI",
      toastAutoTimePremium: "Auto-Time Conversion adalah fungsi Premium",
      toastAutoTimeOn: "Auto-Time Conversion ditukar ke AKTIF (UTC 00:00)",
      toastAutoTimeOff: "Auto-Time Conversion ditukar ke MATI",
      toastAutoFillPremium: "Isian Automatik Data adalah fungsi Premium",
      toastAutoFillOn: "Isian Automatik ditukar ke AKTIF",
      toastAutoFillOff: "Isian Automatik ditukar ke MATI",
      toastMultiSelectPremium: "Multi-Select adalah fungsi Premium",
      toastMultiSelectOn: "Pilihan Pelbagai ditukar ke AKTIF",
      toastMultiSelectOff: "Pilihan Pelbagai ditukar ke MATI",
      toastThemePremium: "Penukaran tema adalah fungsi Premium",
      toastCloudStoragePremium: "Penyimpanan Awan adalah fungsi Premium",
      toastThemeLight: "Ditukar ke Mod Terang",
      toastThemeDark: "Ditukar ke Mod Gelap",
      toastCallsignUpdated: "Callsign dikemaskini kepada {call}",
      locationUpdatedSuccess: "Lokasi berjaya dikemaskini!",
      locationUpdatedError: "Gagal mendapatkan lokasi. Sila semak kebenaran akses.",
      invalidDateFormat: "Format TARIKH tidak sah! Dijangka: ",
      invalidTimeStartFormat: "Format MASA MULA tidak sah! Dijangka: ",
      invalidTimeEndFormat: "Format MASA TAMAT tidak sah! Dijangka: ",
      invalidRstSentFormat: "Format SIGNAL report SENT tidak sah! Dijangka 2 hingga 3 digit; membenarkan + atau -",
      invalidRstRcvdFormat: "Format SIGNAL report RECEIVED tidak sah! Dijangka 2 hingga 3 digit; membenarkan + atau -",
      invalidFrequencyFormat: "FREKUENSI tidak sah! Jarak dijangka: ",
      invalidPowerFormat: "Format POWER tidak sah! Hanya nombor digit dan huruf W atau w sahaja dibenarkan",
      errorFillInPrefix: "Ralat. Sila isi",
      toastStatsPremium: "Maklumat Statistik adalah fungsi Premium",
      toastDeleteTitle: "Padam Log?",
      toastDeleteMultipleTitle: "Padam Pelbagai Log?",
      toastLogoutTitle: "Daftar Keluar?",
      toastLogoutMessage: "Adakah anda pasti mahu mendaftar keluar? Versi Premium anda akan dikunci sehingga log masuk seterusnya, tetapi log anda akan dipelihara.",
      toastDeleteMessage: "Rekod QSO ini akan dipadam secara kekal daripada peranti tempatan anda.",
      toastDeleteMultipleMessage: "Adakah anda pasti mahu memadam rekod yang dipilih?",
      toastLoggingOutProgress: "Sila tunggu sementara kami mendaftar keluar anda...",
      restoreSecureLogout: "Daftar keluar dengan selamat sebelum sandaran dipulihkan...",
      restoreVerifyStatus: "Mengesahkan status daripada Google Sheet...",
      restoreErrNoCode: "Ralat. Kod nyahkunci tidak ditemui untuk pengguna Premium.",
      restoreLogoutFailed: "Daftar keluar gagal. Pemulihan dibatalkan.",
      restoreLogoutNetworkErr: "Ralat rangkaian semasa daftar keluar. Pemulihan dibatalkan.",
      restoreVerifyFailedSheet: "Gagal mengesahkan status log keluar dari Google Sheet. Pemulihan dibatalkan.",
      restoreVerifyStillOn: "Pengesahan gagal: Status dalam Google Sheet masih lagi 1. Pemulihan dibatalkan.",
      restoreVerifyUnexpected: "Pengesahan luar jangkaan: Status '{status}'. Pemulihan dibatalkan.",
      restoreVerifyNetworkErr: "Ralat rangkaian semasa mengesahkan status daftar keluar. Pemulihan dibatalkan.",
      restoreRetryLogout: "Status masih bernilai 1. Mencuba daftar keluar sekali lagi...",
      restoreRetryLogoutFailed: "Percubaan kedua daftar keluar gagal. Pemulihan dibatalkan.",
      restoreRetryLogoutNetworkErr: "Ralat rangkaian semasa cuba daftar keluar kedua. Pemulihan dibatalkan.",
      restoreRetryVerifyFailedSheet: "Gagal mengesahkan status log keluar kedua dari Google Sheet. Pemulihan dibatalkan.",
      restoreRetryVerifyNetworkErr: "Ralat rangkaian semasa mengesahkan status daftar keluar kedua. Pemulihan dibatalkan.",
      restoreRetryVerifyStillOn: "Pengesahan kali kedua gagal: Status dalam Google Sheet masih lagi 1. Pemulihan dibatalkan.",
      noInternetError: "Proses dibatalkan. Tiada sambungan internet.",
      noInternetConnection: "Tiada sambungan internet",
      pleaseSetCallsign: "Sila tetapkan callsign anda",
      paymentSuccess: "Pembayaran Berjaya! Selamat datang ke versi PREMIUM.",
      paymentFailed: "Pembayaran gagal atau dibatalkan"
    },
    common: {
      success: "Berjaya",
      error: "Ralat",
      cancel: "Batal",
      confirm: "Sahkan",
      back: "Kembali",
      delete: "Padam",
      logout: "Daftar Keluar",
      logoutConfirmBtn: "Daftar Keluar"
    },
    pickers: {
      selectDate: "Pilih Tarikh",
      selectTime: "Pilih Waktu",
      hour: "Jam",
      min: "Minit",
      cancel: "Batal",
      confirm: "Sahkan"
    },
    languages: {
      en: "English",
      ms: "Bahasa Melayu"
    },
    contact: {
      contactTitle: "Hubungi Kami",
      contactDescription: "Sila hubungi pembangun sistem untuk sebarang bantuan, maklum balas atau pertanyaan lanjut mengenai HamLog.",
      emailLabel: "E-mel Rasmi",
      openWhatsApp: "Hubungi via WhatsApp",
      openTelegram: "Hubungi via Telegram"
    },
    pwa: {
      installTitle: "HamLog Pro",
      tagline: "Dapatkan apl ini di telefon pintar, tablet atau komputer desktop anda",
      installBtn: "PASANG",
      dismissBtn: "LAIN KALI",
      dontShowAgain: "Jangan tunjukkan lagi",
      tipOther: "Tip: Jika tetingkap pemasangan tidak muncul, ketik ikon pasang atau '+' di bar alamat pelayar anda.",
      nativeInstallTip: "Ketik butang di bawah untuk memasang HamLog Pro terus ke dalam peranti anda.",
      fallbackAlert: "Sila buka menu pelayar anda (ikon kongsi/tiga titik atau tanda '+') di bar alamat untuk memasang aplikasi ini."
    },
    friendlyWarning: {
      storageTitle: "Amaran Storan",
      storageDescription: "Semua log QSO dan tetapan sistem anda disimpan secara tempatan pada enjin storan yang sama dengan pelayar web utama peranti anda.",
      backupNotice: "Jika anda mengosongkan cache, kuki, atau data tapak pelayar web anda, storan tempatan anda akan dipadamkan secara kekal. Anda amat dinasihatkan membuat sandaran (seperti ADIF atau JSON) sebelum mengosongkan data pelayar.",
      acknowledgeBtn: "SAYA FAHAM"
    },
    email: {
      subject: "Kod Buka Kunci Premium HamLog Pro",
      emailTitle: "HamLog Pro Premium",
      emailGreeting: "Terima kasih atas sumbangan anda, {callsign}!",
      bodyPart1: "Akaun anda telah dinaik taraf secara automatik ke versi PREMIUM.",
      bodyPart2: "KOD BUKA KUNCI unik anda adalah di bawah. Sila simpan untuk rujukan anda atau untuk pengaktifan pada peranti lain:",
      bodyPart3: "Jika anda perlu log masuk semula pada mana-mana peranti, masukkan sahaja kod ini di halaman tetapan.",
      emailFooter: "Mesej ini dihantar secara automatik oleh HamLog Pro. Sila jangan balas emel ini."
    }
  }
};

const deepMerge = (target: any, source: any) => {
  for (const key in source) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      if (!target[key]) target[key] = {};
      deepMerge(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
};

export const updateTranslations = (newTranslations: Partial<typeof translations>) => {
  if (newTranslations.en) {
    deepMerge(translations.en, newTranslations.en);
  }
  if (newTranslations.ms) {
    deepMerge(translations.ms, newTranslations.ms);
  }
};

// Auto-load cached database immediately upon module load, before React starts rendering!
try {
  if (typeof window !== "undefined" && window.localStorage) {
    const cached = window.localStorage.getItem("hamlog_translations");
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed.en) {
        deepMerge(translations.en, parsed.en);
      }
      if (parsed.ms) {
        deepMerge(translations.ms, parsed.ms);
      }
    }
  }
} catch (e) {
  console.error("Auto load translations cache failed", e);
}
