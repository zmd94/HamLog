import React, { useState } from "react";
import { QSO, UserSettings } from "../types";
import { X, Download, CheckSquare, Square, ChevronDown } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "../lib/utils";
import { translations } from "../translations";
import { SelectionModal } from "./ui/SelectionModal";

interface ExportQsoProps {
  logs: QSO[];
  onCancel: () => void;
  settings: UserSettings;
}

export const ExportQso: React.FC<ExportQsoProps> = ({ logs, onCancel, settings }) => {
  const t = translations[settings.language || 'en'];
  const [exportFormat, setExportFormat] = useState<"CSV" | "ADIF">("ADIF");
  const [showFormatSelector, setShowFormatSelector] = useState(false);
  const [exportColumns, setExportColumns] = useState({
    mode: true,
    power: true,
    myQth: true,
    contactQth: true,
    contactName: true,
    comment: true,
    qslInfo: true,
  });

  const handleExport = () => {
    const now = new Date();
    const filenameTime = now.getFullYear().toString() + 
                        (now.getMonth() + 1).toString().padStart(2, '0') + 
                        now.getDate().toString().padStart(2, '0') + "_" + 
                        now.getHours().toString().padStart(2, '0') + 
                        now.getMinutes().toString().padStart(2, '0');
    const filename = `HamLog_${filenameTime}.${exportFormat.toLowerCase()}`;

    let content = "";
    if (exportFormat === "CSV") {
      const headers = ["DATE", "TIME_ON", "CALL", "FREQ", "BAND", "RST_SENT", "RST_RCVD", "STATION CALLSIGN"];
      if (exportColumns.mode) headers.push("MODE");
      if (exportColumns.power) headers.push("POWER");
      if (exportColumns.myQth) headers.push("MY_QTH");
      if (exportColumns.contactQth) headers.push("CONTACT_QTH");
      if (exportColumns.contactName) headers.push("CONTACT_NAME");
      if (exportColumns.comment) headers.push("COMMENT");
      if (exportColumns.qslInfo) headers.push("QSL_PSE", "QSL_TNX");

      content = headers.join(",") + "\n";
      logs.forEach(log => {
        let exportDate = log.date;
        let exportTime = log.timeStart;

        if (settings.autoTimeConversion && (log.source === 'MANUAL' || !log.source)) {
          let normalizedDate = log.date;
          if (log.date.includes('/')) {
            const [d, m, y] = log.date.split('/');
            normalizedDate = `${y}-${m}-${d}`;
          }
          const dt = new Date(`${normalizedDate}T${log.timeStart}:00`);
          if (!isNaN(dt.getTime())) {
            let offsetMinutes = 0;
            if (log.utcOffset && (log.utcOffset.startsWith('+') || log.utcOffset.startsWith('-'))) {
              const sign = log.utcOffset.startsWith('+') ? 1 : -1;
              const parts = log.utcOffset.substring(1).split(':');
              const hours = parseInt(parts[0] || "0", 10);
              const mins = parseInt(parts[1] || "0", 10);
              offsetMinutes = sign * (hours * 60 + mins);
            }
            const utcDate = new Date(dt.getTime() - offsetMinutes * 60000);
            exportDate = `${utcDate.getFullYear()}-${(utcDate.getMonth() + 1).toString().padStart(2, '0')}-${utcDate.getDate().toString().padStart(2, '0')}`;
            exportTime = `${utcDate.getHours().toString().padStart(2, '0')}:${utcDate.getMinutes().toString().padStart(2, '0')}`;
          }
        }

        const row = [
          exportDate,
          exportTime,
          log.callsign,
          log.frequency,
          log.band,
          log.rstSent,
          log.rstRcvd,
          log.myCall
        ];
        if (exportColumns.mode) row.push(log.mode);
        if (exportColumns.power) row.push(log.power || " - ");
        if (exportColumns.myQth) row.push(log.myQth || " - ");
        if (exportColumns.contactQth) row.push(log.location || " - ");
        if (exportColumns.contactName) row.push(log.handle || " - ");
        if (exportColumns.comment) row.push(log.comment || " - ");
        if (exportColumns.qslInfo) row.push(log.qslPse ? "Y" : "N", log.qslTnx ? "Y" : "N");
        content += row.join(",") + "\n";
      });
    } else {
      // ADIF
      content = "ADIF Export from HamLog\n<ADIF_VER:5>3.1.4\n<EOH>\n";
      logs.forEach(log => {
        let exportDate = log.date;
        let exportTime = log.timeStart;

        if (settings.autoTimeConversion && (log.source === 'MANUAL' || !log.source)) {
          let normalizedDate = log.date;
          if (log.date.includes('/')) {
            const [d, m, y] = log.date.split('/');
            normalizedDate = `${y}-${m}-${d}`;
          }
          const dt = new Date(`${normalizedDate}T${log.timeStart}:00`);
          if (!isNaN(dt.getTime())) {
            let offsetMinutes = 0;
            if (log.utcOffset && (log.utcOffset.startsWith('+') || log.utcOffset.startsWith('-'))) {
              const sign = log.utcOffset.startsWith('+') ? 1 : -1;
              const parts = log.utcOffset.substring(1).split(':');
              const hours = parseInt(parts[0] || "0", 10);
              const mins = parseInt(parts[1] || "0", 10);
              offsetMinutes = sign * (hours * 60 + mins);
            }
            const utcDate = new Date(dt.getTime() - offsetMinutes * 60000);
            exportDate = `${utcDate.getFullYear()}${(utcDate.getMonth() + 1).toString().padStart(2, '0')}${utcDate.getDate().toString().padStart(2, '0')}`;
            exportTime = `${utcDate.getHours().toString().padStart(2, '0')}${utcDate.getMinutes().toString().padStart(2, '0')}`;
          } else {
            exportDate = exportDate.replace(/[-\/]/g, "");
            exportTime = exportTime.replace(":", "");
          }
        } else {
          exportDate = exportDate.replace(/[-\/]/g, "");
          exportTime = exportTime.replace(":", "");
        }

        let record = `<QSO_DATE:${exportDate.length}>${exportDate}`;
        record += `<TIME_ON:${exportTime.length}>${exportTime}`;
        record += `<CALL:${log.callsign.length}>${log.callsign}`;
        record += `<STATION_CALLSIGN:${log.myCall.length}>${log.myCall}`;
        record += `<FREQ:${log.frequency?.length || 0}>${log.frequency || ""}`;
        record += `<BAND:${log.band.length}>${log.band}`;
        record += `<RST_SENT:${log.rstSent.length}>${log.rstSent}`;
        record += `<RST_RCVD:${log.rstRcvd.length}>${log.rstRcvd}`;
        if (exportColumns.mode) record += `<MODE:${log.mode.length}>${log.mode}`;
        if (exportColumns.power && log.power !== " - ") record += `<TX_PWR:${log.power!.length}>${log.power}`;
        if (exportColumns.myQth && log.myQth !== " - ") record += `<MY_CITY:${log.myQth!.length}>${log.myQth}`;
        if (exportColumns.contactQth && log.location !== " - ") record += `<QTH:${log.location!.length}>${log.location}`;
        if (exportColumns.contactName && log.handle !== " - ") record += `<NAME:${log.handle!.length}>${log.handle}`;
        if (exportColumns.comment && log.comment !== " - ") record += `<COMMENT:${log.comment!.length}>${log.comment}`;
        if (exportColumns.qslInfo) {
          if (log.qslPse) record += `<QSL_SENT:1>Y`;
          if (log.qslTnx) record += `<QSL_RCVD:1>Y`;
        }
        record += "<EOR>\n";
        content += record;
      });
    }

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-white dark:bg-[#020617] flex flex-col h-full overflow-hidden">
      {/* Sticky Header */}
      <div className="sticky top-0 z-30 bg-white dark:bg-[#020617] border-b border-slate-100 dark:border-slate-800 px-3 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button 
            onClick={onCancel}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 active:scale-90 transition-transform"
          >
            <X size={20} />
          </button>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white truncate">
            {t.settings.exportQsoTitle}
          </h1>
        </div>
        <button
          onClick={handleExport}
          className="bg-blue-600 text-white px-5 py-2.5 rounded-2xl font-black uppercase text-xs tracking-widest shadow-lg shadow-blue-500/20 active:scale-95 transition-all flex items-center gap-2"
        >
          <Download size={14} />
          {t.settings.download}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Format Selection Dropdown */}
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">{t.settings.selectFormat}</span>
          <div 
            onClick={() => setShowFormatSelector(true)}
            className="flex items-center justify-between w-full bg-slate-50 dark:bg-slate-800/50 py-3 px-4 rounded-2xl border border-slate-200/60 dark:border-slate-700/50 cursor-pointer active:scale-[0.99] transition-transform"
          >
            <span className="font-black text-slate-900 dark:text-white uppercase tracking-tight">
               {exportFormat}
            </span>
            <ChevronDown size={18} className="text-slate-400" />
          </div>
        </div>

        {/* Column Selection */}
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">{t.settings.chooseInfoToInclude}</span>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            {/* Row 1: MODE, POWER */}
            <button 
              onClick={() => setExportColumns(prev => ({ ...prev, mode: !prev.mode }))}
              className="py-3 flex items-center gap-3 transition-colors active:opacity-60 text-left"
            >
              {exportColumns.mode ? <CheckSquare size={20} className="text-blue-600" /> : <Square size={20} className="text-slate-400" />}
              <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 uppercase whitespace-nowrap">{t.qso.mode}</span>
            </button>
            <button 
              onClick={() => setExportColumns(prev => ({ ...prev, power: !prev.power }))}
              className="py-3 flex items-center gap-3 transition-colors active:opacity-60 text-left"
            >
              {exportColumns.power ? <CheckSquare size={20} className="text-blue-600" /> : <Square size={20} className="text-slate-400" />}
              <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 uppercase whitespace-nowrap">{t.settings.power}</span>
            </button>

            {/* Row 2: MY QTH */}
            <button 
              onClick={() => setExportColumns(prev => ({ ...prev, myQth: !prev.myQth }))}
              className="py-3 flex items-center gap-3 transition-colors active:opacity-60 text-left col-span-2"
            >
              {exportColumns.myQth ? <CheckSquare size={20} className="text-blue-600" /> : <Square size={20} className="text-slate-400" />}
              <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 uppercase whitespace-nowrap">MY QTH</span>
            </button>

            {/* Row 3: CONTACT QTH, CONTACT NAME */}
            <button 
              onClick={() => setExportColumns(prev => ({ ...prev, contactQth: !prev.contactQth }))}
              className="py-3 flex items-center gap-3 transition-colors active:opacity-60 text-left"
            >
              {exportColumns.contactQth ? <CheckSquare size={20} className="text-blue-600" /> : <Square size={20} className="text-slate-400" />}
              <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 uppercase whitespace-nowrap">CONTACT QTH</span>
            </button>
            <button 
              onClick={() => setExportColumns(prev => ({ ...prev, contactName: !prev.contactName }))}
              className="py-3 flex items-center gap-3 transition-colors active:opacity-60 text-left"
            >
              {exportColumns.contactName ? <CheckSquare size={20} className="text-blue-600" /> : <Square size={20} className="text-slate-400" />}
              <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 uppercase whitespace-nowrap">{t.settings.contactName}</span>
            </button>

            {/* Row 4: COMMENT */}
            <button 
              onClick={() => setExportColumns(prev => ({ ...prev, comment: !prev.comment }))}
              className="py-3 flex items-center gap-3 transition-colors active:opacity-60 text-left col-span-2"
            >
              {exportColumns.comment ? <CheckSquare size={20} className="text-blue-600" /> : <Square size={20} className="text-slate-400" />}
              <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 uppercase whitespace-nowrap">{t.settings.comment}</span>
            </button>

            {/* Row 5: QSL INFO */}
            <button 
              onClick={() => setExportColumns(prev => ({ ...prev, qslInfo: !prev.qslInfo }))}
              className="py-3 flex items-center gap-3 transition-colors active:opacity-60 text-left col-span-2"
            >
              {exportColumns.qslInfo ? <CheckSquare size={20} className="text-blue-600" /> : <Square size={20} className="text-slate-400" />}
              <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 uppercase whitespace-nowrap">QSL INFO</span>
            </button>
          </div>
        </div>

        {/* Stats Footer for Export */}
        <div className="bg-slate-100 dark:bg-slate-800/50 p-6 rounded-[32px] text-center space-y-1">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.settings.selectedRecords}</span>
          <p className="text-2xl font-black text-slate-900 dark:text-white">
            {logs.length}
          </p>
          <p className="text-xs text-slate-500">
            {t.settings.recordsReadyForExport}
          </p>
        </div>
      </div>

      <SelectionModal 
        isOpen={showFormatSelector}
        onClose={() => setShowFormatSelector(false)}
        title={t.settings.selectFormat}
        options={["ADIF", "CSV"]}
        selectedValue={exportFormat}
        onSelect={(val) => setExportFormat(val)}
      />
    </div>
  );
};
