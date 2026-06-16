import Papa from 'papaparse';
import { updateTranslations, translations as defaultTranslations } from '../translations';
import { setItem } from './indexedDB';

export const getCleanExportURL = (url: string): string => {
  if (!url) return "";
  
  // Format 1: Shared document link
  // e.g., https://docs.google.com/spreadsheets/d/1qATc5uji3YOVwzqIZ7ld_yo6hEIPE1aRPzeombmFInk/edit?usp=sharing
  const sheetIdMatch = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (sheetIdMatch && sheetIdMatch[1]) {
    const sheetId = sheetIdMatch[1];
    const gidMatch = url.match(/[#&?]gid=([0-9]+)/);
    const gidParam = gidMatch ? `&gid=${gidMatch[1]}` : "";
    return `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv${gidParam}`;
  }

  // Format 2: Already published to web CSV link
  // e.g., https://docs.google.com/spreadsheets/d/e/.../pub?output=csv
  return url;
};

export const parseCSVToTranslations = (csvText: string) => {
  const results = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.replace(/^\uFEFF/, '').trim().toUpperCase(),
  });

  const rawRows = results.data as Array<{ LANGUAGE?: string; LANGUANGE?: string; LANG?: string; TAG: string; TEXT: string }>;
  
  const translations: any = { 
    en: { nav: {}, dashboard: {}, qso: {}, settings: {}, toasts: {}, common: {}, languages: {}, pickers: {}, contact: {}, pwa: {}, friendlyWarning: {}, email: {} }, 
    ms: { nav: {}, dashboard: {}, qso: {}, settings: {}, toasts: {}, common: {}, languages: {}, pickers: {}, contact: {}, pwa: {}, friendlyWarning: {}, email: {} } 
  };

  // Group row items by language
  const enRows = rawRows.filter(row => {
    const lang = (row.LANGUAGE || row.LANGUANGE || row.LANG || '').toUpperCase().trim();
    return lang === 'ENGLISH' || lang === 'EN';
  });

  const msRows = rawRows.filter(row => {
    const lang = (row.LANGUAGE || row.LANGUANGE || row.LANG || '').toUpperCase().trim();
    return lang === 'MALAY' || lang === 'MS' || lang === 'MELAYU';
  });

  const processLanguageRows = (rows: typeof rawRows, langCode: 'en' | 'ms') => {
    let titleCount = 0;
    let callsignCount = 0;

    rows.forEach(row => {
      const tag = (row.TAG || '').trim();
      const text = row.TEXT || '';

      if (!tag) return;

      let section = '';
      let mappedTag = tag;

      if (tag === 'title') {
        titleCount++;
        if (titleCount === 1) {
          section = 'qso';
          mappedTag = 'recordQso';
        } else {
          section = 'settings';
          mappedTag = 'settingsTitle';
        }
      } else if (tag === 'callsign') {
        callsignCount++;
        section = callsignCount === 1 ? 'qso' : 'settings';
      } else if (tag === 'en' || tag === 'ms') {
        section = 'languages';
      } else {
        // Cari section secara dinamik daripada template defaultTranslations.en
        const enTemplate = defaultTranslations.en;
        for (const secKey of Object.keys(enTemplate)) {
          if (secKey === 'languages') continue; // Elakkan collision dengan tag bahasa individu
          const secObj = enTemplate[secKey as keyof typeof enTemplate];
          if (secObj && typeof secObj === 'object') {
            const cleanTag = tag.toLowerCase().replace(/[^a-z0-9]/g, '');
            const matchedKey = Object.keys(secObj).find(k => {
              const cleanKey = k.toLowerCase().replace(/[^a-z0-9]/g, '');
              return cleanKey === cleanTag;
            });
            if (matchedKey) {
              section = secKey;
              mappedTag = matchedKey;
              break;
            }
          }
        }
      }

      if (section && translations[langCode] && translations[langCode][section]) {
        translations[langCode][section][mappedTag] = text;
      }
    });
  };

  processLanguageRows(enRows, 'en');
  processLanguageRows(msRows, 'ms');

  return translations;
};

export const syncLanguages = async (url: string) => {
  let targetUrl = url;
  
  // Use the user's specific Google Sheets URL directly if VITE_TRANSLATION_SHEET_URL is the placeholder, empty, or dummy published CSV.
  const isPlaceholder = !targetUrl || 
                        targetUrl.includes("SJ6Z-C6Xo0hYlJ") || 
                        targetUrl.includes("2PACX-1v") || 
                        targetUrl.trim() === "";

  if (isPlaceholder) {
    targetUrl = "https://docs.google.com/spreadsheets/d/1qATc5uji3YOVwzqIZ7ld_yo6hEIPE1aRPzeombmFInk/edit?usp=sharing";
  }

  const proxyUrl = `/api/sync-translations?url=${encodeURIComponent(targetUrl)}`;
  console.log("Fetching translation database from server-side proxy:", proxyUrl);

  try {
    const response = await fetch(proxyUrl);
    if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
    
    const csvText = await response.text();
    const parsed = parseCSVToTranslations(csvText);
    
    // Update in-memory
    updateTranslations(parsed);
    
    // Cache it in both localStorage and IndexedDB
    localStorage.setItem("hamlog_translations", JSON.stringify(parsed));
    await setItem("hamlog_translations", parsed);
    
    return parsed;
  } catch (err) {
    console.log("Primary translation sync not available (using default translations / offline fallback)");
    
    const workingUrl = "https://docs.google.com/spreadsheets/d/1qATc5uji3YOVwzqIZ7ld_yo6hEIPE1aRPzeombmFInk/edit?usp=sharing";
    if (targetUrl !== workingUrl) {
      try {
        const fallbackProxyUrl = `/api/sync-translations?url=${encodeURIComponent(workingUrl)}`;
        const response = await fetch(fallbackProxyUrl);
        if (response.ok) {
          const csvText = await response.text();
          const parsed = parseCSVToTranslations(csvText);
          
          updateTranslations(parsed);
          localStorage.setItem("hamlog_translations", JSON.stringify(parsed));
          await setItem("hamlog_translations", parsed);
          return parsed;
        }
      } catch (fallbackErr) {
        console.log("Fallback translation fetch was skipped or offline");
      }
    }
    return null;
  }
};
