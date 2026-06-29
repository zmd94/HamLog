import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { XMLParser } from "fast-xml-parser";
import { load } from "cheerio";

dotenv.config();

let resolvedFilename = "";
let resolvedDirname = "";

try {
  if (typeof import.meta !== "undefined" && import.meta.url) {
    resolvedFilename = fileURLToPath(import.meta.url);
    resolvedDirname = path.dirname(resolvedFilename);
  }
} catch (e) {
  // Ignore
}

const globalObj = globalThis as any;
if (!resolvedFilename && typeof globalObj.__filename !== "undefined") {
  resolvedFilename = globalObj.__filename;
}
if (!resolvedDirname && typeof globalObj.__dirname !== "undefined") {
  resolvedDirname = globalObj.__dirname;
}

const __filename = resolvedFilename;
const __dirname = resolvedDirname;

// Cache variables for Contest Info
let contestCache: any[] | null = null;
let lastCacheUpdate = 0;
const TWELVE_HOURS = 12 * 60 * 60 * 1000;

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Solar Status API
  app.get("/api/solar", async (req, res) => {
    try {
      const response = await fetch("https://www.hamqsl.com/solarxml.php");
      if (!response.ok) throw new Error("Failed to fetch solar data");
      const xmlData = await response.text();
      
      const parser = new XMLParser({
        ignoreAttributes: false,
        attributeNamePrefix: "@_"
      });
      const jsonObj = parser.parse(xmlData);
      
      // Extract the solar data from the XML structure
      const solarData = jsonObj.solar?.solardata;
      
      if (!solarData) {
        return res.status(404).json({ error: "Solar data not found in XML" });
      }

      res.json(solarData);
    } catch (error) {
      console.error("Solar data fetch failed:", error);
      res.status(500).json({ error: "Internal server error fetching solar data" });
    }
  });

  // Contest Info API
  app.get("/api/contests", async (req, res) => {
    try {
      const now = Date.now();
      const force = req.query.force === "true";
      if (!force && contestCache && (now - lastCacheUpdate < TWELVE_HOURS)) {
        console.log("Serving contests from cache");
        return res.json(contestCache);
      }

      console.log("Fetching fresh contest data...");
      try {
        // Fetching the weekly contest HTML
        const response = await fetch("https://www.contestcalendar.com/weeklycont.php");
        if (!response.ok) throw new Error("Failed to fetch contest data");
        const html = await response.text();
        
        const $ = load(html);
        const contests: any[] = [];

        // Improved Scraper based on user's specific request
        // Uses <td colspan="3" class="bgray"> as separator
        $('td.bgray').each((_, bgrayTd) => {
          const $bgray = $(bgrayTd);
          const anchor = $bgray.find('a[name]');
          
          if (anchor.length > 0) {
            const name = anchor.text().trim();
            const anchorName = anchor.attr('name');
            
            // Extract the date part from the header text (after name/colon)
            const text = $bgray.text();
            const datePart = text.replace(name, '').trim().replace(/^:\s*/, '') || "";
            
            if (name) {
              let mode = "N/A";
              let bands = "N/A";
              // Use the anchor name for the specific record link as requested
              const detailUrl = `https://www.contestcalendar.com/weeklycont.php#${anchorName}`;

              // Traverse sibling table rows until the next contest bgray TD
              let currentTr = $bgray.closest('tr').next();
              while (currentTr.length > 0 && currentTr.find('td.bgray').length === 0) {
                currentTr.find('td').each((__, td) => {
                  const $td = $(td);
                  if ($td.hasClass('blightblue') && $td.hasClass('twhite')) {
                    const label = $td.text().trim();
                    if (label === "Mode:") {
                      mode = $td.next('td').text().trim();
                    } else if (label === "Bands:") {
                      bands = $td.next('td').text().trim().replace(/[\(\)]/g, '').trim();
                    }
                  }
                });
                currentTr = currentTr.next();
              }

              // ISO Date parsing and structured date info for the frontend
              let isoStart = "";
              let primaryMonth = "???";
              let primaryDay = "?";
              let displayDate = datePart; // Full raw date string for single line display

              if (datePart) {
                try {
                  // User logic: Date is after 1st comma and before "to" (if exists)
                  // Example: "Saturday, May 16, 0000Z to Sunday, May 17, 2359Z"
                  const parts = datePart.split(',');
                  if (parts.length >= 2) {
                    const afterFirstComma = parts[1].trim(); // "May 16" or "May 16 to Sunday"
                    const beforeTo = afterFirstComma.split(/\s+to\s+/i)[0].trim(); // "May 16"
                    
                    const dateSubParts = beforeTo.split(/\s+/);
                    if (dateSubParts.length >= 2) {
                      primaryMonth = dateSubParts[0].substring(0, 3).toUpperCase();
                      primaryDay = dateSubParts[1];
                    }

                    // Precise ISO parsing for filtering (optional but good for sorting)
                    const timeMatch = datePart.match(/(\d{4})Z/i);
                    const timeStr = timeMatch ? timeMatch[1] : "0000";
                    const hour = timeStr.substring(0, 2);
                    const minute = timeStr.substring(2, 4);
                    const year = new Date().getFullYear();
                    const d = new Date(`${beforeTo} ${year} ${hour}:${minute}:00 UTC`);
                    if (!isNaN(d.getTime())) {
                      isoStart = d.toISOString();
                    }
                  }
                } catch (e) {
                  console.error("Refined date parsing failed:", e);
                }
              }

              contests.push({
                name,
                start: isoStart || datePart,
                rawDate: datePart,
                displayDate: displayDate,
                primaryMonth,
                primaryDay,
                mode: mode || "N/A",
                bands: bands || "N/A",
                rules: detailUrl
              });
            }
          }
        });

        // Deduplicate by name
        const uniqueContests = Array.from(new Map(contests.map(c => [c.name, c])).values());

        // Update cache
        contestCache = uniqueContests;
        lastCacheUpdate = Date.now();

        res.json(uniqueContests);
      } catch (fetchError) {
        console.error("Fresh fetch failed. Attempting to use expired cache.", fetchError);
        if (contestCache) {
          return res.json(contestCache);
        }
        throw fetchError;
      }
    } catch (error) {
      console.error("Contest data fetch failed:", error);
      res.status(500).json({ error: "Internal server error fetching contest data" });
    }
  });

  // Google Sheets Verification Endpoint
  app.post("/api/unlock", async (req, res) => {
    const { code } = req.body;
    
    if (!code) {
      return res.status(400).json({ error: "Code is required" });
    }

    try {
      const SHEET_URL = process.env.GOOGLE_SHEET_URL || "https://docs.google.com/spreadsheets/d/1xkZbWbFMa0xXDNNpEzVwGOwkPzVHm5drH2n5TieFLUk/edit?usp=sharing";
      const APPS_SCRIPT_URL = process.env.APPS_SCRIPT_URL;
      const sheetId = SHEET_URL.match(/\/d\/([a-zA-Z0-9-_]+)/)?.[1];

      if (!sheetId) {
        return res.status(500).json({ error: "Invalid Sheet configuration" });
      }

      // Step 1: Verify against the Sheet via CSV (Read-only check)
      const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&t=${Date.now()}`;
      console.log("Fetching sheet from:", csvUrl);
      const sheetRes = await fetch(csvUrl);
      
      if (!sheetRes.ok) {
        console.error("Sheet fetch failed:", sheetRes.status, sheetRes.statusText);
        return res.status(500).json({ error: `Could not connect to Google Sheets (Status: ${sheetRes.status})` });
      }

      const csvData = await sheetRes.text();
      console.log("Sheet data received (length):", csvData.length);
      
      const rows = csvData.split('\n').map(row => {
        // Simple CSV parser for quoted cells
        return row.split(',').map(cell => cell.trim().replace(/^"|"$/g, ''));
      });
      
      const headers = rows[0];
      const codeIdx = headers.findIndex(h => h.toUpperCase() === 'CODE');
      const statusIdx = headers.findIndex(h => h.toUpperCase() === 'STATUS');

      if (codeIdx === -1 || statusIdx === -1) {
        return res.status(500).json({ error: "Server format error. Missing CODE or STATUS" });
      }

      const row = rows.find(r => r[codeIdx] === code);

      if (!row) {
        return res.status(400).json({ error: "Error. Wrong unlock code" });
      }

      const status = row[statusIdx];

      if (status === "1") {
        return res.status(400).json({ error: "Error. Code already used" });
      }

      if (status === "0") {
        // Step 2: Update the Sheet via Apps Script
        if (APPS_SCRIPT_URL) {
          try {
            const updateRes = await fetch(APPS_SCRIPT_URL, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ code: code, action: 'activate' })
            });
            const updateResult = await updateRes.json();
            if (!updateResult.success) {
              return res.status(500).json({ error: "Server script problem. Try later" });
            }
          } catch (e) {
            console.error("Apps Script call failed:", e);
            return res.status(500).json({ error: "Server script problem. Try later" });
          }
        }
        
        return res.json({ success: true, message: "Premium unlocked" });
      }

      return res.status(400).json({ error: "Invalid code status" });

    } catch (error) {
      console.error("Verification error:", error);
      res.status(500).json({ error: "Verification failed" });
    }
  });

  app.post("/api/logout", async (req, res) => {
    const { code } = req.body;
    
    if (!code) {
      return res.status(400).json({ error: "Error. Missing unlock code" });
    }

    try {
      const SHEET_URL = process.env.GOOGLE_SHEET_URL || "https://docs.google.com/spreadsheets/d/1xkZbWbFMa0xXDNNpEzVwGOwkPzVHm5drH2n5TieFLUk/edit?usp=sharing";
      const APPS_SCRIPT_URL = process.env.APPS_SCRIPT_URL;
      const sheetId = SHEET_URL.match(/\/d\/([a-zA-Z0-9-_]+)/)?.[1];

      if (!sheetId) {
        return res.status(500).json({ error: "Invalid Sheet configuration" });
      }

      // Step 1: Verify code exists
      const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&t=${Date.now()}`;
      console.log("Logout: Fetching sheet from:", csvUrl);
      const sheetRes = await fetch(csvUrl);
      
      if (!sheetRes.ok) {
        console.error("Logout: Sheet fetch failed:", sheetRes.status);
        return res.status(500).json({ error: `Could not connect to Google Sheets (Status: ${sheetRes.status})` });
      }

      const csvData = await sheetRes.text();
      const rows = csvData.split('\n').map(row => {
        return row.split(',').map(cell => cell.trim().replace(/^"|"$/g, ''));
      });
      
      const headers = rows[0];
      const codeIdx = headers.findIndex(h => h.toUpperCase() === 'CODE');
      const row = rows.find(r => r[codeIdx] === code);

      if (!row) {
        return res.status(400).json({ error: "Error. Missing unlock code" });
      }

      // Step 2: Update the Sheet via Apps Script
      if (APPS_SCRIPT_URL) {
        try {
          await fetch(APPS_SCRIPT_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code: code, action: 'deactivate' })
          });
        } catch (e) {
          console.error("Apps Script logout failed:", e);
        }
      }

      return res.json({ success: true, message: "Logged out and code released" });

    } catch (error) {
      console.error("Logout error:", error);
      res.status(500).json({ error: "Logout failed" });
    }
  });

  app.post("/api/check-code-status", async (req, res) => {
    const { code } = req.body;
    
    if (!code) {
      return res.status(400).json({ error: "Error. Missing unlock code" });
    }

    try {
      const SHEET_URL = process.env.GOOGLE_SHEET_URL || "https://docs.google.com/spreadsheets/d/1xkZbWbFMa0xXDNNpEzVwGOwkPzVHm5drH2n5TieFLUk/edit?usp=sharing";
      const sheetId = SHEET_URL.match(/\/d\/([a-zA-Z0-9-_]+)/)?.[1];

      if (!sheetId) {
        return res.status(500).json({ error: "Invalid Sheet configuration" });
      }

      // Add timestamp to bypass cache
      const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&t=${Date.now()}`;
      console.log("Check-status: Fetching sheet from:", csvUrl);
      const sheetRes = await fetch(csvUrl);
      
      if (!sheetRes.ok) {
        console.error("Check-status: Sheet fetch failed:", sheetRes.status);
        return res.status(500).json({ error: `Could not connect to Google Sheets (Status: ${sheetRes.status})` });
      }

      const csvData = await sheetRes.text();
      const rows = csvData.split('\n').map(row => {
        return row.split(',').map(cell => cell.trim().replace(/^"|"$/g, ''));
      });
      
      const headers = rows[0];
      const codeIdx = headers.findIndex(h => h.toUpperCase() === 'CODE');
      const statusIdx = headers.findIndex(h => h.toUpperCase() === 'STATUS');

      if (codeIdx === -1 || statusIdx === -1) {
        return res.status(500).json({ error: "Server format error. Missing CODE or STATUS" });
      }

      const row = rows.find(r => r[codeIdx] === code);

      if (!row) {
        return res.status(400).json({ error: "Error. Wrong unlock code" });
      }

      const status = row[statusIdx];
      return res.json({ success: true, status });

    } catch (error) {
      console.error("Check status error:", error);
      res.status(500).json({ error: "Check status failed" });
    }
  });

  // PayPal Payment Success Endpoint to generate Unlock Code, Append, and notify
  app.post("/api/paypal-success", async (req, res) => {
    const { callsign, email } = req.body;

    if (!callsign) {
      return res.status(400).json({ error: "Callsign is required" });
    }

    try {
      const SHEET_URL = process.env.GOOGLE_SHEET_URL || "https://docs.google.com/spreadsheets/d/1xkZbWbFMa0xXDNNpEzVwGOwkPzVHm5drH2n5TieFLUk/edit?usp=sharing";
      const APPS_SCRIPT_URL = process.env.APPS_SCRIPT_URL;
      const sheetId = SHEET_URL.match(/\/d\/([a-zA-Z0-9-_]+)/)?.[1];

      if (!sheetId) {
        return res.status(500).json({ error: "Invalid Sheet configuration" });
      }

      // 1. Fetch current Sheet contents via CSV
      const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&t=${Date.now()}`;
      console.log("PayPal check: Fetching sheet from:", csvUrl);
      const sheetRes = await fetch(csvUrl);
      
      let nextNumber = 1;
      if (sheetRes.ok) {
        const csvData = await sheetRes.text();
        const rows = csvData.split('\n').map(row => {
          return row.split(',').map(cell => cell.trim().replace(/^"|"$/g, ''));
        });
        
        if (rows.length > 0) {
          const headers = rows[0];
          const codeIdx = headers.findIndex(h => h.toUpperCase() === 'CODE');
          
          if (codeIdx !== -1) {
            let lastNumber = 0;
            // Iterate backwards through rows to find the last CODE with HL suffix
            for (let i = rows.length - 1; i > 0; i--) {
              const codeVal = rows[i][codeIdx];
              if (codeVal) {
                const match = codeVal.match(/HL(\d+)$/);
                if (match) {
                  lastNumber = parseInt(match[1], 10);
                  break;
                }
              }
            }
            nextNumber = lastNumber + 1;
          }
        }
      } else {
        console.warn("Could not fetch Google Sheets CSV for auto-increment. Defaulting sequence to 1.");
      }

      const xxx = String(nextNumber).padStart(3, '0');

      // 2. Generate new code according to target format: DayMonthYear_HourMinute_HLXXX
      const now = new Date();
      const day = String(now.getDate()).padStart(2, '0');
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const year = now.getFullYear();
      const hour = String(now.getHours()).padStart(2, '0');
      const minute = String(now.getMinutes()).padStart(2, '0');
      const newCode = `${day}${month}${year}_${hour}${minute}_HL${xxx}`;

      console.log(`Generated new unlock code: ${newCode} for callsign: ${callsign}`);

      // 3. Update the Google Sheet via Apps Script
      if (APPS_SCRIPT_URL) {
        try {
          console.log(`Appending code to Google Sheets via Apps Script: ${APPS_SCRIPT_URL}`);
          const appendRes = await fetch(APPS_SCRIPT_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'append',
              code: newCode,
              status: '1',
              call: callsign
            })
          });

          if (!appendRes.ok) {
            console.error(`Apps Script response failed with status ${appendRes.status}`);
          } else {
            console.log("Apps Script code appended successfully.");
          }
        } catch (scriptErr) {
          console.error("Apps Script append execution failed:", scriptErr);
        }
      } else {
        console.warn("APPS_SCRIPT_URL is not configured. Google Sheet write skipped.");
      }

      // 4. Send email via Brevo REST API
      const BREVO_API_KEY = process.env.BREVO_API_KEY;
      if (BREVO_API_KEY && email) {
        try {
          const { emailTranslations, lang } = req.body;

          // Default fallback language content (both EN and MS) if client didn't supply them
          let subject = "HamLog Pro Premium Unlock Code / Kod Buka Kunci Premium";
          let title = "HamLog Pro Premium";
          let greeting = `Dear ${callsign},`;
          let bodyPart1 = `Thank you for your donation! Your account has been automatically upgraded to PREMIUM.`;
          let bodyPart2 = `Your unique UNLOCK CODE is below. Please keep it for reference or to activate on another device:`;
          let bodyPart3 = `If you need to log in again on any device, simply enter this code in the settings page.`;
          let footer = `This is an automated message from HamLog Pro. Please do not reply. / Mesej ini dihantar secara automatik oleh HamLog Pro. Sila jangan balas emel ini.`;

          // If client passes custom translation dictionary, use it!
          if (emailTranslations) {
            subject = emailTranslations.subject || subject;
            title = emailTranslations.emailTitle || title;
            greeting = (emailTranslations.emailGreeting || greeting).replace(/{callsign}/g, callsign);
            bodyPart1 = emailTranslations.bodyPart1 || bodyPart1;
            bodyPart2 = emailTranslations.bodyPart2 || bodyPart2;
            bodyPart3 = emailTranslations.bodyPart3 || bodyPart3;
            footer = emailTranslations.emailFooter || footer;
          } else {
            // If no dictionary but specific lang code is supplied, use standard ones directly
            const isMalay = lang === "ms";
            subject = isMalay ? "Kod Buka Kunci Premium HamLog Pro" : "HamLog Pro Premium Unlock Code";
            title = "HamLog Pro Premium";
            greeting = isMalay ? `Terima kasih atas sumbangan anda, ${callsign}!` : `Thank you for your donation, ${callsign}!`;
            bodyPart1 = isMalay ? "Akaun anda telah dinaik taraf secara automatik ke versi PREMIUM." : "Your account has been automatically upgraded to PREMIUM.";
            bodyPart2 = isMalay ? "KOD BUKA KUNCI unik anda adalah di bawah. Sila simpan untuk rujukan anda atau untuk pengaktifan pada peranti lain:" : "Your unique UNLOCK CODE is below. Please keep it for your reference or to activate on another device:";
            bodyPart3 = isMalay ? "Jika anda perlu log masuk semula pada mana-mana peranti, masukkan sahaja kod ini di halaman tetapan." : "If you need to log in again on any device, simply enter this code in the settings page.";
            footer = isMalay ? "Mesej ini dihantar secara automatik oleh HamLog Pro. Sila jangan balas emel ini." : "This is an automated message from HamLog Pro. Please do not reply.";
          }

          console.log(`Sending unlock code to recipient email: ${email} via Brevo API`);
          const emailRes = await fetch("https://api.brevo.com/v3/smtp/email", {
            method: "POST",
            headers: {
              "accept": "application/json",
              "api-key": BREVO_API_KEY,
              "content-type": "application/json"
            },
            body: JSON.stringify({
              sender: {
                name: "HamLog Pro",
                email: "my9m@protonmail.com"
              },
              to: [
                {
                  email: email,
                  name: callsign
                }
              ],
              subject: subject,
              htmlContent: `
                <html>
                  <head>
                    <style>
                      body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; line-height: 1.6; color: #1e293b; background-color: #f8fafc; padding: 20px; }
                      .card { max-width: 550px; margin: 40px auto; background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.05), 0 2px 4px -2px rgb(0 0 0 / 0.05); border: 1px solid #e2e8f0; overflow: hidden; }
                      .header { background: linear-gradient(135deg, #2563eb, #1d4ed8); padding: 32px 24px; text-align: center; color: #ffffff; }
                      .header h1 { margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.025em; }
                      .content { padding: 32px 24px; }
                      .code-container { text-align: center; margin: 28px 0; }
                      .code-box { display: inline-block; background-color: #f1f5f9; border: 2px dashed #cbd5e1; border-radius: 12px; font-family: "Courier New", Courier, monospace; font-size: 20px; font-weight: 800; color: #0f172a; padding: 16px 32px; letter-spacing: 0.05em; text-transform: uppercase; box-shadow: inset 0 2px 4px 0 rgb(0 0 0 / 0.05); }
                      .footer { font-size: 11px; text-align: center; color: #64748b; padding: 24px; border-top: 1px solid #f1f5f9; background-color: #f8fafc; }
                      p { margin: 0 0 16px 0; font-size: 15px; color: #334155; }
                      strong { color: #0f172a; }
                    </style>
                  </head>
                  <body>
                    <div class="card">
                      <div class="header">
                        <h1>${title}</h1>
                      </div>
                      <div class="content">
                        <p>${greeting}</p>
                        <p>${bodyPart1}</p>
                        <p>${bodyPart2}</p>
                        <div class="code-container">
                          <div class="code-box">${newCode}</div>
                        </div>
                        <p>${bodyPart3}</p>
                      </div>
                      <div class="footer">
                        ${footer}
                      </div>
                    </div>
                  </body>
                </html>
              `
            })
          });

          if (!emailRes.ok) {
            console.error(`Brevo SMTP API request failed with status ${emailRes.status}`);
          } else {
            console.log("Email successfully sent via Brevo.");
          }
        } catch (emailErr) {
          console.error("Brevo email sending failed:", emailErr);
        }
      } else {
        console.warn("Brevo API key or recipient email is missing. Notification email skipped.");
      }

      return res.json({ success: true, code: newCode });

    } catch (error) {
      console.error("PayPal Success endpoint main error:", error);
      res.status(500).json({ error: "Failed to complete checkout processing" });
    }
  });

  // Proxy endpoint for translation sync to bypass client-side CORS/sandbox limitations
  app.get("/api/sync-translations", async (req, res) => {
    try {
      const url = req.query.url as string;
      const SHEET_URL = url || "https://docs.google.com/spreadsheets/d/1qATc5uji3YOVwzqIZ7ld_yo6hEIPE1aRPzeombmFInk/edit?usp=sharing";
      
      let targetUrl = SHEET_URL;
      const isPlaceholder = !targetUrl || 
                            targetUrl.includes("SJ6Z-C6Xo0hYlJ") || 
                            targetUrl.includes("2PACX-1v") || 
                            targetUrl.trim() === "";

      if (isPlaceholder) {
        targetUrl = "https://docs.google.com/spreadsheets/d/1qATc5uji3YOVwzqIZ7ld_yo6hEIPE1aRPzeombmFInk/edit?usp=sharing";
      }

      // Format target URL to a clean export URL if needed
      const sheetIdMatch = targetUrl.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
      let exportUrl = targetUrl;
      
      if (sheetIdMatch && sheetIdMatch[1]) {
        const sheetId = sheetIdMatch[1];
        const gidMatch = targetUrl.match(/[#&?]gid=([0-9]+)/);
        const gidParam = gidMatch ? `&gid=${gidMatch[1]}` : "";
        exportUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv${gidParam}`;
      }

      console.log("Server side fetching Google Sheet translation from:", exportUrl);
      const response = await fetch(exportUrl);
      if (!response.ok) {
        throw new Error(`Google Sheets returned status ${response.status}`);
      }

      const csvText = await response.text();
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.send(csvText);
    } catch (err: any) {
      console.error("Server translation fetch failed:", err);
      res.status(500).json({ error: err.message || "Failed to fetch translations" });
    }
  });

  const isProduction = process.env.NODE_ENV === "production" || __filename.endsWith(".cjs") || __filename.includes("dist");

  // Support CORS for manifest.json and sw.js to allow PWA verification tools like PWABuilder to fetch them
  app.get("/manifest.json", (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Headers", "*");
    res.setHeader("Content-Type", "application/json");
    const filePath = path.join(process.cwd(), isProduction ? "dist/manifest.json" : "public/manifest.json");
    res.sendFile(filePath);
  });

  app.get("/sw.js", (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Headers", "*");
    res.setHeader("Content-Type", "text/javascript");
    const filePath = path.join(process.cwd(), isProduction ? "dist/sw.js" : "public/sw.js");
    res.sendFile(filePath);
  });

  // Vite middleware for development
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      if (req.path.includes(".") || req.path.startsWith("/assets/")) {
        res.status(404).send("Not Found");
      } else {
        res.sendFile(path.join(distPath, "index.html"));
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
