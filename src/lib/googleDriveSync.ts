import { QSO } from "../types";

const HEADERS = [
  "ID",
  "Callsign",
  "Timestamp",
  "Date",
  "Time Start",
  "Time End",
  "Frequency",
  "Power",
  "Band",
  "Mode",
  "My QTH",
  "UTC Offset",
  "RST Sent",
  "RST Received",
  "Handle",
  "Location",
  "Comment",
  "My Call",
  "QSL PSE",
  "QSL TNX"
];

export async function findOrCreateHamLogSheet(accessToken: string): Promise<string> {
  // 1. Search for existing sheet named "HamLog"
  const query = encodeURIComponent("name = 'HamLog' and mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false");
  const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name)`;
  
  const searchRes = await fetch(searchUrl, {
    headers: {
      Authorization: `Bearer ${accessToken}`
    }
  });

  if (!searchRes.ok) {
    const errorText = await searchRes.text();
    console.error("Failed to search Google Drive:", errorText);
    throw new Error(`Google Drive Search failed: ${searchRes.statusText}`);
  }

  const searchData = await searchRes.json();
  const files = searchData.files || [];

  if (files.length > 0) {
    const spreadsheetId = files[0].id;
    localStorage.setItem("hamlog_google_sheet_id", spreadsheetId);
    return spreadsheetId;
  }

  // 2. Create new spreadsheet if not found
  const createUrl = "https://sheets.googleapis.com/v4/spreadsheets";
  const createRes = await fetch(createUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      properties: {
        title: "HamLog"
      },
      sheets: [
        {
          properties: {
            title: "QSO Logs"
          }
        }
      ]
    })
  });

  if (!createRes.ok) {
    const errorText = await createRes.text();
    console.error("Failed to create spreadsheet:", errorText);
    throw new Error(`Google Sheets creation failed: ${createRes.statusText}`);
  }

  const createData = await createRes.json();
  const spreadsheetId = createData.spreadsheetId;
  localStorage.setItem("hamlog_google_sheet_id", spreadsheetId);

  // 3. Initialize with headers
  await writeToSheet(accessToken, spreadsheetId, [HEADERS]);

  return spreadsheetId;
}

async function writeToSheet(accessToken: string, spreadsheetId: string, values: any[][]): Promise<void> {
  const writeUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/'QSO Logs'!A1?valueInputOption=USER_ENTERED`;
  const res = await fetch(writeUrl, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      range: "'QSO Logs'!A1",
      majorDimension: "ROWS",
      values: values
    })
  });

  if (!res.ok) {
    const errorText = await res.text();
    console.error("Failed to write to sheet:", errorText);
    throw new Error(`Google Sheets write failed: ${res.statusText}`);
  }
}

export async function syncLogsToGoogleSheet(accessToken: string, spreadsheetId: string, logs: QSO[]): Promise<void> {
  // Clear the existing contents first
  const clearUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/'QSO Logs'!A1:Z50000:clear`;
  const clearRes = await fetch(clearUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`
    }
  });

  if (!clearRes.ok) {
    console.warn("Could not clear QSO Logs sheet. Proceeding with override anyway.");
  }

  // Map QSOs to array rows
  const rows = logs.map(log => [
    log.id,
    log.callsign,
    log.timestamp,
    log.date,
    log.timeStart,
    log.timeEnd,
    log.frequency || "",
    log.power || "",
    log.band,
    log.mode,
    log.myQth || "",
    log.utcOffset,
    log.rstSent,
    log.rstRcvd,
    log.handle || "",
    log.location || "",
    log.comment || "",
    log.myCall,
    log.qslPse ? "YES" : "NO",
    log.qslTnx ? "YES" : "NO"
  ]);

  const allData = [HEADERS, ...rows];
  await writeToSheet(accessToken, spreadsheetId, allData);
}

export async function fetchLogsFromGoogleSheet(accessToken: string, spreadsheetId: string): Promise<QSO[]> {
  const getUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/'QSO Logs'!A2:T`;
  const res = await fetch(getUrl, {
    headers: {
      Authorization: `Bearer ${accessToken}`
    }
  });

  if (!res.ok) {
    const errorText = await res.text();
    console.error("Failed to fetch values from spreadsheet:", errorText);
    throw new Error(`Google Sheets fetch failed: ${res.statusText}`);
  }

  const data = await res.json();
  const rows = data.values || [];

  return rows.map((row: any) => ({
    id: row[0] || "",
    callsign: row[1] || "",
    timestamp: row[2] || "",
    date: row[3] || "",
    timeStart: row[4] || "",
    timeEnd: row[5] || "",
    frequency: row[6] || "",
    power: row[7] || "",
    band: row[8] || "40m",
    mode: row[9] || "SSB",
    myQth: row[10] || "",
    utcOffset: row[11] || "+00:00",
    rstSent: row[12] || "59",
    rstRcvd: row[13] || "59",
    handle: row[14] || "",
    location: row[15] || "",
    comment: row[16] || "",
    myCall: row[17] || "",
    qslPse: row[18] === "YES",
    qslTnx: row[19] === "YES",
    source: "MANUAL"
  })).filter((log: QSO) => log.id && log.callsign);
}
